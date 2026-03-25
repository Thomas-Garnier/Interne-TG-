const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');

let currentValue = '0';
let previousValue = '';
let operator = null;
let shouldResetDisplay = false;

function updateDisplay() {
    resultEl.textContent = currentValue;
    if (operator && previousValue) {
        const symbols = { add: '+', subtract: '−', multiply: '×', divide: '÷' };
        expressionEl.textContent = `${previousValue} ${symbols[operator]}`;
    } else {
        expressionEl.textContent = '';
    }
}

function inputDigit(digit) {
    if (shouldResetDisplay) {
        currentValue = digit;
        shouldResetDisplay = false;
    } else {
        currentValue = currentValue === '0' ? digit : currentValue + digit;
    }
}

function inputDecimal() {
    if (shouldResetDisplay) {
        currentValue = '0.';
        shouldResetDisplay = false;
        return;
    }
    if (!currentValue.includes('.')) {
        currentValue += '.';
    }
}

function calculate(left, op, right) {
    const a = parseFloat(left);
    const b = parseFloat(right);
    switch (op) {
        case 'add': return a + b;
        case 'subtract': return a - b;
        case 'multiply': return a * b;
        case 'divide': return b === 0 ? 'Erreur' : a / b;
        default: return b;
    }
}

function formatResult(value) {
    if (typeof value === 'string') return value;
    if (Number.isInteger(value) && Math.abs(value) < 1e15) return value.toString();
    const str = parseFloat(value.toPrecision(12)).toString();
    return str.length > 14 ? value.toExponential(6) : str;
}

function handleOperator(nextOp) {
    const value = currentValue;

    if (operator && !shouldResetDisplay) {
        const result = calculate(previousValue, operator, value);
        currentValue = formatResult(result);
        previousValue = currentValue;
    } else {
        previousValue = value;
    }

    operator = nextOp;
    shouldResetDisplay = true;
}

function handleEquals() {
    if (!operator) return;
    const result = calculate(previousValue, operator, currentValue);
    currentValue = formatResult(result);
    previousValue = '';
    operator = null;
    shouldResetDisplay = true;
}

function handleClear() {
    currentValue = '0';
    previousValue = '';
    operator = null;
    shouldResetDisplay = false;
}

function handleToggleSign() {
    if (currentValue !== '0') {
        currentValue = currentValue.startsWith('-')
            ? currentValue.slice(1)
            : '-' + currentValue;
    }
}

function handlePercent() {
    currentValue = formatResult(parseFloat(currentValue) / 100);
}

document.querySelector('.buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const { value, action } = btn.dataset;

    if (value !== undefined) {
        if (value === '.') {
            inputDecimal();
        } else {
            inputDigit(value);
        }
    }

    if (action) {
        switch (action) {
            case 'clear': handleClear(); break;
            case 'toggle-sign': handleToggleSign(); break;
            case 'percent': handlePercent(); break;
            case 'equals': handleEquals(); break;
            default: handleOperator(action); break;
        }
    }

    // Highlight active operator
    document.querySelectorAll('.highlight').forEach(b => b.classList.remove('active'));
    if (operator && shouldResetDisplay) {
        const activeBtn = document.querySelector(`[data-action="${operator}"]`);
        if (activeBtn) activeBtn.classList.add('active');
    }

    updateDisplay();
});

// Keyboard support
document.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key >= '0' && key <= '9') inputDigit(key);
    else if (key === '.') inputDecimal();
    else if (key === '+') handleOperator('add');
    else if (key === '-') handleOperator('subtract');
    else if (key === '*') handleOperator('multiply');
    else if (key === '/') { e.preventDefault(); handleOperator('divide'); }
    else if (key === 'Enter' || key === '=') handleEquals();
    else if (key === 'Escape') handleClear();
    else if (key === '%') handlePercent();
    else return;

    document.querySelectorAll('.highlight').forEach(b => b.classList.remove('active'));
    if (operator && shouldResetDisplay) {
        const activeBtn = document.querySelector(`[data-action="${operator}"]`);
        if (activeBtn) activeBtn.classList.add('active');
    }

    updateDisplay();
});
