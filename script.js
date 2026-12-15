/* Keep the footer current without changing the rest of the static page. */
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Share one native dialog across project images, certificates and the portrait.
const viewer = document.querySelector('#image-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const content = viewer.querySelector('.viewer-content');
  const status = viewer.querySelector('[role="status"]');
  const zoom = viewer.querySelector('.viewer-zoom');

  function setZoom(enlarged) {
    content.classList.toggle('enlarged', enlarged);
    zoom.textContent = enlarged ? 'Fit image' : 'Zoom in';
    content.scrollTo(0, 0);
  }

  document.querySelectorAll('.preview, .certificate-image, .portrait').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const image = new Image();
      image.alt = link.querySelector('img').alt;
      image.hidden = true;
      content.replaceChildren(image);
      setZoom(false);
      zoom.hidden = true;
      status.textContent = 'Loading image…';
      image.onload = () => {
        if (!content.contains(image)) return;
        status.textContent = '';
        image.hidden = false;
        zoom.hidden = false;
      };
      image.onerror = () => {
        if (content.contains(image)) status.textContent = 'Image unavailable. Close and try again.';
      };
      viewer.showModal();
      image.src = link.href;
    });
  });

  zoom.addEventListener('click', () => setZoom(!content.classList.contains('enlarged')));
  viewer.addEventListener('click', (event) => {
    if (!event.target.closest('img, .viewer-zoom')) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (!viewer.open) content.replaceChildren();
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
