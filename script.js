/**
 * Life in Weeks
 * Vanilla JS port of the original React component.
 * All calculations are preserved exactly from the source implementation.
 */

// ----- Constants -----
const TOTAL_WEEKS = 4160; // ~80 year average lifespan
const WEEKS_PER_ROW = 52;
const AVG_BIRTHS_PER_DAY = 385000;
const AVG_DEATHS_PER_DAY = 166000;

// World population estimates by year (in billions)
const POPULATION_DATA = {
  1950: 2.5,
  1960: 3.0,
  1970: 3.7,
  1980: 4.4,
  1990: 5.3,
  2000: 6.1,
  2010: 6.9,
  2020: 7.8,
  2025: 8.1,
};

// ----- DOM references -----
const birthdateInput = document.getElementById('birthdate');
const visualizeBtn = document.getElementById('visualize-btn');
const resetBtn = document.getElementById('reset-btn');
const stepInput = document.getElementById('step-input');
const stepResults = document.getElementById('step-results');
const weekGridEl = document.getElementById('week-grid');
const hoverInfoEl = document.getElementById('hover-info');
const statsHighlightsEl = document.getElementById('stats-highlights');
const statsSocietalEl = document.getElementById('stats-societal');
const statsCosmicEl = document.getElementById('stats-cosmic');
const statsNaturalEl = document.getElementById('stats-natural');

let currentStats = null;

// ----- Helpers -----
function formatNumber(num) {
  return new Intl.NumberFormat().format(num);
}

function getPopulationAtYear(year) {
  const years = Object.keys(POPULATION_DATA).map(Number);
  const closestYear = years.reduce((prev, curr) =>
    Math.abs(curr - year) < Math.abs(prev - year) ? curr : prev
  );
  return Math.round(POPULATION_DATA[closestYear] * 1000000000);
}

function calculateStats(dateStr) {
  const birthDate = new Date(dateStr);
  const today = new Date();
  const birthYear = birthDate.getFullYear();

  const msInWeek = 1000 * 60 * 60 * 24 * 7;
  const weeksLived = Math.floor((today - birthDate) / msInWeek);

  const totalWeeks = TOTAL_WEEKS;
  const weeksRemaining = totalWeeks - weeksLived;
  const percentageLived = Math.round((weeksLived / totalWeeks) * 100);

  const msInDay = 1000 * 60 * 60 * 24;
  const daysLived = Math.floor((today - birthDate) / msInDay);

  const hoursSlept = Math.floor(daysLived * 8);
  const heartbeats = Math.floor(daysLived * 24 * 60 * 70);
  const breaths = Math.floor(daysLived * 24 * 60 * 16);
  const seasons = Math.floor(daysLived / 91.25);

  return {
    weeksLived,
    totalWeeks,
    weeksRemaining,
    percentageLived,
    daysLived,
    hoursSlept,
    heartbeats,
    breaths,
    seasons,
    birthYear,
  };
}

// ----- Rendering -----
function renderWeekGrid(stats) {
  const fragment = document.createDocumentFragment();
  const totalRows = Math.ceil(stats.totalWeeks / WEEKS_PER_ROW);

  for (let row = 0; row < totalRows; row++) {
    const rowEl = document.createElement('div');
    rowEl.className = 'week-row';

    for (let col = 0; col < WEEKS_PER_ROW; col++) {
      const weekNumber = row * WEEKS_PER_ROW + col;
      if (weekNumber >= stats.totalWeeks) continue;

      const isPast = weekNumber < stats.weeksLived;
      const isCurrent = weekNumber === stats.weeksLived;

      const cell = document.createElement('div');
      cell.className = 'week-cell ' + (isPast ? 'past' : isCurrent ? 'current' : 'future');
      cell.dataset.week = weekNumber;
      rowEl.appendChild(cell);
    }
    fragment.appendChild(rowEl);
  }

  weekGridEl.innerHTML = '';
  weekGridEl.appendChild(fragment);

  // Event delegation for hover (better performance than one listener per cell)
  weekGridEl.addEventListener('mouseover', handleGridHover);
  weekGridEl.addEventListener('mouseleave', () => {
    hoverInfoEl.textContent = '';
  });
}

function handleGridHover(e) {
  const cell = e.target.closest('.week-cell');
  if (!cell) return;

  const weekNumber = Number(cell.dataset.week);
  let label;
  if (weekNumber < currentStats.weeksLived) {
    label = 'A week from your past';
  } else if (weekNumber === currentStats.weeksLived) {
    label = 'Your current week';
  } else {
    label = 'A week in your potential future';
  }

  hoverInfoEl.textContent = `Week ${weekNumber + 1}: ${label}`;
}

function renderStats(stats) {
  statsHighlightsEl.innerHTML = `
    <p>You've lived <span class="highlight">${formatNumber(stats.weeksLived)}</span> weeks, which is <span class="highlight">${stats.percentageLived}%</span> of a full life.</p>
    <p>That's <span class="highlight">${formatNumber(stats.daysLived)}</span> days of experience and approximately <span class="highlight">${formatNumber(stats.seasons)}</span> seasons observed.</p>
    <p>Your heart has beaten approximately <span class="highlight">${formatNumber(stats.heartbeats)}</span> times.</p>
    <p>You've taken around <span class="highlight">${formatNumber(stats.breaths)}</span> breaths and slept about <span class="highlight">${formatNumber(stats.hoursSlept)}</span> hours.</p>
  `;

  statsSocietalEl.innerHTML = `
    <p>During your lifetime, humanity's population has grown from ${stats.birthYear ? `<span class="highlight">${formatNumber(getPopulationAtYear(stats.birthYear))}</span>` : ''} to over <span class="highlight">8 billion</span> people.</p>
    <p>The average person will meet around <span class="highlight">80,000</span> people in their lifetime. You've likely already met approximately <span class="highlight">${formatNumber(Math.round(80000 * (stats.percentageLived / 100)))}</span> individuals.</p>
    <p>Since your birth, humanity has collectively experienced approximately <span class="highlight">${formatNumber(Math.round(stats.daysLived * AVG_BIRTHS_PER_DAY))}</span> births and <span class="highlight">${formatNumber(Math.round(stats.daysLived * AVG_DEATHS_PER_DAY))}</span> deaths.</p>
  `;

  statsCosmicEl.innerHTML = `
    <p>Since your birth, Earth has traveled approximately <span class="highlight">${formatNumber(Math.round(stats.daysLived * 1.6 * 1000000))}</span> kilometers through space around the Sun.</p>
    <p>The observable universe is about <span class="highlight">93 billion</span> light-years across, meaning light takes <span class="highlight">93 billion</span> years to cross it. Your entire lifespan is just <span class="highlight">${(80 / 13800000000 * 100).toFixed(10)}%</span> of the universe's age.</p>
    <p>During your lifetime, our solar system has moved about <span class="highlight">${formatNumber(Math.round(stats.daysLived * 24 * 828000))}</span> kilometers through the Milky Way galaxy.</p>
  `;

  statsNaturalEl.innerHTML = `
    <p>You've experienced approximately <span class="highlight">${formatNumber(Math.round(stats.daysLived / 29.53))}</span> lunar cycles and <span class="highlight">${formatNumber(Math.floor(stats.daysLived / 365.25))}</span> trips around the Sun.</p>
    <p>A giant sequoia tree can live over 3,000 years. Your current age is <span class="highlight">${((stats.daysLived / 365.25) / 3000 * 100).toFixed(2)}%</span> of its potential lifespan.</p>
    <p>During your lifetime, your body has replaced most of its cells several times. You are not made of the same atoms you were born with.</p>
  `;
}

// ----- Event handlers -----
birthdateInput.addEventListener('input', () => {
  visualizeBtn.disabled = !birthdateInput.value;
});

visualizeBtn.addEventListener('click', () => {
  if (!birthdateInput.value) return;

  currentStats = calculateStats(birthdateInput.value);
  renderWeekGrid(currentStats);
  renderStats(currentStats);

  stepInput.classList.add('hidden');
  stepResults.classList.remove('hidden');
});

resetBtn.addEventListener('click', () => {
  birthdateInput.value = '';
  visualizeBtn.disabled = true;
  currentStats = null;

  stepResults.classList.add('hidden');
  stepInput.classList.remove('hidden');
});