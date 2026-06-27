// ===== Timezone Constants =====
const CA_TZ = 'America/Los_Angeles';
const EG_TZ = 'Africa/Cairo';

// ===== DOM Elements =====
const caTimeEl = document.getElementById('ca-time');
const caDateEl = document.getElementById('ca-date');
const egTimeEl = document.getElementById('eg-time');
const egDateEl = document.getElementById('eg-date');
const timeDiffEl = document.getElementById('time-diff');

const btnCaToEg = document.getElementById('btn-ca-to-eg');
const btnEgToCa = document.getElementById('btn-eg-to-ca');
const inputLabel = document.getElementById('input-label');
const inputTime = document.getElementById('input-time');
const inputDate = document.getElementById('input-date');
const convertBtn = document.getElementById('convert-btn');

const resultCard = document.getElementById('result-card');
const resultFromEmoji = document.getElementById('result-from-emoji');
const resultFromLabel = document.getElementById('result-from-label');
const resultFromTime = document.getElementById('result-from-time');
const resultFromDate = document.getElementById('result-from-date');
const resultToEmoji = document.getElementById('result-to-emoji');
const resultToLabel = document.getElementById('result-to-label');
const resultToTime = document.getElementById('result-to-time');
const resultToDate = document.getElementById('result-to-date');
const dayDiffNote = document.getElementById('day-diff-note');
const dayDiffText = document.getElementById('day-diff-text');
const refGrid = document.getElementById('ref-grid');

let direction = 'ca-to-eg'; // current conversion direction

// ===== Utility Functions =====
function formatTime(date, tz) {
  return date.toLocaleTimeString('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}

function formatTimeShort(date, tz) {
  return date.toLocaleTimeString('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

function formatDate(date, tz) {
  return date.toLocaleDateString('en-US', {
    timeZone: tz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function formatDateShort(date, tz) {
  return date.toLocaleDateString('en-US', {
    timeZone: tz,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}

// Get the UTC offset in hours for a timezone at a given date
function getOffsetHours(date, tz) {
  const str = date.toLocaleString('en-US', { timeZone: tz, timeZoneName: 'shortOffset' });
  const match = str.match(/GMT([+-]\d+)/);
  if (match) return parseInt(match[1]);
  // Fallback: compute from date parts
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hour: 'numeric', hour12: false, minute: 'numeric'
  }).formatToParts(date);
  return 0;
}

// ===== Live Clock Update =====
function updateLiveClocks() {
  const now = new Date();
  caTimeEl.textContent = formatTime(now, CA_TZ);
  caDateEl.textContent = formatDate(now, CA_TZ);
  egTimeEl.textContent = formatTime(now, EG_TZ);
  egDateEl.textContent = formatDate(now, EG_TZ);

  // Calculate time difference
  const caOffset = getOffsetHours(now, CA_TZ);
  const egOffset = getOffsetHours(now, EG_TZ);
  const diff = egOffset - caOffset;
  timeDiffEl.textContent = (diff >= 0 ? '+' : '') + diff + 'h';
}

// ===== Direction Toggle =====
btnCaToEg.addEventListener('click', () => {
  direction = 'ca-to-eg';
  btnCaToEg.classList.add('active');
  btnEgToCa.classList.remove('active');
  inputLabel.textContent = 'Enter California Time';
  resultCard.classList.add('hidden');
});

btnEgToCa.addEventListener('click', () => {
  direction = 'eg-to-ca';
  btnEgToCa.classList.add('active');
  btnCaToEg.classList.remove('active');
  inputLabel.textContent = 'Enter Egypt Time';
  resultCard.classList.add('hidden');
});

// ===== Conversion Logic =====
function convertTime() {
  const timeVal = inputTime.value; // HH:MM
  if (!timeVal) return;

  const [hours, minutes] = timeVal.split(':').map(Number);
  const dateVal = inputDate.value; // YYYY-MM-DD or empty

  let fromTZ, toTZ, fromLabel, toLabel, fromEmoji, toEmoji;
  if (direction === 'ca-to-eg') {
    fromTZ = CA_TZ; toTZ = EG_TZ;
    fromLabel = 'California'; toLabel = 'Egypt';
    fromEmoji = '🌴'; toEmoji = '🏛️';
  } else {
    fromTZ = EG_TZ; toTZ = CA_TZ;
    fromLabel = 'Egypt'; toLabel = 'California';
    fromEmoji = '🏛️'; toEmoji = '🌴';
  }

  // Build a date in the source timezone
  // We use a trick: create a date string with the timezone and parse it
  let year, month, day;
  if (dateVal) {
    [year, month, day] = dateVal.split('-').map(Number);
  } else {
    const now = new Date();
    const nowStr = now.toLocaleDateString('en-CA', { timeZone: fromTZ });
    [year, month, day] = nowStr.split('-').map(Number);
  }

  // Create an approximate UTC date, then adjust
  const approx = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));
  // Get the offset of the source timezone at this approximate time
  const srcParts = getDatePartsInTZ(approx, fromTZ);
  // Adjust to get the actual UTC time
  const utcDate = buildUTCFromTZParts(year, month - 1, day, hours, minutes, fromTZ);

  // Format results
  resultFromEmoji.textContent = fromEmoji;
  resultFromLabel.textContent = fromLabel;
  resultFromTime.textContent = formatTimeShort(utcDate, fromTZ);
  resultFromDate.textContent = formatDateShort(utcDate, fromTZ);

  resultToEmoji.textContent = toEmoji;
  resultToLabel.textContent = toLabel;
  resultToTime.textContent = formatTimeShort(utcDate, toTZ);
  resultToDate.textContent = formatDateShort(utcDate, toTZ);

  // Check if dates differ
  const fromDay = utcDate.toLocaleDateString('en-CA', { timeZone: fromTZ });
  const toDay = utcDate.toLocaleDateString('en-CA', { timeZone: toTZ });
  if (fromDay !== toDay) {
    const fromD = new Date(fromDay);
    const toD = new Date(toDay);
    dayDiffNote.classList.remove('hidden');
    if (toD > fromD) {
      dayDiffText.textContent = 'Next day ✨';
    } else {
      dayDiffText.textContent = 'Previous day 🌙';
    }
  } else {
    dayDiffNote.classList.add('hidden');
  }

  resultCard.classList.remove('hidden');

  // Re-trigger animation
  resultCard.style.animation = 'none';
  resultCard.offsetHeight; // reflow
  resultCard.style.animation = '';
}

// Build a UTC Date from parts that represent local time in a timezone
function buildUTCFromTZParts(year, month, day, hours, minutes, tz) {
  // Start with a guess
  let guess = new Date(Date.UTC(year, month, day, hours, minutes, 0));
  // Get what time that guess represents in the target TZ
  const parts = getDatePartsInTZ(guess, tz);
  // Calculate the difference
  const diffMs = (hours - parts.hour) * 3600000 + (minutes - parts.minute) * 60000
    + (day - parts.day) * 86400000;
  guess = new Date(guess.getTime() + diffMs);

  // Verify and fine-tune (handle DST edge cases)
  const parts2 = getDatePartsInTZ(guess, tz);
  const diffMs2 = (hours - parts2.hour) * 3600000 + (minutes - parts2.minute) * 60000
    + (day - parts2.day) * 86400000;
  if (diffMs2 !== 0) {
    guess = new Date(guess.getTime() + diffMs2);
  }
  return guess;
}

function getDatePartsInTZ(date, tz) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
    hour12: false
  });
  const parts = {};
  fmt.formatToParts(date).forEach(p => {
    if (p.type === 'year') parts.year = parseInt(p.value);
    if (p.type === 'month') parts.month = parseInt(p.value);
    if (p.type === 'day') parts.day = parseInt(p.value);
    if (p.type === 'hour') parts.hour = parseInt(p.value) % 24;
    if (p.type === 'minute') parts.minute = parseInt(p.value);
    if (p.type === 'second') parts.second = parseInt(p.value);
  });
  return parts;
}

convertBtn.addEventListener('click', convertTime);
inputTime.addEventListener('keydown', (e) => { if (e.key === 'Enter') convertTime(); });

// ===== Quick Reference Table =====
function buildQuickRef() {
  const hours = [0, 3, 6, 8, 9, 10, 12, 14, 15, 17, 18, 20, 21, 23];
  const now = new Date();
  // Get today's date in CA
  const todayCA = now.toLocaleDateString('en-CA', { timeZone: CA_TZ });
  const [y, m, d] = todayCA.split('-').map(Number);

  refGrid.innerHTML = '';
  hours.forEach(h => {
    const utcDate = buildUTCFromTZParts(y, m - 1, d, h, 0, CA_TZ);
    const caStr = formatTimeShort(utcDate, CA_TZ);
    const egStr = formatTimeShort(utcDate, EG_TZ);

    const item = document.createElement('div');
    item.className = 'ref-item';
    item.innerHTML = `
      <div class="ref-ca">🌴 ${caStr}</div>
      <div class="ref-arrow">↓</div>
      <div class="ref-eg">🏛️ ${egStr}</div>
    `;
    refGrid.appendChild(item);
  });
}

// ===== Initialize =====
function init() {
  // Set today's date as default
  const now = new Date();
  const todayStr = now.toLocaleDateString('en-CA', { timeZone: CA_TZ });
  inputDate.value = todayStr;

  updateLiveClocks();
  setInterval(updateLiveClocks, 1000);
  buildQuickRef();
}

init();
