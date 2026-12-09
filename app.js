(() => {
  const MIN_LEN = 6;
  const MAX_LEN = 64;
  const MIN_COUNT = 1;
  const MAX_COUNT = 10;

  const SETS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    digit: '0123456789',
    symbol: '!@#$%^&*()-_=+[]{};:,.<>?'
  };

  const form = document.getElementById('generator-form');
  const lengthRange = document.getElementById('length-range');
  const lengthNumber = document.getElementById('length-number');
  const lengthOutput = document.getElementById('length-output');
  const headerLength = document.getElementById('header-length');
  const headerStrength = document.getElementById('header-strength');
  const strengthLabel = document.getElementById('strength-label');
  const strengthMeter = document.getElementById('strength-meter');
  const resultsStrength = document.getElementById('results-strength');

  const optUpper = document.getElementById('opt-upper');
  const optLower = document.getElementById('opt-lower');
  const optDigit = document.getElementById('opt-digit');
  const optSymbol = document.getElementById('opt-symbol');
  const countInput = document.getElementById('count-input');

  const passwordList = document.getElementById('password-list');
  const allPasswordsText = document.getElementById('all-passwords-text');
  const consoleOutput = document.getElementById('console-output');

  const timers = new WeakMap();
  let lastCopyMessage = '';

  function randBelow(n) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / n) * n;
    let r;
    do {
      crypto.getRandomValues(buf);
      r = buf[0];
    } while (r >= limit);
    return r % n;
  }

  function generatePassword(length, options) {
    const activeSets = [];
    if (options.upper) activeSets.push(SETS.upper);
    if (options.lower) activeSets.push(SETS.lower);
    if (options.digit) activeSets.push(SETS.digit);
    if (options.symbol) activeSets.push(SETS.symbol);

    const pool = activeSets.join('');
    const chars = [];

    for (const set of activeSets) {
      chars.push(set[randBelow(set.length)]);
    }
    while (chars.length < length) {
      chars.push(pool[randBelow(pool.length)]);
    }

    for (let i = chars.length - 1; i > 0; i--) {
      const j = randBelow(i + 1);
      const tmp = chars[i];
      chars[i] = chars[j];
      chars[j] = tmp;
    }

    return chars.join('');
  }

  function strengthOf(length, typeCount) {
    let score = typeCount;
    if (length >= 8) score++;
    if (length >= 12) score++;
    if (length >= 16) score++;

    let label = 'Weak';
    if (score >= 6) label = 'Strong';
    else if (score >= 4) label = 'Medium';

    return { score, label };
  }

  function setError(input, errorId, message) {
    const el = document.getElementById(errorId);
    if (input) input.setAttribute('aria-invalid', 'true');
    if (el) {
      el.textContent = message;
      el.hidden = false;
    }
  }

  function clearError(input, errorId) {
    const el = document.getElementById(errorId);
    if (input) input.removeAttribute('aria-invalid');
    if (el) {
      el.textContent = '';
      el.hidden = true;
    }
  }

  function syncSliderVisual(len) {
    lengthRange.style.setProperty('--attr-min', String(MIN_LEN));
    lengthRange.style.setProperty('--attr-max', String(MAX_LEN));
    lengthRange.style.setProperty('--control-value', String(len));
    lengthRange.setAttribute('aria-valuetext', `${len} characters`);
    lengthOutput.textContent = String(len);
    headerLength.textContent = String(len);
  }

  function getSelectedOptions() {
    const upper = optUpper.checked;
    const lower = optLower.checked;
    const digit = optDigit.checked;
    const symbol = optSymbol.checked;
    const typeCount = Number(upper) + Number(lower) + Number(digit) + Number(symbol);
    return { upper, lower, digit, symbol, typeCount };
  }

  function updateStrengthPreview(length) {
    const { typeCount } = getSelectedOptions();
    const { score, label } = strengthOf(length, typeCount);
    strengthLabel.textContent = label;
    strengthLabel.dataset.level = label;
    headerStrength.textContent = label;
    strengthMeter.value = score;
    strengthMeter.textContent = label;
  }

  function validateLength() {
    const raw = lengthNumber.value.trim();
    if (!/^\d+$/.test(raw)) {
      setError(lengthNumber, 'length-error', `Please enter a number between ${MIN_LEN} and ${MAX_LEN}.`);
      return null;
    }
    const val = Number(raw);
    if (val < MIN_LEN || val > MAX_LEN) {
      setError(lengthNumber, 'length-error', `Please enter a number between ${MIN_LEN} and ${MAX_LEN}.`);
      return null;
    }
    clearError(lengthNumber, 'length-error');
    return val;
  }

  function validateTypes() {
    const opts = getSelectedOptions();
    if (opts.typeCount === 0) {
      setError(null, 'types-error', 'Select at least one character type.');
      return null;
    }
    clearError(null, 'types-error');
    return opts;
  }

  function validateCount() {
    const raw = countInput.value.trim();
    if (!/^\d+$/.test(raw)) {
      setError(countInput, 'count-error', `Please enter a number between ${MIN_COUNT} and ${MAX_COUNT}.`);
      return null;
    }
    const val = Number(raw);
    if (val < MIN_COUNT || val > MAX_COUNT) {
      setError(countInput, 'count-error', `Please enter a number between ${MIN_COUNT} and ${MAX_COUNT}.`);
      return null;
    }
    clearError(countInput, 'count-error');
    return val;
  }

  function renderResults(passwords, length, options) {
    const { label } = strengthOf(length, options.typeCount);
    resultsStrength.textContent = label;
    passwordList.replaceChildren();

    passwords.forEach((pw, idx) => {
      const li = document.createElement('li');
      li.className = 'password-item';

      const code = document.createElement('code');
      code.id = `pw-value-${idx + 1}`;
      code.className = 'password-value';
      code.textContent = pw;

      const copyWrap = document.createElement('span');
      copyWrap.className = 'copy';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary btn-sm copy-button';
      btn.setAttribute('command', '--copy');
      btn.setAttribute('commandfor', code.id);
      btn.setAttribute('aria-label', `Copy password ${idx + 1}`);
      btn.textContent = 'Copy';

      const tip = document.createElement('span');
      tip.className = 'tip';
      tip.setAttribute('role', 'status');

      copyWrap.append(btn, tip);
      li.append(code, copyWrap);
      passwordList.appendChild(li);
    });

    allPasswordsText.textContent = passwords.join('\n');

    const lines = [
      '=====================================',
      '        PASSWORD GENERATOR',
      '=====================================',
      '',
      `Password length (6-64): ${length}`,
      `Include uppercase letters (A-Z)? (y/n): ${options.upper ? 'y' : 'n'}`,
      `Include lowercase letters (a-z)? (y/n): ${options.lower ? 'y' : 'n'}`,
      `Include digits (0-9)? (y/n): ${options.digit ? 'y' : 'n'}`,
      `Include symbols (!@#$...)? (y/n): ${options.symbol ? 'y' : 'n'}`,
      `How many passwords (1-10): ${passwords.length}`,
      '',
      `Generated passwords (strength: ${label})`,
      '-------------------------------------'
    ];
    passwords.forEach((pw, idx) => {
      lines.push(`${String(idx + 1).padStart(2, ' ')}. ${pw}`);
    });
    consoleOutput.textContent = lines.join('\n');
  }

  function legacyCopy(text) {
    const previousFocus = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    clearTimeout(timers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');

    let message = ok ? 'Copied' : 'Copy failed';
    if (message === lastCopyMessage) message += '\u00A0';
    lastCopyMessage = message;

    tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => {
      tip.textContent = message;
    });

    timers.set(
      button,
      setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        tip.textContent = '';
      }, 2000)
    );
  }

  async function copyFromTarget(button, target) {
    const text = target.matches('input, textarea') ? target.value : target.textContent.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      reportCopy(button, true);
    } catch {
      reportCopy(button, legacyCopy(text));
    }
  }

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy' && event.target) {
          copyFromTarget(event.source, event.target);
        }
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copyFromTarget(button, target);
    });
  }

  lengthRange.addEventListener('input', () => {
    const len = Number(lengthRange.value);
    lengthNumber.value = String(len);
    clearError(lengthNumber, 'length-error');
    syncSliderVisual(len);
    updateStrengthPreview(len);
  });

  lengthNumber.addEventListener('input', () => {
    clearError(lengthNumber, 'length-error');
    const raw = lengthNumber.value.trim();
    if (/^\d+$/.test(raw)) {
      const n = Number(raw);
      if (n >= MIN_LEN && n <= MAX_LEN) {
        lengthRange.value = String(n);
        syncSliderVisual(n);
        updateStrengthPreview(n);
      }
    }
  });

  lengthNumber.addEventListener('blur', () => {
    validateLength();
  });

  [optUpper, optLower, optDigit, optSymbol].forEach((cb) => {
    cb.addEventListener('change', () => {
      validateTypes();
      updateStrengthPreview(Number(lengthRange.value));
    });
  });

  countInput.addEventListener('input', () => clearError(countInput, 'count-error'));
  countInput.addEventListener('blur', () => {
    if (countInput.value.length > 0) validateCount();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const len = validateLength();
    const opts = validateTypes();
    const count = validateCount();

    if (len === null) {
      lengthNumber.focus();
      return;
    }
    if (opts === null) {
      optUpper.focus();
      return;
    }
    if (count === null) {
      countInput.focus();
      return;
    }

    const passwords = [];
    for (let i = 0; i < count; i++) {
      passwords.push(generatePassword(len, opts));
    }
    renderResults(passwords, len, opts);
  });

  const initialLength = Number(lengthRange.value);
  const initialOptions = getSelectedOptions();
  syncSliderVisual(initialLength);
  updateStrengthPreview(initialLength);
  renderResults(
    [
      generatePassword(initialLength, initialOptions),
      generatePassword(initialLength, initialOptions),
      generatePassword(initialLength, initialOptions)
    ],
    initialLength,
    initialOptions
  );
})();
