function add(x, y) {
  return x + y;
}

function subtract(x, y) {
  return x - y;
}

function multiply(x, y) {
  return x * y;
}

function divide(x, y) {
  if (y === 0) {
    return 'You cant divide by 0';
  }
  return x / y;
}

function operate(x, operand, y) {
  if (operand === '+') return add(x, y);
  if (operand === '-') return subtract(x, y);
  if (operand === '*') return multiply(x, y);
  if (operand === '/') return divide(x, y);
}

function formatNumber(num) {
  if (num === 0) return 0; // Normalize -0 to 0
  if (Number.isSafeInteger(num)) return num;
  return Number(num.toPrecision(12));
}

const display = document.querySelector('.display');
const operands = ['/', '+', '*', '-', '='];
const values = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.'];
const inputButton = document.querySelector('.calc-inputs');

let nextNum = false;
let firstNum;
let operand = '';
let secondNum;
let total;
let result = false;
let hasError = false;

function cleanOperation() {
  display.textContent = '';
  firstNum = undefined;
  operand = '';
  secondNum = undefined;
  nextNum = false;
  total = undefined;
  result = false;
  hasError = false;
}

function numberInput(input) {
  // Starting a fresh calculation right after a result or error
  if (result || hasError) {
    cleanOperation();
  }

  // Transitioning from first number + operand to second number
  if (operand !== '' && !nextNum) {
    display.textContent = input === '.' ? '0.' : input;
    nextNum = true;
    return;
  }

  const current = display.textContent;

  if (input === '.') {
    // Prevent duplicate decimals or decimal inside scientific notation
    if (current.includes('.') || current.includes('e') || current.includes('E')) return;
    display.textContent = current === '' ? '0.' : `${current}.`;
    return;
  }

  // Prevent leading zeros (e.g. "00" or "05")
  if (current === '0' || current === '-0') {
    if (input === '0') return;
    display.textContent = current.startsWith('-') ? `-${input}` : input;
    return;
  }

  display.textContent += input;
}

function operateInput(input) {
  if (hasError || display.textContent === '') return;

  // Switching operator before entering second number
  if (!nextNum && operand !== '') {
    if (input === '=') return;
    operand = input;
    display.textContent = `${firstNum}${operand}`;
    return;
  }

  // Entering first operator (from first number or from a previous '=' result)
  if (!nextNum) {
    if (input === '=') return;
    const parsed = Number(display.textContent);
    if (!Number.isFinite(parsed)) return;

    firstNum = parsed;
    operand = input;
    result = false;
    display.textContent = `${firstNum}${operand}`;
    return;
  }

  // Evaluating firstNum <operand> secondNum
  const parsedSecond = Number(display.textContent);
  if (!Number.isFinite(parsedSecond)) return;

  secondNum = parsedSecond;
  total = operate(firstNum, operand, secondNum);

  if (typeof total === 'string' || !Number.isFinite(total)) {
    display.textContent = typeof total === 'string' ? total : 'Overflow';
    firstNum = undefined;
    secondNum = undefined;
    operand = '';
    nextNum = false;
    result = true;
    hasError = true;
    return;
  }

  total = formatNumber(total);
  firstNum = total;
  secondNum = undefined;
  nextNum = false;

  if (input === '=') {
    operand = '';
    result = true;
    display.textContent = String(total);
  } else {
    operand = input;
    result = false;
    display.textContent = `${total}${operand}`;
  }
}

function deleteInput() {
  if (result || hasError) {
    cleanOperation();
    return;
  }

  if (display.textContent === '') return;

  // Deleting pending operator (e.g. "5+" -> "5")
  if (operand !== '' && !nextNum) {
    operand = '';
    display.textContent = String(firstNum);
    return;
  }

  const updated = display.textContent.slice(0, -1);
  const isInvalid = updated === '' || !Number.isFinite(Number(updated));

  // Deleting inside second number: if emptied, restore "<firstNum><operand>"
  if (nextNum) {
    if (isInvalid) {
      nextNum = false;
      display.textContent = `${firstNum}${operand}`;
    } else {
      display.textContent = updated;
    }
    return;
  }

  // Deleting inside first number
  if (isInvalid) {
    display.textContent = '';
    firstNum = undefined;
  } else {
    display.textContent = updated;
  }
}

function handleInput(input) {
  if (input === 'CE') {
    cleanOperation();
  } else if (input === 'DEL') {
    deleteInput();
  } else if (operands.includes(input)) {
    operateInput(input);
  } else if (values.includes(input)) {
    numberInput(input);
  }
}

/* Delegated click event listener */
inputButton.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  handleInput(btn.textContent.trim());
});

/* Keyboard Listener */
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  const key = e.key;

  if (key === 'Enter' || key === '=') {
    e.preventDefault();
    handleInput('=');
  } else if (key === 'Backspace') {
    e.preventDefault();
    handleInput('DEL');
  } else if (key === 'Escape') {
    e.preventDefault();
    handleInput('CE');
  } else if (key === '/') {
    e.preventDefault();
    handleInput('/');
  } else if (operands.includes(key) || values.includes(key)) {
    handleInput(key);
  }
});