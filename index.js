function getMeterName(beats, beatUnit) {
    if (!(document.getElementById("spoil-meter").checked)) {
        return "???"
    }


    let tupleType;
    let meterName;
    const tupleTypes = ["Single", "Duple", "Triple", "Quadruple"];

    if (beats <= 4) {
        meterName = 'Simple';
        tupleType = beats;
    }
    else if (beats % 3 === 0 && beats !== 3) {
        meterName = 'Compound';
        tupleType = beats / 3;
    }
    else {
        meterName = 'Irregular';
        tupleType = Math.ceil(beats / 3);
    }

    if (tupleType > 4) {
        return `${meterName} ${tupleType}-ruple`;
    }
    else {
        return `${meterName} ${tupleTypes[tupleType - 1]}`;
    }
}

function getBeatCount() {
    let beats = Number(document.getElementById('beats-per-measure').value);
    if (beats < 1) {
        beats = 1;
    }
    return beats;
}
function getBeatUnit() {
    let beatUnit = Number(document.getElementById('beat-unit').value);
    if (beatUnit < 1) {
        beatUnit = 1;
    }
    return beatUnit;
}
function getTempo() {
    let bpm = Number(document.getElementById('tempo').value);
    if (bpm < 1) {
        bpm = 1;
    }
    return bpm;
}
function getTupletSize() {
    let tuplets = document.getElementById('tuplet-size').value;
    if (tuplets === "X") {
        tuplets = Math.max(1, Number(document.getElementById('tuplet-n').value) + 1);
    } else {
        tuplets = Number(tuplets);
    }
    return tuplets;
}
function getStrongBeats() {
    if (document.getElementById("spoil-meter").checked === false || document.getElementById("strong-beats").checked === false) {
        return [];
    }

    const beats = getBeatCount();
    const strongBeats = [];

    if (beats < 4) {
        // simple duple/triple
        strongBeats.push(0);
    } else if (beats === 4) {
        // simple quadruple
        strongBeats.push(0, 2);
    } else if (beats % 3 === 0) {
        // compound
        for (let i = 0; i < beats; i += 3) {
            strongBeats.push(i);
        }
    } else {
        // irregular meter; show 3/2/2 patterns
        let threes = Math.floor(beats / 3);
        if (beats % 3 === 1) {
            threes -= 1;
        }
        const twos = Math.floor((beats - (threes * 3)) / 2);

        for (let i = 0; i < threes; i++) {
            strongBeats.push(i * 3);
        }
        for (let i = 0; i < twos; i++) {
            strongBeats.push((threes * 3) + (i * 2));
        }
    }

    return strongBeats;
}

function updateMeterNext() {
    if (songMeasureQueue && songMeasureQueue[1]) {
        document.getElementById("meter-next").classList.toggle("hidden", false);
        document.getElementById("meter-next").textContent = `Next: ${getMeterName(songMeasureQueue[1][0])} (${songMeasureQueue[0][1]})`
    } else if (songMeasureQueue) {
        document.getElementById("meter-next").textContent = `Next: N/A`
    } else {
        document.getElementById("meter-next").classList.toggle("hidden", true)
    }
}

function updateMeter(changeNotes = true) {
    const beats = Number(document.getElementById('beats-per-measure').value);
    const beatUnit = Number(document.getElementById('beat-unit').value);

    document.getElementById('meter-name').innerText = getMeterName(beats, beatUnit);
    updateMeterNext()
    updatePlayer(changeNotes);
}

function updatePlayer(changeNotes = true) {
    let beats = getBeatCount();
    let bpm = getTempo();
    let tuplets = getTupletSize();

    const nTuplet = document.getElementById('tuplet-n');
    if (document.getElementById("tuplet-size").value === "X") {
        nTuplet.style.display = 'block';
    } else {
        nTuplet.style.display = 'none';
    }

    const timePerBeat = 60 / bpm;
    let beatDistance = timePerBeat * 100;

    const estimatedWidth = (beatDistance * beats) + (beats * tuplets * 10);
    if (estimatedWidth > (document.body.clientWidth - 30)) {
        beatDistance = (document.body.clientWidth - 30 - (beats * tuplets * 10)) / beats;
    }
    beatDistance = beatDistance / tuplets;

    document.body.style.setProperty('--beat-padding', `${beatDistance}px`);
    document.body.style.setProperty('--beat-count', beats);
    document.body.style.setProperty('--beat-speed', `${timePerBeat * beats}s`)

    const beatsDisplay = document.getElementById('beats-display');
    const strongBeats = getStrongBeats();

    if (!changeNotes) {
        for (let i = 0; i < beats * tuplets; i++) {
            const note = beatsDisplay.children[i];
            if (note) {
                if (strongBeats.includes(Math.floor(i / tuplets)) && i % tuplets === 0) {
                    note.classList.add('stronger');
                } else {
                    note.classList.remove('stronger');
                }

                if (i % tuplets !== 0 && i !== 0) {
                    note.classList.add('tuplet');
                } else {
                    note.classList.remove('tuplet');
                }
            }
        }
        return;
    }

    beatsDisplay.innerHTML = '';
    
    for (let i = 0; i < beats * tuplets; i++) {
        const note = document.createElement('div');
        note.classList.add('note');
        if (i === 0) {
            note.classList.add('downbeat');
        }
        if (strongBeats.includes(Math.floor(i / tuplets)) && i % tuplets === 0) {
            note.classList.add('stronger');
        }
        if (i % tuplets !== 0 && i !== 0) {
            note.classList.add('tuplet');
        }
        if (i === beats * tuplets - 1) {
            note.classList.add('upbeat');
        }
        beatsDisplay.appendChild(note);
    }

}

function runBeatAnimation(obj) {
    if (obj.classList.contains('beat')) {
        obj.classList.remove('beat');
        return;
    }
    obj.classList.add('beat');
    obj.addEventListener('animationend', beatAnimEnd, { once: true, passive: true });
}
function beatAnimEnd(e) {
    e.currentTarget.classList.remove('beat');
}

let lastBeat = -1;
let startTime = 0;
function frame() {
    if (document.body.classList.contains('paused')) {
        requestAnimationFrame(frame);
        return;
    }
    const timeBar = document.getElementById('time-bar');
    
    // all of these are in milliseconds
    let beats = getBeatCount();
    const tuplets = getTupletSize();
    const beatDuration = 60 / getTempo();
    const now = performance.now();
    let elapsedTime = now - startTime;
    let currentBeat = Math.floor(elapsedTime / 1000 * tuplets / beatDuration) % (beats * tuplets);

    const measureDuration = beatDuration * beats * 1000;
    if (elapsedTime > measureDuration) {
        let shift = Math.floor(elapsedTime / measureDuration) * measureDuration;
        if (songMeasureQueue) {
            let beatsChange = Math.floor(elapsedTime / (beatDuration * 1000));
            while (beatsChange >= songMeasureQueue[0][0]) {
                songMeasureQueue[0][1] -= 1;
                beatsChange -= songMeasureQueue[0][0];
                if (songMeasureQueue[0][1] <= 0) {
                    songMeasureQueue.shift()
                }
            }
            if (songMeasureQueue[0][0] !== beats) {
                beats = songMeasureQueue[0][0]
                document.getElementById("beats-per-measure").value = songMeasureQueue[0][0]
                updateMeter(true)
            } else {
                updateMeterNext()
            }

            currentBeat = beatsChange;
            shift -= beatsChange * beatDuration
        }
        timeBar.getAnimations()[0].currentTime = (elapsedTime - shift) / 1000;
        startTime += shift;
        elapsedTime -= shift;
    }

    // prevent time bar drift, which sometimes happens when unfocusing the tab
    if (Math.abs(timeBar.getAnimations()[0].currentTime - elapsedTime) > 60) {
        timeBar.getAnimations()[0].currentTime = elapsedTime;
    }

    const isNewBeat = currentBeat !== lastBeat;
    lastBeat = currentBeat;
    if (isNewBeat) {
        const notes = document.getElementsByClassName('note');
        if (currentBeat < notes.length) {
            runBeatAnimation(notes[currentBeat]);
        }

        scheduleNextTick();
    }

    requestAnimationFrame(frame);
}
function scheduleNextTick(instantDownbeat = false) {
    const beats = getBeatCount();
    const tuplets = getTupletSize();
    const beatDuration = 60 / getTempo();
    const now = performance.now();
    let elapsedTime = now - startTime;

    const currentBeat = Math.floor(elapsedTime / 1000 * tuplets / beatDuration);

    let nextBeat = currentBeat + 1;
    if (document.getElementById('time-bar').getAnimations()[0].currentTime === 0 && instantDownbeat) {
        nextBeat = 0;
    }

    const nextBeatTime = nextBeat * beatDuration / tuplets * 1000;
    let startOffset = (nextBeatTime - elapsedTime) / 1000;
    if (startOffset < 0) {
        startOffset = 0;
    }

    if (nextBeat === beats * tuplets || nextBeat === 0) {
        playTick('down', startOffset);
    } else if (getStrongBeats().includes(Math.floor(nextBeat / tuplets)) && nextBeat % tuplets === 0) {
        playTick('strong', startOffset);
    } else if (nextBeat % tuplets === 0) {
        playTick('norm', startOffset);
    }
    if (tuplets > 1) {
        playTick('subdiv', startOffset);
    }
}

function togglePause(state = undefined) {
    if (!audioContext) {
        buildAudioContext();
    }

    if (typeof state === "boolean") document.body.classList.toggle('paused', state);
    else document.body.classList.toggle("paused");

    if (document.body.classList.contains('paused')) {
        document.getElementById("play").style.display = "block";
        document.getElementById("pause").style.display = "none";
        resetQueued();
    } else {
        startTime = performance.now();
        startTime -= document.getElementById('time-bar').getAnimations()[0].currentTime;
        scheduleNextTick(true);
        document.getElementById("play").style.display = "none";
        document.getElementById("pause").style.display = "block";
    }

    if (ytPlayerState === "ACTIVE") {
        document.getElementById("play-pause-loading").style.display = "none";
        document.getElementById("yt-player-overlay").classList.add("active");

        if (document.body.classList.contains('paused')) {
            ytPlayer.pauseVideo();
        } else {
            ytPlayer.playVideo();
        }
    } else {
        document.getElementById("yt-player-overlay").classList.remove("active");
        if (ytPlayerState === "STARTING") {
            document.getElementById("play").style.display = "none";
            document.getElementById("play-pause-loading").style.display = "block";
        }
    }
}

function resetQueued() {
    for (const tick of queuedTicks) {
        tick.stop();
    }
}

let audioContext;
let tickBuffers = {};
let queuedTicks = [];
let gainNode;

function playTick(tickType, offset = 0) {
    if (!audioContext) {
        buildAudioContext();
    }
    if (!tickBuffers[tickType]) {
        console.error(`Audio buffer for tick type "${tickType}" is not loaded.`);
        return;
    }

    const source = audioContext.createBufferSource();
    source.buffer = tickBuffers[tickType];
    source.connect(gainNode);
    source.start(audioContext.currentTime + offset);
    if (offset !== 0) {
        queuedTicks.push(source);
        source.addEventListener('ended', () => {
            const index = queuedTicks.indexOf(source);
            if (index > -1) {
                queuedTicks.splice(index, 1);
            }
        }, { once: true, passive: true });
    }
}

async function setupAudioBuffers() {
    if (window.location.protocol.includes("file")) {
        console.log("falling back to script workaround to prevent CORS errors...")
        const newScript = document.createElement("script")
        newScript.src = "offline-sounds.js"
        document.body.appendChild(newScript)
        return;
    }

    const offlineContext = new OfflineAudioContext(1, 24000, 24000);

    for (const tickType of ['norm', 'strong', 'subdiv', 'down']) {
        const response = await fetch(`metronome-${tickType}.mp3`);
        if (!response.ok) {
            throw new Error(`Failed to load audio file for tick ${tickType}`);
        }
        if ((new URLSearchParams(document.location.search)).get("createTextData")) {
            const blobResp = response.clone()
            const bytes = await blobResp.bytes()
            console.log(`data for ${tickType}\n${bytes.toBase64()}`)
        }

        const arrayBuffer = await response.arrayBuffer();
        tickBuffers[tickType] = await offlineContext.decodeAudioData(arrayBuffer);
    }
}

function setAudioBuffer(type, data) {
    tickBuffers[type] = data;
}

function buildAudioContext() {
    audioContext = new AudioContext();

    const volumeControl = document.getElementById('volume');
    gainNode = audioContext.createGain();
    gainNode.connect(audioContext.destination);
    
    function updateVolume() {
        gainNode.gain.value = (volumeControl.value || 0.5) * 0.5;
        if (ytPlayer && ytPlayer.setVolume) {
            ytPlayer.setVolume(volumeControl.value * 100)
        }
    }
    updateVolume();

    volumeControl.addEventListener('input', updateVolume);
}

let taps = [];
let updateInterval;
document.getElementById('tap-tempo').addEventListener('click', () => {
    const now = Date.now();
    taps.push(now);

    if (taps.length > 3) {
        const intervals = [];
        for (let i = 1; i < taps.length; i++) {
            intervals.push(taps[i] - taps[i - 1]);
        }
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const bpm = Math.round(60000 / avgInterval);
        document.getElementById('tempo').value = bpm;
        updatePlayer(false);
    }

    document.getElementById('tap-tempo').innerHTML = `Tap (${taps.length})`;
    clearTimeout(updateInterval);
    updateInterval = setTimeout(() => {
        taps = [];
        document.getElementById('tap-tempo').innerHTML = `Tap Tempo`;
    }, 4000);
});

// YT embed setup
let scriptTag = document.createElement('script');
scriptTag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(scriptTag, firstScriptTag);

let ytPlayer
let ytPlayerState = "NO";
let ytBufferStart;
let songMeasureQueue;
function onYouTubeIframeAPIReady() {
    ytPlayerState = "READY";
}

function onYoutubePlayerStateUpdate(data) {
    const state = data.data
    const paused = document.body.classList.contains("paused")
    if (state === 0 && !paused) {
        ytPlayerState = "READY";
        document.getElementById("preset-select").value = "";
        songMeasureQueue = null;
        togglePause()
    }
    if (state === 1 && paused) { 
        const wasWaiting = ytPlayerState === "STARTING"
        ytPlayerState = "ACTIVE"
        togglePause();
        if (ytBufferStart && !wasWaiting) {
            startTime -= performance.now() - ytBufferStart;
            ytBufferStart = null;
        }
        if (wasWaiting) {
            startTime += songs[document.getElementById("preset-select").value].offset || 0
        }
    }
    if (state === 3) {
        ytBufferStart = performance.now();
    }
}

function setupYoutubePlayer(id) {
    if (!ytPlayer) {
        if (ytPlayerState === "NO") return false;

        ytPlayer = new YT.Player('yt-player', {
            height: '250',
            width: '444',
            videoId: id,
            playerVars: {
                "playsinline": 1,
                "controls": 0,
                "disablekb": 1,
                "fs": 0,
                "iv_load_policy": 3,
            },
            events: {
                'onStateChange': onYoutubePlayerStateUpdate,
                'onReady': () => { 
                    ytPlayer.playVideo();
                    ytPlayer.setVolume(Number(document.getElementById("volume").value) * 100) 
                }
            }
        });
        ytPlayerState = "STARTING"
        return true;
    }
    ytPlayer.loadVideoById(id, 0)
    ytPlayerState = "STARTING";
    return true;
}

const songs = {
    "1": { id: "Hecd3aRfg0s", bpm: 170, measureLength: [[4,1], [5, 12], [3, 2], [5, 12], [3,4], [5, Infinity]], subdiv: 1 },
    "2": { id: "RGedgkRnGAc", bpm: 145, measureLength: 8, subdiv: 1, offset: -50 },
}
function prepareSongPreset() {
    const preset = document.getElementById("preset-select").value;
    if (preset === "") {
        if (ytPlayer && ytPlayer.stopVideo) ytPlayer.stopVideo();
        if (ytPlayerState !== "NO") ytPlayerState = "READY"
        songMeasureQueue = null;
        togglePause(true);
        updateMeterNext();
        return;
    }
    const song = songs[preset]

    if (!setupYoutubePlayer(song.id)) {
        document.getElementById("preset-select").value = "";
        return;
    }
    if (typeof song.measureLength === "number") {
        document.getElementById("beats-per-measure").value = song.measureLength;
        songMeasureQueue = null;
    } else {
        document.getElementById("beats-per-measure").value = song.measureLength[0][0]
        songMeasureQueue = structuredClone(song.measureLength);
    }
    document.getElementById("tempo").value = song.bpm;
    document.getElementById("tuplet-size").value = song.subdiv;
    document.getElementById('time-bar').getAnimations()[0].currentTime = 0;
    startTime = performance.now();
    lastBeat = -1;
    togglePause(true);
    updateMeter(true);
}

document.getElementById("preset-select").addEventListener("change", prepareSongPreset)

document.getElementById('beats-per-measure').addEventListener('input', updateMeter);
document.getElementById('spoil-meter').addEventListener('change', () => updateMeter(false));
document.getElementById('strong-beats').addEventListener('change', () => updateMeter(false));
document.getElementById('tempo').addEventListener('input', () => updatePlayer(false));
document.getElementById('tuplet-size').addEventListener('change', updatePlayer);
document.getElementById('tuplet-n').addEventListener('input', updatePlayer);

document.getElementById('reset').addEventListener('click', () => {
    document.getElementById("beats-per-measure").value = 2;
    document.getElementById("tempo").value = 120;
    document.getElementById("tuplet-size").value = 1;
    document.getElementById('time-bar').getAnimations()[0].currentTime = 0;
    document.getElementById("preset-select").value = "";
    songMeasureQueue = null;
    if (ytPlayer && ytPlayer.stopVideo) ytPlayer.stopVideo();
    if (ytPlayerState !== "NO") ytPlayerState = "READY"
    startTime = performance.now();
    lastBeat = -1;
    togglePause(true);
    updateMeter(true);
})

document.getElementById('to-start').addEventListener('click', () => {
    document.getElementById('time-bar').getAnimations()[0].currentTime = 0;
    startTime = performance.now();
    lastBeat = -1;
    resetQueued();
    if (!document.body.classList.contains('paused'))
        scheduleNextTick(true);

    for (const beat of document.getElementsByClassName('note')) {
        beat.classList.remove('beat');
        beat.removeEventListener('animationend', beatAnimEnd);
    }
})
document.getElementById('pause').addEventListener('click', togglePause);
document.getElementById('play').addEventListener('click', togglePause);

if (window.location.protocol.includes("file")) {
    document.getElementById("preset-disabled-why").style.display = "block";
    document.getElementById("preset-select").disabled = true;
}

document.getElementById("preset-select").value = "";
setupAudioBuffers();
updateMeter();
frame();