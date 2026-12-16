import { initUpiWorld } from './assets/scenes/upi-world.js';
import { clamp, easeOutCubic, subRange } from './assets/scenes/upi-materials.js';

const canvas = document.getElementById('world');
const world = initUpiWorld(canvas);

// Exact measured subtitle cues synchronized with AUDIO/narration-timing.json
const SUB_CUES = [
  [0.18, 3.12, 'మీరు <span class="em">QR కోడ్</span> స్కాన్ చేసి <span class="em">Pay</span> నొక్కగానే…'],
  [3.16, 5.85, 'మీ డబ్బు వెనుక ఏం జరుగుతుంది?'],
  [6.18, 8.25, 'ఈ ఒక్క క్లిక్‌తో, ఫోన్ లోపల'],
  [8.29, 10.25, 'అసలు ప్రయాణం మొదలవుతుంది.'],
  [11.18, 14.08, 'ఈ <span class="em">QR</span> లో అకౌంట్ నంబర్ ఉండదు.'],
  [14.12, 16.85, 'కేవలం షాపు యజమాని <span class="em">UPI ID</span> మాత్రమే ఉంటుంది.'],
  [17.18, 20.62, 'మీరు <span class="em">₹100</span> ఎంటర్ చేసి సీక్రెట్ <span class="em">UPI PIN</span> నొక్కగానే,'],
  [20.66, 23.85, 'రెండు దశల భద్రతా తనిఖీ మొదలవుతుంది.'],
  [24.18, 27.08, 'ఈ ఎన్‌క్రిప్ట్ అయిన అభ్యర్థన,'],
  [27.12, 29.85, 'మీ <span class="em">PSP బ్యాంక్</span> ద్వారా <span class="em">UPI నెట్‌వర్క్‌లోకి</span> వెళ్తుంది.'],
  [30.18, 33.62, 'ఇక్కడే <span class="em">NPCI సెంట్రల్ స్విచ్</span> పనిచేస్తుంది.'],
  [33.66, 36.85, 'ఇది దేశవ్యాప్తంగా బ్యాంకులను కలిపే <span class="em">డిజిటల్ హైవే</span>.'],
  [37.18, 40.08, '<span class="em">NPCI</span> పంపిన అభ్యర్థనను మీ బ్యాంక్ మాత్రమే అందుకుని,'],
  [40.12, 42.85, 'మీ <span class="em">UPI PIN</span> ను సరిచూస్తుంది.'],
  [43.18, 46.08, 'బ్యాలెన్స్ తనిఖీ పూర్తవగానే,'],
  [46.12, 48.85, 'మీ బ్యాంక్ ఖాతా నుండి <span class="em">₹100 డెబిట్</span> అవుతుంది.'],
  [49.18, 52.08, 'వెంటనే ఆ నిర్ధారణ మళ్లీ <span class="em">NPCI స్విచ్</span> ద్వారా'],
  [52.12, 54.85, 'షాపు యజమాని బ్యాంక్ వైపు చేరుతుంది.'],
  [55.18, 58.08, 'షాపు యజమాని బ్యాంక్ ఆ సమాచారాన్ని అందుకుని,'],
  [58.12, 60.85, 'వారి ఖాతాలో <span class="em">₹100 జమ</span> చేస్తుంది.'],
  [61.18, 64.08, 'క్షణాల్లోనే మీ ఫోన్‌లో <span class="em">పేమెంట్ సక్సెస్</span> వస్తుంది…'],
  [64.12, 66.85, 'షాపులో కూడా కన్ఫర్మేషన్ వినిపిస్తుంది.'],
  [67.18, 71.12, 'కన్ఫర్మేషన్ వెంటనే వచ్చినా,'],
  [71.16, 74.85, 'బ్యాంకుల మధ్య అసలు సెటిల్‌మెంట్ <span class="em">RBI</span> వద్ద జరుగుతుంది.'],
  [75.18, 79.12, '<span class="em">UPI PIN</span> కేవలం డబ్బు పంపడానికే.'],
  [79.16, 82.85, 'డబ్బు రావడానికి PIN అవసరం లేదు — ఎవరికీ చెప్పకండి.'],
  [83.18, 86.25, 'ఒక చిన్న <span class="em">₹100</span> స్కాన్ వెనుక…'],
  [86.29, 89.28, 'ఇంత అద్భుతమైన వ్యవస్థ పనిచేస్తోంది.'],
];

const HUD_WINDOWS = [
  { id: 'hud-01', start: 0.3, end: 5.7 },
  { id: 'hud-03', start: 11.3, end: 16.7 },
  { id: 'hud-04', start: 17.3, end: 23.7 },
  { id: 'hud-05', start: 24.3, end: 29.7 },
  { id: 'hud-06', start: 30.3, end: 36.7 },
  { id: 'hud-07', start: 37.3, end: 42.7 },
  { id: 'hud-08', start: 43.3, end: 48.7 },
  { id: 'hud-09', start: 49.3, end: 54.7 },
  { id: 'hud-10', start: 55.3, end: 60.7 },
  { id: 'hud-11', start: 61.3, end: 66.7 },
  { id: 'hud-12', start: 67.3, end: 74.7 },
  { id: 'hud-13', start: 75.3, end: 82.7 },
];

const hudEls = HUD_WINDOWS.map((w) => ({
  ...w,
  el: document.getElementById(w.id),
}));

const subEl = document.getElementById('sub');
const subTextEl = document.getElementById('sub-text');
const endcardEl = document.getElementById('endcard-inner');
const endLineEl = document.getElementById('endcard-line');
const debitCounterEl = document.getElementById('debit-val');
const creditCounterEl = document.getElementById('credit-val');

let lastSubIndex = -2;

function windowEnvelope(t, start, end, fade = 0.35) {
  if (t < start || t > end) return 0;
  const inP = clamp((t - start) / fade);
  const outP = clamp((end - t) / fade);
  return Math.min(easeOutCubic(inP), easeOutCubic(outP));
}

function renderAt(t) {
  // 1. Render 3D Three.js World
  world.renderAt(t);

  // 2. Render HUD Scene Cards
  for (const item of hudEls) {
    const op = windowEnvelope(t, item.start, item.end, 0.38);
    item.el.style.opacity = op.toFixed(3);
    const yShift = (1 - op) * 18;
    item.el.style.transform = `translate3d(0, ${yShift.toFixed(2)}px, 0)`;
  }

  // Dynamic debit / credit counters
  if (debitCounterEl && t >= 43 && t <= 49) {
    const p = easeOutCubic(subRange(t, 44.2, 47.2));
    debitCounterEl.textContent = `- ₹${Math.round(p * 100)}`;
  }
  if (creditCounterEl && t >= 55 && t <= 61) {
    const p = easeOutCubic(subRange(t, 56.2, 59.2));
    creditCounterEl.textContent = `+ ₹${Math.round(p * 100)}`;
  }

  // 3. Synchronized Telugu Subtitles
  let activeIdx = -1;
  for (let i = 0; i < SUB_CUES.length; i++) {
    if (t >= SUB_CUES[i][0] && t <= SUB_CUES[i][1]) {
      activeIdx = i;
      break;
    }
  }
  if (activeIdx !== lastSubIndex) {
    lastSubIndex = activeIdx;
    if (activeIdx >= 0) {
      subTextEl.innerHTML = SUB_CUES[activeIdx][2];
    } else {
      subTextEl.innerHTML = '';
    }
  }
  if (activeIdx >= 0) {
    const [st, en] = SUB_CUES[activeIdx];
    const sop = windowEnvelope(t, st, en, 0.16);
    subEl.style.opacity = sop.toFixed(3);
    subEl.style.transform = `translate3d(0, ${((1 - sop) * 8).toFixed(2)}px, 0)`;
  } else {
    subEl.style.opacity = '0';
  }

  // 4. End-Card Logo Reveal (85.6s -> 90.0s)
  if (t >= 85.4) {
    const ep = easeOutCubic(subRange(t, 85.4, 87.2));
    const lineP = easeOutCubic(subRange(t, 86.2, 87.6));
    endcardEl.style.opacity = ep.toFixed(3);
    endcardEl.style.transform = `scale(${(0.95 + ep * 0.05).toFixed(4)})`;
    endLineEl.style.transform = `scaleX(${lineP.toFixed(3)})`;
  } else {
    endcardEl.style.opacity = '0';
  }
}

window.__timelines = window.__timelines || {};
const tl = window.gsap.timeline({ paused: true });
tl.to({}, { duration: 90 }, 0);
window.__timelines.main = tl;

window.addEventListener('hf-seek', (e) => {
  renderAt(e.detail.time);
});

renderAt(0);
