(() => {
  const list = document.getElementById('news-list');
  const month = item => item.querySelector('time')?.dateTime || '';
  const entries = Array.from(list.children).sort((a, b) => month(b).localeCompare(month(a)));
  list.replaceChildren(...entries);
})();

(() => {
  const papers = document.querySelectorAll('#publications tr[data-tags]');

  function updateAuthors() {
    for (const row of papers) {
      const authors = row.querySelector('.publication-authors');
      const button = row.querySelector('.publication-authors-toggle');
      button.hidden = button.getAttribute('aria-expanded') === 'false' &&
        authors.scrollHeight <= authors.clientHeight + 1;
    }
  }

  for (const button of document.querySelectorAll('.publication-authors-toggle')) {
    button.addEventListener('click', () => {
      const expanded = button.parentElement.classList.toggle('expanded');
      button.setAttribute('aria-expanded', String(expanded));
      button.setAttribute('aria-label', expanded ? 'Collapse authors' : 'Show all authors');
      updateAuthors();
    });
  }
  document.fonts.ready.then(updateAuthors);
  window.addEventListener('resize', updateAuthors);

  const top = document.getElementById('backToTop');
  const showTop = () => top.classList.toggle('visible', window.scrollY > 500);
  window.addEventListener('scroll', showTop, {passive: true});
  showTop();
  top.addEventListener('click', () => window.scrollTo({top: 0, behavior:
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}));

  const notice = document.querySelector('.copy-notice');
  let timer;
  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      window.prompt('Copy to clipboard', text);
      return;
    }
    clearTimeout(timer);
    notice.textContent = message;
    timer = setTimeout(() => { notice.textContent = ''; }, 1800);
  }
  const email = document.getElementById('copy-email');
  email.addEventListener('click', () => copy(email.dataset.email, 'Email copied'));
  document.getElementById('astronaut-btn').addEventListener('click', () => {
    copy('Zhiyang Qi is a postdoctoral researcher in Toriumi Lab at The University of Tokyo, where he studies informational wellbeing. His interests include computational social science, natural language processing, and dialogue systems, with a particular focus on AI for psychological counseling.', 'Bio copied');
  });
})();
