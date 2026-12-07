// Hidden page that captures a tab's audio and plays it back louder.
// tab audio -> gain (the boost) -> compressor (stops harsh clipping) -> speakers

const boosted = new Map(); // tabId -> { ctx, gain, stream }

async function start(tabId, streamId, gainValue) {
  if (boosted.has(tabId)) return true;
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: streamId } },
  });
  const ctx = new AudioContext();
  const gain = ctx.createGain();
  gain.gain.value = gainValue;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -6;
  limiter.knee.value = 6;
  limiter.ratio.value = 20;
  ctx.createMediaStreamSource(stream).connect(gain).connect(limiter).connect(ctx.destination);
  // Capture ends when the tab is closed.
  stream.getAudioTracks()[0].addEventListener('ended', () => stop(tabId));
  boosted.set(tabId, { ctx, gain, stream });
  return true;
}

function stop(tabId) {
  const entry = boosted.get(tabId);
  if (!entry) return true;
  entry.stream.getTracks().forEach(t => t.stop());
  entry.ctx.close();
  boosted.delete(tabId);
  return true;
}

async function handle(msg) {
  const entry = boosted.get(msg.tabId);
  switch (msg.type) {
    case 'get': return entry ? entry.gain.gain.value : null;
    case 'set': if (entry) entry.gain.gain.value = msg.gain; return true;
    case 'start': return start(msg.tabId, msg.streamId, msg.gain);
    case 'stop': return stop(msg.tabId);
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.target !== 'offscreen') return;
  handle(msg).then(sendResponse, err => { console.error(err); sendResponse(null); });
  return true; // reply asynchronously
});
