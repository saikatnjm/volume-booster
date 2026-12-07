// The popup only shows the slider. The actual audio work happens in
// offscreen.js, which keeps running after the popup closes.

const slider = document.getElementById('slider');
const valueLabel = document.getElementById('value');
const resetButton = document.getElementById('reset');

let tab;
let starting = null; // promise while the tab capture is being set up

function toOffscreen(msg) {
  return chrome.runtime.sendMessage({ target: 'offscreen', ...msg });
}

async function ensureOffscreen() {
  const existing = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
  if (existing.length) return;
  await chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['USER_MEDIA'],
    justification: 'Play the tab audio through a gain node to boost volume',
  });
}

function show(percent) {
  slider.value = percent;
  valueLabel.textContent = percent + '%';
  chrome.action.setBadgeText({ tabId: tab.id, text: percent === 100 ? '' : String(percent) });
  chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: percent > 100 ? '#d32f2f' : '#4caf50' });
}

async function setVolume(percent) {
  show(percent);
  const gain = percent / 100;
  const active = await toOffscreen({ type: 'get', tabId: tab.id });
  if (active !== null) {
    await toOffscreen({ type: 'set', tabId: tab.id, gain });
    return;
  }
  if (!starting) {
    starting = (async () => {
      const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tab.id });
      await toOffscreen({ type: 'start', tabId: tab.id, streamId, gain });
    })().finally(() => { starting = null; });
  }
  await starting;
  // Apply the latest slider value in case it moved while capture was starting.
  await toOffscreen({ type: 'set', tabId: tab.id, gain: slider.value / 100 });
}

async function init() {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  await ensureOffscreen();
  const gain = await toOffscreen({ type: 'get', tabId: tab.id });
  show(gain === null ? 100 : Math.round(gain * 100));
}

slider.addEventListener('input', () => setVolume(Number(slider.value)).catch(err => {
  valueLabel.textContent = 'Error';
  console.error(err);
}));

resetButton.addEventListener('click', async () => {
  await toOffscreen({ type: 'stop', tabId: tab.id });
  show(100);
});

init();
