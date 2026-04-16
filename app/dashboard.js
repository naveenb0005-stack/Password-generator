// --- STATE & DATA ---
const WORDS = ["quantum", "cyber", "neural", "planet", "galaxy", "stellar", "logic", "matrix", "vector", "binary", "crypto", "secure", "vault", "shield", "ghost", "stone", "ocean", "shadow", "light"];
const CHARS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+~`|}{[]:;?><,./-="
};

let currentMode = "random"; // random, passphrase, pin
const historyKey = "passHistoryVault";

// --- DOM ELEMENTS ---
const els = {
  password: document.getElementById('password'),
  length: document.getElementById('length'),
  lengthVal: document.getElementById('lengthValue'),
  lengthLabel: document.getElementById('lengthLabel'),
  charOptions: document.getElementById('charOptions'),
  genTime: document.getElementById('genTimeText'),
  copyFeedback: document.getElementById('copyFeedback'),
  historyTableBody: document.getElementById('historyTableBody')
};

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
  // 1. Theme init
  if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
  
  // 2. Load History
  renderHistory();
  
  // 3. Generate initial pass
  generatePassword();

  // 4. Handle Direct Routing via URL parameters
  const params = new URLSearchParams(window.location.search);
  const view = params.get("view");

  if (view === "history") {
    document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
    document.querySelector('[data-target="history-view"]').classList.add('active');

    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById("history-view").classList.add('active');
  }
});

// --- THEME TOGGLE ---
document.getElementById('themeToggle')?.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

// --- SIDEBAR ROUTING ---
document.querySelectorAll('.menu-item').forEach(item => {
  item.addEventListener('click', (e) => {
    // Update active class on menu
    document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
    e.currentTarget.classList.add('active');

    // Switch view
    const targetId = e.currentTarget.dataset.target;
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(targetId).classList.add('active');
  });
});

// --- CRYPTO RANDOM GENERATOR ---
function getSecureRandomInt(max) {
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] % max;
}

// --- PASSWORD LOGIC ---
function generatePassword() {
  let finalPassword = "";
  let pool = "";
  const len = parseInt(els.length.value);

  const opts = {
    upper: document.getElementById('uppercase').checked,
    lower: document.getElementById('lowercase').checked,
    num: document.getElementById('numbers').checked,
    sym: document.getElementById('symbols').checked
  };

  if (currentMode === "pin") {
    for (let i = 0; i < len; i++) finalPassword += CHARS.numbers[getSecureRandomInt(10)];
  } 
  else if (currentMode === "passphrase") {
    let words = [];
    for (let i = 0; i < len; i++) words.push(WORDS[getSecureRandomInt(WORDS.length)]);
    finalPassword = words.join("-");
  } 
  else { // Random Mode
    if (opts.upper) pool += CHARS.upper;
    if (opts.lower) pool += CHARS.lower;
    if (opts.num)   pool += CHARS.numbers;
    if (opts.sym)   pool += CHARS.symbols;

    if (!pool) { els.password.value = ""; return; }
    
    for (let i = 0; i < len; i++) {
      finalPassword += pool[getSecureRandomInt(pool.length)];
    }
  }

  // Update UI
  els.password.value = finalPassword;
  
  // Set Time
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  els.genTime.innerText = `Generated at: ${timeStr}`;

  // Save to History
  saveToHistory(finalPassword, timeStr);
}

// --- MODE SWITCHER ---
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    currentMode = e.target.dataset.mode;
    
    if (currentMode === "passphrase") {
      els.charOptions.style.display = 'none';
      els.length.min = 3; els.length.max = 8; els.length.value = 4;
      els.lengthLabel.innerText = "Words";
    } else if (currentMode === "pin") {
      els.charOptions.style.display = 'none';
      els.length.min = 4; els.length.max = 12; els.length.value = 6;
      els.lengthLabel.innerText = "Digits";
    } else {
      els.charOptions.style.display = 'grid';
      els.length.min = 4; els.length.max = 64; els.length.value = 16;
      els.lengthLabel.innerText = "Length";
    }
    
    els.lengthVal.innerText = els.length.value;
    generatePassword();
  });
});

// Update slider value
els.length.addEventListener('input', (e) => {
  els.lengthVal.innerText = e.target.value;
});

// Auto-generate on input changes
els.length.addEventListener('change', generatePassword);
document.querySelectorAll('.checkbox-label input').forEach(chk => {
  chk.addEventListener('change', generatePassword);
});

// --- COPY FUNCTION ---
async function copyPassword() {
  const pwd = els.password.value;
  if (!pwd) return;
  await copyToClipboard(pwd);
  
  els.copyFeedback.classList.add('show');
  setTimeout(() => els.copyFeedback.classList.remove('show'), 1500);
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    console.error("Clipboard copy failed");
  }
}

// --- HISTORY LOGIC ---
function saveToHistory(pwd, time) {
  let history = JSON.parse(localStorage.getItem(historyKey) || '[]');
  history.unshift({ password: pwd, time: time });
  if (history.length > 10) history.pop(); // Keep last 10
  localStorage.setItem(historyKey, JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  let history = JSON.parse(localStorage.getItem(historyKey) || '[]');
  els.historyTableBody.innerHTML = "";
  
  history.forEach(item => {
    // Mask logic: first 2 + *** + last 2
    let displayPass = item.password;
    if(item.password.length > 5) {
        displayPass = item.password.substring(0,2) + '<span class="mask-text">****</span>' + item.password.slice(-2);
    } else {
        displayPass = '<span class="mask-text">****</span>';
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${displayPass}</td>
      <td>${item.time}</td>
      <td><button class="icon-btn" onclick="copyToClipboard('${item.password}')" title="Copy">📋</button></td>
    `;
    els.historyTableBody.appendChild(tr);
  });
}

function clearHistory() {
  localStorage.removeItem(historyKey);
  renderHistory();
}