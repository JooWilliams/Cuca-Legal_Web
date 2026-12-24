/* =====================================================
   CUCA LEGAL JÚNIOR — Cartas Interativas
   app.js — Game Logic
   ===================================================== */

'use strict';

// ── Theme metadata ──────────────────────────────────
const THEMES = [
  { key: 'A', name: 'Atualidades'  },
  { key: 'C', name: 'Ciências'     },
  { key: 'E', name: 'Esportes'     },
  { key: 'H', name: 'História'     },
  { key: 'G', name: 'Geografia'    },
  { key: 'P', name: 'Português'    },
  { key: 'T', name: 'Tema Livre'   },
];

// ── Level metadata ──────────────────────────────────
const LEVELS = {
  novato:   { label: 'NOVATO',   data: () => typeof NOVATO   !== 'undefined' ? NOVATO   : null },
  sabichao: { label: 'SABICHÃO', data: () => typeof SABICHAO !== 'undefined' ? SABICHAO : null },
  fera:     { label: 'FERA',     data: () => typeof FERA     !== 'undefined' ? FERA     : null },
  aleatorio: null, // sentinel — resolved at draw time
};

const RANDOM_LEVELS = ['novato', 'sabichao', 'fera'];

// ── State ───────────────────────────────────────────
const state = {
  currentLevel: null,
  cardShowing: false,
  usedIndices: { novato: {}, sabichao: {}, fera: {} },
  counts: { novato: 0, sabichao: 0, fera: 0, aleatorio: 0 },
};

// ── DOM refs ────────────────────────────────────────
const overlay            = document.getElementById('card-overlay');
const card3d             = document.getElementById('card-3d');
const cardHeader         = document.getElementById('card-header');
const cardHeaderBack     = document.getElementById('card-header-back');
const cardLevelLabel     = document.getElementById('card-level-label');
const cardLevelLabelBack = document.getElementById('card-level-label-back');
const cardBodyQ          = document.getElementById('card-body-questions');
const cardBodyA          = document.getElementById('card-body-answers');
const cardFaceFront      = document.getElementById('card-front');
const cardFaceBack       = document.getElementById('card-back');
const btnReveal          = document.getElementById('btn-reveal');    // canto inferior direito
const btnQuestions       = document.getElementById('btn-questions'); // canto inferior esquerdo
const btnNext            = document.getElementById('btn-next');      // acima da carta
const btnClose           = document.getElementById('btn-close');     // acima da carta (X)

// ── Utility ─────────────────────────────────────────
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Pick a random, non-repeated question index for a given level + theme.
 * When all questions are used for a theme, reset its pool.
 */
function pickIndex(level, themeKey, total) {
  if (!state.usedIndices[level][themeKey]) {
    state.usedIndices[level][themeKey] = new Set();
  }
  const used = state.usedIndices[level][themeKey];

  // Reset if all used
  if (used.size >= total) used.clear();

  let idx;
  do { idx = randomInt(0, total - 1); } while (used.has(idx));
  used.add(idx);
  return idx;
}

// ── Draw card ────────────────────────────────────────
function drawCard(level) {
  // Para o modo aleatório, sorteia um nível real a cada carta
  const resolvedLevel = level === 'aleatorio'
    ? RANDOM_LEVELS[randomInt(0, RANDOM_LEVELS.length - 1)]
    : level;

  const levelMeta = LEVELS[resolvedLevel];
  const data = levelMeta.data();

  if (!data) {
    console.error(`Data for level "${level}" not loaded.`);
    return;
  }

  // Pick one question per theme
  const picked = THEMES.map(theme => {
    const pool = data[theme.key];
    if (!pool || pool.length === 0) return { theme, q: null, a: null };
    const idx = pickIndex(resolvedLevel, theme.key, pool.length);
    return { theme, q: pool[idx].p, a: pool[idx].r };
  });

  // Populate front (questions)
  cardBodyQ.innerHTML = picked.map(item => `
    <div class="q-row theme-${item.theme.key}">
      <span class="q-badge theme-${item.theme.key}">${item.theme.key}</span>
      <div>
        <span class="q-theme-label">${item.theme.name}</span>
        <span class="q-text">${item.q ?? '—'}</span>
      </div>
    </div>
  `).join('');

  // Populate back (answers)
  cardBodyA.innerHTML = picked.map(item => `
    <div class="a-row theme-${item.theme.key}">
      <span class="q-badge theme-${item.theme.key}">${item.theme.key}</span>
      <div>
        <span class="q-theme-label">${item.theme.name}</span>
        <span class="a-answer">${item.a ?? '—'}</span>
      </div>
    </div>
  `).join('');

  // Set header colors
  cardHeader.setAttribute('data-level', resolvedLevel);
  cardHeaderBack.setAttribute('data-level', resolvedLevel);
  cardLevelLabel.textContent = levelMeta.label;
  cardLevelLabelBack.textContent = levelMeta.label;

  // Reset to front
  card3d.className = 'card-face-front-visible';
  cardFaceFront.style.pointerEvents = '';
  cardFaceBack.style.pointerEvents  = 'none';
  cardBodyQ.scrollTop = 0;
  cardBodyA.scrollTop = 0;

  // Update counter (aleatorio conta no próprio monte)
  state.counts[level]++;
  document.getElementById(`count-${level}`).textContent = state.counts[level];

  state.currentLevel = level;

  requestAnimationFrame(fitCardText);
}

// ── Ajuste automático do texto ──────────────────────
// Reduz a fonte das perguntas/respostas só quando a lista não cabe no card.
// Precisa rodar com o overlay já visível (por isso o requestAnimationFrame).
function fitCardText() {
  [cardBodyQ, cardBodyA].forEach(body => {
    body.style.removeProperty('--q-size');
    const item = body.querySelector('.q-text, .a-answer');
    if (!item) return;
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
    let size = parseFloat(getComputedStyle(item).fontSize) / root;
    while (body.scrollHeight > body.clientHeight + 1 && size > 0.66) {
      size = Math.round((size - 0.02) * 100) / 100;
      body.style.setProperty('--q-size', size + 'rem');
    }
  });
}

// ── Show / hide overlay ──────────────────────────────
function openOverlay(level) {
  drawCard(level);
  overlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  // Re-trigger card rise animation
  const scene = document.getElementById('card-scene');
  scene.style.animation = 'none';
  scene.offsetHeight; // reflow
  scene.style.animation = '';
}

function closeOverlay() {
  overlay.classList.add('hidden');
  document.body.style.overflow = '';
  state.currentLevel = null;
}

// ── Flip helpers ─────────────────────────────────────
function showBack() {
  card3d.className = 'card-face-back-visible';
  cardBodyA.scrollTop = 0;
  cardFaceFront.style.pointerEvents = 'none';
  cardFaceBack.style.pointerEvents  = '';
}
function showFront() {
  card3d.className = 'card-face-front-visible';
  cardBodyQ.scrollTop = 0;
  cardFaceFront.style.pointerEvents = '';
  cardFaceBack.style.pointerEvents  = 'none';
}

// ── Event listeners ──────────────────────────────────

// Pile clicks
document.querySelectorAll('.pile').forEach(pile => {
  pile.addEventListener('click', () => {
    openOverlay(pile.dataset.level);
  });
  pile.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openOverlay(pile.dataset.level);
    }
  });
});

// Flip to answers
btnReveal.addEventListener('click', showBack);

// Flip to questions
btnQuestions.addEventListener('click', showFront);

// Next card (same level)
btnNext.addEventListener('click', () => {
  if (state.currentLevel) drawCard(state.currentLevel);
});

// Close
btnClose.addEventListener('click', closeOverlay);

// Click outside card
overlay.addEventListener('click', e => {
  if (e.target === overlay) closeOverlay();
});

// Keyboard
document.addEventListener('keydown', e => {
  if (overlay.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeOverlay();
  if (e.key === 'ArrowRight' || e.key === 'n') {
    if (state.currentLevel) drawCard(state.currentLevel);
  }
  if (e.key === 'f' || e.key === 'F') {
    const isBack = card3d.classList.contains('card-face-back-visible');
    isBack ? showFront() : showBack();
  }
});

window.addEventListener('resize', () => requestAnimationFrame(fitCardText));

// ── Init check ───────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const missing = [];
  if (typeof NOVATO   === 'undefined') missing.push('novato.js');
  if (typeof SABICHAO === 'undefined') missing.push('sabichao.js');
  if (typeof FERA     === 'undefined') missing.push('fera.js');

  if (missing.length) {
    console.warn('Arquivos de dados não carregados:', missing.join(', '));
  }
});