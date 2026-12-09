'use strict';

const spinner = document.querySelector('#fix-the-spinner');
const chart = spinner.querySelector('canvas');
const ctx = chart.getContext('2d');
const sectors = spinner.querySelector('.lab-grid');
const progress = spinner.querySelector('.lab-progress');
const prompt = spinner.querySelector('.lab-prompt');
const feedback = spinner.querySelector('.lab-feedback');
const submit = spinner.querySelector('.lab-primary');
const hint = spinner.querySelector('.lab-hint');
const restart = spinner.querySelector('.lab-restart');

const rounds = [
  { blue: [1, 2, 5], mode: 'count' },
  { blue: [1, 2, 5], mode: 'edit', target: 7 },
  { blue: [2, 3, 4, 8], mode: 'count' }
];
const picks = new Set();
let roundIndex = 0;
let correct = false;

for (let number = 1; number <= 8; number++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.addEventListener('click', () => {
    if (correct) return;
    const picked = picks.has(number);
    if (rounds[roundIndex].mode === 'edit') picks.clear();
    if (picked) picks.delete(number);
    else picks.add(number);
    feedback.textContent = '';
    render();
  });
  sectors.append(button);
}

function isEven(number) {
  return number % 2 === 0;
}

function startRound(index, moveFocus = false) {
  roundIndex = index;
  correct = false;
  picks.clear();
  feedback.textContent = '';
  const round = rounds[roundIndex];
  progress.textContent = 'Challenge ' + (roundIndex + 1) + ' of ' + rounds.length;
  prompt.textContent = round.mode === 'edit'
    ? 'Change the color of exactly one sector so that 7 of 8 outcomes are blue or even.'
    : 'Select every sector that wins when the rule is “blue or even.”';
  render();
  if (moveFocus) prompt.focus();
}

function render() {
  const round = rounds[roundIndex];
  const center = chart.width / 2;
  const radius = center - 26;
  ctx.clearRect(0, 0, chart.width, chart.height);
  for (let number = 1; number <= 8; number++) {
    const originalBlue = round.blue.includes(number);
    const selected = picks.has(number);
    const blue = round.mode === 'edit' && selected ? !originalBlue : originalBlue;
    const button = sectors.children[number - 1];
    button.innerHTML = '<span class="lab-key" style="--swatch:' +
      (blue ? '#2564aa' : '#f4d078') + '">' + number + ' · ' + (blue ? 'Blue' : 'Gold') + '</span>';
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-disabled', String(correct));

    const start = -Math.PI / 2 + (number - 1) * Math.PI / 4;
    const end = start + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = blue ? '#2564aa' : '#f4d078';
    ctx.fill();
    ctx.lineWidth = selected ? 5 : 2;
    ctx.strokeStyle = selected ? '#142e25' : '#fff';
    ctx.stroke();
    const middle = (start + end) / 2;
    const x = center + Math.cos(middle) * radius * .67;
    const y = center + Math.sin(middle) * radius * .67;
    ctx.fillStyle = blue ? '#fff' : '#24301f';
    ctx.font = 'bold 25px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((selected ? '✓ ' : '') + number, x, y);
  }
  ctx.beginPath();
  ctx.arc(center, center, 12, 0, 2 * Math.PI);
  ctx.fillStyle = '#18372e';
  ctx.fill();
  submit.textContent = correct && roundIndex < rounds.length - 1
    ? 'Next challenge' : correct ? 'Start again' : 'Check answer';
  hint.hidden = correct;
}

submit.addEventListener('click', () => {
  if (correct) {
    startRound((roundIndex + 1) % rounds.length, true);
    return;
  }
  const round = rounds[roundIndex];
  if (!picks.size) {
    feedback.textContent = round.mode === 'edit' ? 'Choose one sector to recolor.' : 'Select at least one winning sector.';
    return;
  }
  if (round.mode === 'edit') {
    const [changed] = picks;
    const blue = round.blue.includes(changed);
    const original = 4 + round.blue.filter(number => !isEven(number)).length;
    const total = original + (isEven(changed) ? 0 : blue ? -1 : 1);
    correct = total === round.target;
    feedback.textContent = correct
      ? 'You made 7 of 8 sectors win. That gold odd sector now wins because it is blue.'
      : isEven(changed)
        ? 'Still ' + total + ' of 8. This sector already wins because it is even. Recolor an outcome that was losing.'
        : 'Now ' + total + ' of 8. This odd sector lost its only way to win. Try making a losing sector blue.';
  } else {
    const winners = Array.from({ length: 8 }, (_, i) => i + 1)
      .filter(number => isEven(number) || round.blue.includes(number));
    const extra = [...picks].find(number => !winners.includes(number));
    correct = !extra && winners.every(number => picks.has(number));
    const overlap = round.blue.filter(isEven).length;
    feedback.textContent = correct
      ? round.blue.length + ' blue + 4 even − ' + overlap + ' counted twice = ' +
        winners.length + ' distinct winning sectors. The probability is ' + winners.length + '/8.'
      : extra
        ? 'Sector ' + extra + ' is gold and odd, so it does not win. Check which sectors meet at least one condition.'
        : 'Some winning sectors are missing. Check every blue sector and every even sector, then select each only once.';
  }
  render();
});

hint.addEventListener('click', () => {
  feedback.textContent = rounds[roundIndex].mode === 'edit'
    ? 'All four even sectors already win. Which gold odd sector could become a winner?'
    : 'A sector can win because it is blue, because its number is even, or because it is both. It still counts as one sector.';
});
restart.addEventListener('click', () => startRound(0, true));
startRound(0);
