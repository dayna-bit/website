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
const probabilityOptions = [...document.querySelectorAll('[data-probability]')];
if (probabilityOptions.length) {
  const answer = document.getElementById('overlap-answer');
  const feedback = answer.querySelector('.probability-feedback');
  const responses = {
    sum: '17/30 adds the two counts, including 12 and 24 twice. Each outcome should appear only once in the count.',
    union: 'Correct. 15 of the 30 equally likely numbers meet at least one condition.',
    intersection: '2/30 is the probability of a multiple of 3 and 4. “Or” also includes the numbers in just one group.'
  };
  for (const option of probabilityOptions) {
    option.addEventListener('click', () => {
      for (const button of probabilityOptions) {
        button.setAttribute('aria-pressed', String(button === option));
      }
      document.getElementById('shared-numbers').textContent = '12, 24';
      document.getElementById('venn-title').textContent =
        'Of the numbers 1 through 30, eight are only multiples of 3, five are only multiples of 4, and 12 and 24 are multiples of both.';
      answer.hidden = false;
      feedback.textContent = responses[option.dataset.probability];
    });
  }
}
