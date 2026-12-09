'use strict';

const lab = document.querySelector('#knot-explorer');
const canvas = lab.querySelector('canvas');
const ctx = canvas.getContext('2d');
const description = lab.querySelector('.lab-prompt');
const answer = lab.querySelector('.lab-feedback');
const reveal = lab.querySelector('.lab-reveal');
const spin = lab.querySelector('.lab-spin');
const modeButtons = [...lab.querySelectorAll('[data-curve]')];
const fullTurn = 2 * Math.PI;
const count = 360;
const initialAngle = { yaw: -.53, pitch: .44 };
let yaw = initialAngle.yaw;
let pitch = initialAngle.pitch;
let mode = 'trefoil';
let running = false;
let frame = 0;
let previousTime = 0;
let highlighted = false;
let pointer = null;

function trefoil(t) {
  return [
    (2 + Math.cos(3 * t)) * Math.cos(2 * t) / 3,
    (2 + Math.cos(3 * t)) * Math.sin(2 * t) / 3,
    Math.sin(3 * t) / 2
  ];
}

function polynomial(t) {
  return [
    (t ** 3 - 3 * t) / 5,
    (t ** 4 - 4 * t ** 2) / 10,
    (t ** 5 - 10 * t ** 3) / 38
  ];
}

const curves = {
  trefoil: Array.from({ length: count + 1 }, (_, i) => trefoil(i * fullTurn / count)),
  polynomial: Array.from({ length: count + 1 }, (_, i) => polynomial(-2.35 + i * 4.7 / count))
};

function project([x, y, z]) {
  const horizontal = x * Math.cos(yaw) + z * Math.sin(yaw);
  const depth = -x * Math.sin(yaw) + z * Math.cos(yaw);
  const vertical = y * Math.cos(pitch) - depth * Math.sin(pitch);
  const rotatedDepth = y * Math.sin(pitch) + depth * Math.cos(pitch);
  const scale = 168 / (1 - .13 * rotatedDepth);
  return { x: canvas.width / 2 + scale * horizontal, y: canvas.height / 2 - scale * vertical, z: rotatedDepth };
}

function draw() {
  const backdrop = ctx.createRadialGradient(400, 200, 28, 400, 215, 450);
  backdrop.addColorStop(0, '#295248');
  backdrop.addColorStop(1, '#102a24');
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#8fb6a64a';
  for (let x = 28; x < canvas.width; x += 28) {
    for (let y = 28; y < canvas.height; y += 28) ctx.fillRect(x, y, 2, 2);
  }

  const points = curves[mode].map(project);
  const segments = points.slice(1).map((end, i) => {
    const start = points[i];
    return { start, end, depth: (start.z + end.z) / 2 };
  }).sort((a, b) => a.depth - b.depth);
  ctx.lineCap = 'round';
  for (const { start, end, depth } of segments) {
    const width = Math.max(11, 20 + depth * 6);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.lineWidth = width + 4;
    ctx.strokeStyle = '#123024';
    ctx.stroke();
    ctx.lineWidth = width;
    ctx.strokeStyle = 'hsl(42 88% ' + (63 + depth * 14) + '%)';
    ctx.stroke();
  }

  if (highlighted) {
    for (const [point, color] of [
      [polynomial(-Math.sqrt(3)), '#70e1ee'],
      [polynomial(Math.sqrt(3)), '#f5a7ba']
    ]) {
      const dot = project(point);
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, 9, 0, fullTurn);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#122e25';
      ctx.stroke();
    }
  }
}

function animate(time) {
  if (!running) return;
  if (previousTime) yaw += Math.min(50, time - previousTime) * .00065;
  previousTime = time;
  draw();
  frame = requestAnimationFrame(animate);
}

function setSpin(active) {
  if (active === running) return;
  running = active;
  spin.setAttribute('aria-pressed', String(active));
  spin.textContent = active ? 'Pause rotation' : 'Play rotation';
  previousTime = 0;
  if (active) frame = requestAnimationFrame(animate);
  else cancelAnimationFrame(frame);
}

function setMode(next) {
  mode = next;
  setSpin(false);
  highlighted = false;
  answer.textContent = '';
  reveal.hidden = mode !== 'polynomial';
  for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.curve === mode));
  if (mode === 'polynomial') {
    yaw = 0;
    pitch = 0;
    description.textContent = 'This is a finite window of a polynomial curve. In the front view, two strands look as if they meet. Predict what happens when you turn it.';
    canvas.setAttribute('aria-label', 'Rotatable polynomial curve. Use the controls to inspect the apparent crossing.');
  } else {
    yaw = initialAngle.yaw;
    pitch = initialAngle.pitch;
    description.textContent = 'Rotate a closed trefoil and watch the crossings change with your viewpoint.';
    canvas.setAttribute('aria-label', 'Rotatable model of a closed trefoil knot.');
  }
  draw();
}

function turn(horizontal, vertical) {
  setSpin(false);
  yaw += horizontal;
  pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch + vertical));
  draw();
}

for (const button of modeButtons) button.addEventListener('click', () => setMode(button.dataset.curve));
for (const button of lab.querySelectorAll('[data-yaw]')) {
  button.addEventListener('click', () => turn(Number(button.dataset.yaw), Number(button.dataset.pitch)));
}
lab.querySelector('.lab-front').addEventListener('click', () => {
  setSpin(false);
  yaw = 0;
  pitch = 0;
  draw();
});
spin.addEventListener('click', () => setSpin(!running));
reveal.addEventListener('click', () => {
  setSpin(false);
  highlighted = true;
  yaw = .68;
  pitch = .2;
  answer.textContent = 'The highlighted points share the same x and y coordinates, but their z coordinates differ. They overlap in the front view and are separate in 3D.';
  draw();
});

canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!pointer || event.pointerId !== pointer.id) return;
  turn((event.clientX - pointer.x) * .012, (event.clientY - pointer.y) * .012);
  pointer.x = event.clientX;
  pointer.y = event.clientY;
});
canvas.addEventListener('lostpointercapture', () => { pointer = null; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setSpin(false);
});
setMode(mode);
