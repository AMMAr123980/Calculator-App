/* =========================================================
   RECKON — Calculator engine
   Vanilla JS, no dependencies. State machine drives the
   display; a small formatter keeps numbers readable.
   ========================================================= */

(() => {
  'use strict';

  /* ---------- DOM references ---------- */
  const displayEl      = document.getElementById('display');
  const expressionEl   = document.getElementById('expression');
  const statusLed      = document.getElementById('statusLed');
  const keypad          = document.querySelector('.keypad');
  const themeSwitch     = document.getElementById('themeSwitch');
  const historyToggle   = document.getElementById('historyToggle');
  const historyPanel    = document.getElementById('historyPanel');
  const historyList     = document.getElementById('historyList');
  const clearHistoryBtn = document.getElementById('clearHistory');
  const copyBtn         = document.getElementById('copyBtn');

  const MAX_DIGITS = 12;

  /* ---------- Calculator state ---------- */
  let currentValue   = '0';   // string shown on the main display
  let previousValue  = null;  // number, the left-hand operand
  let operator        = null;  // '+', '−', '×', '÷'
  let waitingForNext  = false; // true right after an operator/equals
  let justEvaluated   = false; // true right after '='
  let history = [];

  /* ---------- Formatting ---------- */
  function formatNumber(num) {
    if (num === null || Number.isNaN(num)) return 'Error';
    if (!Number.isFinite(num)) return 'Error';

    const abs = Math.abs(num);
    if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
      return num.toExponential(6).replace(/\.?0+e/, 'e');
    }

    let str = String(Number(num.toFixed(10)));
    if (str.replace(/[-.]/g, '').length > MAX_DIGITS) {
      str = num.toPrecision(MAX_DIGITS);
      str = String(Number(str));
    }
    return str;
  }

  function render() {
    displayEl.textContent = currentValue;

    if (operator && previousValue !== null) {
      const opDisplay = waitingForNext
        ? `${formatNumber(previousValue)} ${operator}`
        : `${formatNumber(previousValue)} ${operator} ${currentValue}`;
      expressionEl.textContent = opDisplay;
    } else {
      expressionEl.textContent = '\u00A0';
    }
  }

  function flashError() {
    statusLed.classList.remove('is-error');
    // force reflow so the animation can restart
    void statusLed.offsetWidth;
    statusLed.classList.add('is-error');
  }

  /* ---------- Core actions ---------- */
  function inputDigit(digit) {
    if (currentValue === 'Error' || justEvaluated) {
      currentValue = digit;
      justEvaluated = false;
      previousValue = null;
      operator = null;
      waitingForNext = false;
    } else if (waitingForNext) {
      currentValue = digit;
      waitingForNext = false;
    } else if (currentValue === '0') {
      currentValue = digit;
    } else {
      if (currentValue.replace(/[-.]/g, '').length >= MAX_DIGITS) return;
      currentValue += digit;
    }
    render();
  }

  function inputDecimal() {
    if (currentValue === 'Error' || justEvaluated) {
      currentValue = '0.';
      justEvaluated = false;
      previousValue = null;
      operator = null;
      waitingForNext = false;
      render();
      return;
    }
    if (waitingForNext) {
      currentValue = '0.';
      waitingForNext = false;
      render();
      return;
    }
    // Prevent multiple decimal points
    if (!currentValue.includes('.')) {
      currentValue += '.';
      render();
    }
  }

  function deleteLast() {
    if (currentValue === 'Error' || justEvaluated) {
      clearAll();
      return;
    }
    if (waitingForNext) return; // nothing to delete on a fresh operand
    currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : '0';
    render();
  }

  function clearAll() {
    currentValue = '0';
    previousValue = null;
    operator = null;
    waitingForNext = false;
    justEvaluated = false;
    render();
  }

  function toggleSign() {
    if (currentValue === '0' || currentValue === 'Error') return;
    currentValue = currentValue.startsWith('-') ? currentValue.slice(1) : `-${currentValue}`;
    render();
  }

  function applyPercent() {
    if (currentValue === 'Error') return;
    const value = parseFloat(currentValue);
    let result;
    if (operator && previousValue !== null) {
      // percent relative to the pending operand, e.g. 200 + 10% = 220
      result = (previousValue * value) / 100;
    } else {
      result = value / 100;
    }
    currentValue = formatNumber(result);
    waitingForNext = false;
    render();
  }

  function compute(a, b, op) {
    switch (op) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷':
        if (b === 0) return null; // division by zero
        return a / b;
      default: return b;
    }
  }

  function chooseOperator(nextOp) {
    if (currentValue === 'Error') return;

    if (operator && waitingForNext) {
      // user changed their mind about the operator
      operator = nextOp;
      render();
      return;
    }

    const inputValue = parseFloat(currentValue);

    if (operator && !waitingForNext) {
      const result = compute(previousValue, inputValue, operator);
      if (result === null) {
        showError();
        return;
      }
      previousValue = result;
      currentValue = formatNumber(result);
    } else {
      previousValue = inputValue;
    }

    operator = nextOp;
    waitingForNext = true;
    justEvaluated = false;
    render();
  }

  function evaluate() {
    if (currentValue === 'Error') return;
    if (operator === null || waitingForNext) return;

    const inputValue = parseFloat(currentValue);
    const result = compute(previousValue, inputValue, operator);

    if (result === null) {
      showError();
      return;
    }

    const expressionText = `${formatNumber(previousValue)} ${operator} ${formatNumber(inputValue)}`;
    const resultText = formatNumber(result);
    addHistoryEntry(expressionText, resultText);

    currentValue = resultText;
    previousValue = null;
    operator = null;
    waitingForNext = false;
    justEvaluated = true;
    render();
  }

  function showError() {
    currentValue = 'Error';
    previousValue = null;
    operator = null;
    waitingForNext = false;
    justEvaluated = true;
    expressionEl.textContent = 'Cannot divide by zero';
    displayEl.textContent = currentValue;
    flashError();
  }

  /* ---------- History ---------- */
  function addHistoryEntry(expressionText, resultText) {
    history.push({ expressionText, resultText });
    if (history.length > 30) history.shift();
    renderHistory();
  }

  function renderHistory() {
    if (history.length === 0) {
      historyList.innerHTML = '<li class="history__empty">No calculations yet</li>';
      return;
    }
    historyList.innerHTML = history
      .map(
        (item) =>
          `<li><span>${item.expressionText}</span><span class="result">= ${item.resultText}</span></li>`
      )
      .join('');
  }

  function clearHistory() {
    history = [];
    renderHistory();
  }

  /* ---------- Theme ---------- */
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeSwitch.setAttribute('aria-checked', String(theme === 'night'));
    try { localStorage.setItem('reckon-theme', theme); } catch (e) { /* storage unavailable */ }
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem('reckon-theme'); } catch (e) { /* storage unavailable */ }
    if (saved === 'day' || saved === 'night') {
      setTheme(saved);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'night' : 'day');
    }
  }

  /* ---------- Copy to clipboard ---------- */
  async function copyResult() {
    const text = displayEl.textContent;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.classList.add('is-copied');
      copyBtn.lastChild.textContent = ' Copied';
      setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyBtn.lastChild.textContent = ' Copy result';
      }, 1400);
    } catch (e) {
      // Clipboard API unavailable (e.g. insecure context) — fail silently.
    }
  }

  /* ---------- Event wiring: keypad ---------- */
  keypad.addEventListener('click', (event) => {
    const btn = event.target.closest('.key');
    if (!btn) return;
    const { action, num, op } = btn.dataset;

    switch (action) {
      case 'number':   inputDigit(num); break;
      case 'decimal':  inputDecimal(); break;
      case 'delete':   deleteLast(); break;
      case 'clear':    clearAll(); break;
      case 'percent':  applyPercent(); break;
      case 'operator': chooseOperator(op); break;
      case 'equals':   evaluate(); break;
    }
  });

  /* ---------- Event wiring: theme switch ---------- */
  themeSwitch.addEventListener('click', () => {
    const isNight = document.documentElement.getAttribute('data-theme') === 'night';
    setTheme(isNight ? 'day' : 'night');
  });

  /* ---------- Event wiring: history drawer ---------- */
  historyToggle.addEventListener('click', () => {
    const isOpen = historyPanel.classList.toggle('is-open');
    historyToggle.setAttribute('aria-expanded', String(isOpen));
  });

  clearHistoryBtn.addEventListener('click', clearHistory);

  document.addEventListener('click', (event) => {
    if (
      historyPanel.classList.contains('is-open') &&
      !historyPanel.contains(event.target) &&
      !historyToggle.contains(event.target)
    ) {
      historyPanel.classList.remove('is-open');
      historyToggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- Event wiring: copy ---------- */
  copyBtn.addEventListener('click', copyResult);

  /* ---------- Keyboard support ---------- */
  const KEY_OPERATOR_MAP = { '+': '+', '-': '−', '*': '×', '/': '÷' };

  window.addEventListener('keydown', (event) => {
    const { key } = event;

    if (/^[0-9]$/.test(key)) {
      inputDigit(key);
      return;
    }
    if (key === '.') { inputDecimal(); return; }
    if (key === 'Backspace') { deleteLast(); return; }
    if (key === 'Delete') { clearAll(); return; }
    if (key === 'Escape') { clearAll(); return; }
    if (key === '%') { applyPercent(); return; }
    if (key === 'Enter' || key === '=') { event.preventDefault(); evaluate(); return; }
    if (key in KEY_OPERATOR_MAP) { chooseOperator(KEY_OPERATOR_MAP[key]); return; }
  });

  /* ---------- Init ---------- */
  initTheme();
  render();
  renderHistory();
})();
