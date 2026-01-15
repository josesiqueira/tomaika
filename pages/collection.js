// collection.js - Collection page logic

import { Storage } from '../js/storage.js';
import { formatDateDisplay } from '../js/utils.js';

// DOM Elements
const elements = {
  filterBtns: document.querySelectorAll('.filter-btn'),
  quotesCount: document.getElementById('quotesCount'),
  vocabCount: document.getElementById('vocabCount'),
  chestsOpened: document.getElementById('chestsOpened'),
  quotesSection: document.getElementById('quotesSection'),
  vocabularySection: document.getElementById('vocabularySection'),
  quotesTotal: document.getElementById('quotesTotal'),
  vocabTotal: document.getElementById('vocabTotal'),
  tierICount: document.getElementById('tierICount'),
  tierIContent: document.getElementById('tierIContent'),
  tierIICount: document.getElementById('tierIICount'),
  tierIIContent: document.getElementById('tierIIContent'),
  tierIIICount: document.getElementById('tierIIICount'),
  tierIIIContent: document.getElementById('tierIIIContent'),
  tierIVCount: document.getElementById('tierIVCount'),
  tierIVContent: document.getElementById('tierIVContent'),
  vocabularyGrid: document.getElementById('vocabularyGrid'),
  quotesEmpty: document.getElementById('quotesEmpty'),
  vocabEmpty: document.getElementById('vocabEmpty')
};

// Current filter
let currentFilter = 'all';

// Initialize
async function init() {
  await loadData();
  setupEventListeners();
}

// Load all data
async function loadData() {
  const [quotes, vocabulary, game] = await Promise.all([
    Storage.getCollectedQuotes(),
    Storage.getCollectedVocabulary(),
    Storage.getGame()
  ]);

  updateStats(quotes, vocabulary, game);
  renderQuotes(quotes);
  renderVocabulary(vocabulary);
}

// Update stats badges
function updateStats(quotes, vocabulary, game) {
  elements.quotesCount.textContent = quotes.length;
  elements.vocabCount.textContent = vocabulary.length;
  elements.chestsOpened.textContent = game.chestsOpened;
  elements.quotesTotal.textContent = quotes.length;
  elements.vocabTotal.textContent = vocabulary.length;
}

// Render quotes grouped by tier
function renderQuotes(quotes) {
  // Group by tier
  const tiers = {
    1: [],
    2: [],
    3: [],
    4: []
  };

  for (const quote of quotes) {
    tiers[quote.tier].push(quote);
  }

  // Update counts
  elements.tierICount.textContent = `(${tiers[1].length})`;
  elements.tierIICount.textContent = `(${tiers[2].length})`;
  elements.tierIIICount.textContent = `(${tiers[3].length})`;
  elements.tierIVCount.textContent = `(${tiers[4].length})`;

  // Render each tier
  renderTierQuotes(elements.tierIContent, tiers[1]);
  renderTierQuotes(elements.tierIIContent, tiers[2]);
  renderTierQuotes(elements.tierIIIContent, tiers[3]);
  renderTierQuotes(elements.tierIVContent, tiers[4]);

  // Show/hide empty state
  if (quotes.length === 0) {
    elements.quotesEmpty.classList.remove('hidden');
  } else {
    elements.quotesEmpty.classList.add('hidden');
  }

  // Hide empty tiers
  document.getElementById('tierI').classList.toggle('hidden', tiers[1].length === 0);
  document.getElementById('tierII').classList.toggle('hidden', tiers[2].length === 0);
  document.getElementById('tierIII').classList.toggle('hidden', tiers[3].length === 0);
  document.getElementById('tierIV').classList.toggle('hidden', tiers[4].length === 0);
}

// Render quotes for a specific tier
function renderTierQuotes(container, quotes) {
  container.innerHTML = '';

  // Sort by collection date (newest first)
  const sorted = [...quotes].sort((a, b) =>
    new Date(b.collectedAt) - new Date(a.collectedAt)
  );

  for (const quote of sorted) {
    const card = document.createElement('div');
    card.className = 'quote-card';
    card.innerHTML = `
      <blockquote class="quote-text">"${quote.text}"</blockquote>
      <div class="quote-footer">
        <cite class="quote-author">— ${quote.author}</cite>
        <span class="quote-date">Collected: ${formatDateDisplay(quote.collectedAt.split('T')[0])}</span>
      </div>
    `;
    container.appendChild(card);
  }
}

// Render vocabulary
function renderVocabulary(vocabulary) {
  elements.vocabularyGrid.innerHTML = '';

  if (vocabulary.length === 0) {
    elements.vocabEmpty.classList.remove('hidden');
    return;
  }

  elements.vocabEmpty.classList.add('hidden');

  // Sort by collection date (newest first)
  const sorted = [...vocabulary].sort((a, b) =>
    new Date(b.collectedAt) - new Date(a.collectedAt)
  );

  for (const vocab of sorted) {
    const card = document.createElement('div');
    card.className = 'vocab-card';

    const tierClass = `tier-${vocab.tier}`;

    card.innerHTML = `
      <div class="vocab-header ${tierClass}">
        <h3 class="vocab-word">${vocab.word.toUpperCase()}</h3>
        <span class="vocab-pronunciation">${vocab.pronunciation || ''}</span>
        <span class="vocab-pos">${vocab.partOfSpeech}</span>
      </div>
      <div class="vocab-body">
        <p class="vocab-definition">${vocab.definition}</p>
        <div class="vocab-examples">
          ${vocab.examples.map(ex => `<p class="vocab-example">"${ex}"</p>`).join('')}
        </div>
      </div>
      <div class="vocab-footer">
        <span class="vocab-date">Collected: ${formatDateDisplay(vocab.collectedAt.split('T')[0])}</span>
      </div>
    `;

    elements.vocabularyGrid.appendChild(card);
  }
}

// Setup event listeners
function setupEventListeners() {
  elements.filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      elements.filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Apply filter
      currentFilter = btn.dataset.filter;
      applyFilter();
    });
  });
}

// Apply filter
function applyFilter() {
  switch (currentFilter) {
    case 'quotes':
      elements.quotesSection.classList.remove('hidden');
      elements.vocabularySection.classList.add('hidden');
      break;
    case 'vocabulary':
      elements.quotesSection.classList.add('hidden');
      elements.vocabularySection.classList.remove('hidden');
      break;
    default: // 'all'
      elements.quotesSection.classList.remove('hidden');
      elements.vocabularySection.classList.remove('hidden');
  }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', init);
