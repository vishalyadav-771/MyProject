let count = 0;

const countOutput = document.getElementById('count');
const stepInput = document.getElementById('step');

function getStep() {
    if (!stepInput.reportValidity()) {
        return null;
    }

    return stepInput.valueAsNumber;
}

function renderCount() {
    countOutput.value = String(count);
}

document.getElementById('increment').addEventListener('click', () => {
    const step = getStep();
    if (step !== null) {
        count += step;
        renderCount();
    }
});

document.getElementById('decrement').addEventListener('click', () => {
    const step = getStep();
    if (step !== null) {
        count -= step;
        renderCount();
    }
});

document.getElementById('reset').addEventListener('click', () => {
    count = 0;
    renderCount();
});