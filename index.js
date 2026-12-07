function getMeterName(beats, beatUnit) {
    let tupleType;
    let meterName;
    const tupleTypes = [undefined, "Single", "Duple", "Triple", "Quadruple"];

    if ([2,3,4].includes(beats) && [2,4].includes(beatUnit)) {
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
        return `${meterName} ${tupleType}-tuple`;
    }
    else {
        return `${meterName} ${tupleTypes[tupleType]}`;
    }
}

function updateMeter() {
    const beats = document.getElementById('beats-per-measure').value;
    const beatUnit = Number(document.getElementById('beat-unit').value);

    document.getElementById('meter-name').innerText = getMeterName(beats, beatUnit);
}

document.getElementById('beats-per-measure').addEventListener('input', updateMeter);
document.getElementById('beat-unit').addEventListener('change', updateMeter);