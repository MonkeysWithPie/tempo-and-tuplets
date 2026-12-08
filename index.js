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

function updateMeter() {
    const beats = Number(document.getElementById('beats-per-measure').value);
    const beatUnit = Number(document.getElementById('beat-unit').value);

    document.getElementById('meter-name').innerText = getMeterName(beats, beatUnit);
    updatePlayer();
}

function updatePlayer() {
    const beatsDisplay = document.getElementById('beats-display');
    beatsDisplay.innerHTML = '';

    let beats = Number(document.getElementById('beats-per-measure').value);
    if (beats < 1) {
        beats = 1;
    }
    let bpm = Number(document.getElementById('tempo').value);
    if (bpm < 1) {
        bpm = 1;
    }
    let tuplets = document.getElementById('tuplet-size').value;

    const nTuplet = document.getElementById('tuplet-n');
    if (tuplets === "X") {
        nTuplet.style.display = 'block';
        tuplets = Number(nTuplet.value);
    } else {
        nTuplet.style.display = 'none';
        tuplets = Number(tuplets);
    }

    const timePerBeat = 60 / bpm;
    let beatDistance = timePerBeat * 60;

    const estimatedWidth = (beatDistance * beats) + (beats * tuplets * 10);
    if (estimatedWidth > (document.body.clientWidth - 30)) {
        beatDistance = (document.body.clientWidth - 30 - (beats * tuplets * 10)) / beats;
    }
    beatDistance = beatDistance / tuplets;

    document.body.style.setProperty('--beat-padding', `${beatDistance}px`);
    
    for (let i = 0; i < beats * tuplets; i++) {
        const note = document.createElement('div');
        note.classList.add('note');
        if (i === 0) {
            note.classList.add('downbeat');
        }
        if (i % tuplets !== 0 && i !== 0) {
            note.classList.add('tuplet');
        }
        if (i === beats * tuplets - 1) {
            note.classList.add('upbeat');
        }
        beatsDisplay.appendChild(note);
    }

    document.body.style.setProperty('--beat-speed', `${timePerBeat * beats}s`)
}

document.getElementById('beats-per-measure').addEventListener('input', updateMeter);
document.getElementById('beat-unit').addEventListener('change', updateMeter);
document.getElementById('spoil-meter').addEventListener('change', updateMeter);
document.getElementById('tempo').addEventListener('input', updatePlayer);
document.getElementById('tuplet-size').addEventListener('change', updatePlayer);
document.getElementById('tuplet-n').addEventListener('input', updatePlayer);

updateMeter();