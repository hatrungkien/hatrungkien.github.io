// Hand gestures: open palm = explode, two-hand heart = love, fist = tree.
// Video is analysed on this device only (MediaPipe Hand Landmarker); nothing is sent anywhere.
{
const btn = document.getElementById('hand'), note = document.getElementById('msg'), box = document.getElementById('cam');
const video = document.getElementById('video'), seen = document.getElementById('seen');
const WASM = 'vendor/vision_wasm_internal.wasm', MODEL = 'vendor/hand_landmarker.task', BYTES = 17243091;
let detector = null, stream = null, candidate = '', streak = 0;

// Reads files fully while reporting real progress.
let got = 0;
async function load(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' ' + r.status);
  const parts = [], rd = r.body.getReader();
  for (let c; !(c = await rd.read()).done;) {
    parts.push(c.value); got += c.value.length;
    note.textContent = `Loading hand tracking… ${Math.min(99, Math.round(got / BYTES * 100))}%`;
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
async function makeDetector() {
  got = 0;
  const { HandLandmarker } = await import(new URL('vendor/vision_bundle.js', document.baseURI).href);
  const [model] = await Promise.all([load(MODEL), load(WASM)]);
  const files = { wasmLoaderPath: new URL('vendor/vision_wasm_internal.js', document.baseURI).href, wasmBinaryPath: new URL(WASM, document.baseURI).href };
  const make = delegate => HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: model.slice(), delegate }, runningMode: 'VIDEO', numHands: 2 });
  try { return await make('GPU'); } catch { return make('CPU'); }
}

function classify(hands, aspect) {
  const d = (a, b) => Math.hypot((a.x - b.x) * aspect, a.y - b.y);
  if (hands.length === 2) {
    const [a, b] = hands, palm = (d(a[0], a[9]) + d(b[0], b[9])) / 2;
    // fingertips touch at the top, thumbs touch below them
    if (d(a[8], b[8]) < palm * .6 && d(a[4], b[4]) < palm * .6 && (a[4].y + b[4].y) > (a[8].y + b[8].y)) return 'heart';
  }
  const h = hands[0];
  const up = [8, 12, 16, 20].filter(t => d(h[t], h[0]) > d(h[t - 2], h[0]) * 1.12).length;
  return up === 4 ? 'boom' : up === 0 ? 'tree' : '';
}
const NAMES = { boom: 'Open: Explode', heart: 'Heart: Love', tree: 'Fist: Tree', '': 'Hand found' };
let lastT = -1;
function look() {
  if (!stream) return;
  if (video.readyState >= 2 && video.currentTime !== lastT) {
    lastT = video.currentTime;
    const { landmarks } = detector.detectForVideo(video, performance.now());
    if (landmarks.length) {
      const g = classify(landmarks, video.videoWidth / video.videoHeight);
      streak = g === candidate ? streak + 1 : 1; candidate = g;
      seen.textContent = NAMES[g];
      if (g && streak >= 5) tree.setMode(g);      // ignore flickers between poses
      const x = (.5 - landmarks[0][9].x) * 2;     // mirrored, like the preview
      tree.turn(Math.abs(x) < .15 ? 0 : x);
    } else { seen.textContent = 'Show your hand'; streak = 0; tree.turn(null); }
  }
  requestAnimationFrame(look);
}
function stop() {
  stream?.getTracks().forEach(t => t.stop());
  stream = null; video.srcObject = null; box.hidden = true;
  btn.textContent = 'Use hand gestures'; window.tree?.turn(null);
}
btn.addEventListener('click', async () => {
  if (stream) return stop();
  btn.disabled = true; note.textContent = 'Allow the camera to steer the tree with your hands.';
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'NotAllowedError');
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } });
    video.srcObject = stream; await video.play(); box.hidden = false;
    detector ||= await makeDetector();
    note.textContent = ''; btn.textContent = 'Turn camera off';
    look();
  } catch (e) {
    stop(); console.warn(e);
    note.textContent = e.name === 'NotFoundError' ? 'No camera found. The buttons and dragging still work.'
      : e.name === 'NotAllowedError' ? 'The camera is not available here. The buttons and dragging still work.'
      : 'Hand tracking could not start. The buttons and dragging still work.';
  }
  btn.disabled = false;
});
if (!window.tree) btn.hidden = true;
}
