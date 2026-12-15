/* Keep the footer current without changing the rest of the static page. */
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

/* Enhance ordinary image links with a keyboard-accessible native dialog. */
const dialog = document.querySelector('#certificate-dialog');
let fullImage = document.querySelector('#certificate-full');
const originalLink = document.querySelector('#certificate-original');
if (dialog && typeof dialog.showModal === 'function') {
  // Announce loading and failures without leaving the previous certificate visible.
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  fullImage.before(status);
  document.querySelectorAll('[data-certificate]').forEach((link) => {
    link.addEventListener('click', (event) => {
      // Preserve normal browser behavior for opening a link in another tab.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // A fresh image prevents the browser from painting the previous document.
      const nextImage = new Image();
      nextImage.id = 'certificate-full';
      nextImage.alt = link.querySelector('img').alt;
      nextImage.style.display = 'none';
      fullImage.replaceWith(nextImage);
      fullImage = nextImage;
      status.textContent = 'Loading certificate…';
      originalLink.href = link.href;

      // Ignore late results after closing or switching to another certificate.
      nextImage.onload = () => {
        if (fullImage !== nextImage || !dialog.open) return;
        nextImage.style.display = 'block';
        status.textContent = '';
      };
      nextImage.onerror = () => {
        if (fullImage !== nextImage || !dialog.open) return;
        status.textContent = 'Could not load the certificate. Try the full-size image link below.';
      };
      dialog.showModal();
      nextImage.src = link.href;
    });
  });
  // Release the previous image when the viewer closes.
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    fullImage.onload = null;
    fullImage.onerror = null;
    fullImage.style.display = 'none';
    fullImage.removeAttribute('src');
    status.textContent = '';
  });
  // Clicking outside the modal content closes it, as does the native Escape key.
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom)
    )
      dialog.close();
  });
}

/* Pause decorative animation while the hero is offscreen or the tab is hidden. */
const hero = document.querySelector('.hero');
let heroVisible = true;
function updateMotion() {
  hero?.classList.toggle('motion-paused', !heroVisible || document.hidden);
}
if (hero && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    updateMotion();
  });
  observer.observe(hero);
}
document.addEventListener('visibilitychange', updateMotion);
updateMotion();

const header = document.querySelector('.header');
if (header) {
  const menu = header.querySelector('.menu-toggle');
  const navigation = header.querySelector('nav');
  const compact = matchMedia('(max-width:1100px)');
  function setMenu(open) {
    menu.hidden = !compact.matches;
    menu.setAttribute('aria-expanded', String(open));
    navigation.hidden = compact.matches && !open;
  }
  setMenu(false);
  compact.addEventListener('change', () => setMenu(false));
  menu.addEventListener('click', () => setMenu(navigation.hidden));
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden && !navigation.hidden) {
      setMenu(false);
      menu.focus();
    }
  });
  const links = [...header.querySelectorAll('a[href^="#"]')];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  function highlightSection() {
    const top = header.offsetHeight + 24;
    let current = 0;
    sections.forEach((section, index) => {
      const position = section.getBoundingClientRect().top;
      if (position > top) return;
      // The two profile panels share a row on wide screens.
      if (
        index &&
        position === sections[current].getBoundingClientRect().top &&
        location.hash !== links[index].hash
      )
        return;
      current = index;
    });
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', highlightSection);
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--offset', header.offsetHeight + 12 + 'px');
    highlightSection();
  }).observe(header);
  window.addEventListener('scroll', highlightSection, { passive: true });
}

function revealProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details.project')) {
    target.open = true;
    target.scrollIntoView({ behavior: 'instant' });
  }
}
revealProject();
window.addEventListener('hashchange', revealProject);

const copyButton = document.querySelector('.copy-email');
if (copyButton) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    const link = document.querySelector('.contact-links a[href^="mailto:"]');
    const feedback = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(link.href.slice(7));
      feedback.textContent = 'Email copied.';
    } catch {
      window.getSelection().selectAllChildren(link.querySelector('span'));
      feedback.textContent = 'Use your device’s Copy command to copy the selected address.';
    }
  });
}
const printButton = document.querySelector('#print');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}
