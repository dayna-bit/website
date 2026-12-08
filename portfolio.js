const filterNav = document.querySelector('.filters');
if (filterNav) {
  const filters = Array.from(filterNav.querySelectorAll('[data-filter]'));
  const projects = Array.from(document.querySelectorAll('.project'));
  const status = document.getElementById('filter-status');
  const grid = document.querySelector('.cards');
  const leadProject = {
    curriculum: 'weather-detectives',
    instruction: 'linear-equations',
    implementation: 'implementing-gifted-math',
    coaching: 'beyond-the-score',
    sme: 'mathematics-content-review'
  };
  function displayFocus() {
    const requested = new URLSearchParams(location.search).get('focus');
    const current = filters.find(link => link.dataset.filter === requested) || filters[0];
    for (const link of filters) {
      if (link === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    const focus = current.dataset.filter;
    let count = 0;
    for (const project of projects) {
      project.hidden = focus !== 'all' && !project.dataset.focus.split(' ').includes(focus);
      const link = project.querySelector('.cardlink');
      const url = new URL(link.href);
      if (focus === 'all') url.searchParams.delete('from');
      else url.searchParams.set('from', focus);
      link.href = url.href;
      grid.append(project);
      if (!project.hidden) count++;
    }
    const lead = projects.find(project => project.dataset.project === leadProject[focus]);
    if (lead) grid.prepend(lead);
    status.textContent = count + ' projects shown for ' + current.textContent + '.';
  }
  filterNav.addEventListener('click', event => {
    const link = event.target.closest('[data-filter]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.getAttribute('aria-current')) return;
    history.pushState(null, '', link.href);
    displayFocus();
  });
  window.addEventListener('popstate', displayFocus);
  displayFocus();
}
const returnLink = document.querySelector('.case .back');
if (returnLink) {
  const from = new URLSearchParams(location.search).get('from');
  const names = { curriculum: 'Curriculum design', instruction: 'Instructional design', implementation: 'Implementation', coaching: 'Math coaching', sme: 'Math SME' };
  if (Object.hasOwn(names, from)) {
    returnLink.href = 'index.html?focus=' + from + '#work';
    returnLink.textContent = 'Back to ' + names[from];
  }
}
const reveal = document.getElementById('reveal');
if (reveal) {
  const answer = document.getElementById('overlap-answer');
  reveal.addEventListener('click', () => {
    const show = answer.hidden;
    answer.hidden = !show;
    reveal.setAttribute('aria-expanded', String(show));
    reveal.textContent = show ? 'Hide overlap' : 'Reveal overlap';
    const values = document.getElementById('shared-numbers');
    values.textContent = show ? '12, 24' : '?';
    document.getElementById('venn-title').textContent = show
      ? 'Multiples of 3 and 4 from 1 to 30. The overlap contains 12 and 24.'
      : 'Multiples of 3 and 4 from 1 to 30. Reveal the numbers that belong to both sets.';
  });
}
