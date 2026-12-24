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

const header = document.querySelector('.header');
if (header) {
  const menu = header.querySelector('.menu-toggle');
  const navigation = header.querySelector('nav');
  const compact = matchMedia('(max-width:960px)');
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

  const links = [...navigation.querySelectorAll('a')];
  const sections = links.map((link) => document.querySelector(link.hash));
  function highlightSection() {
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= header.offsetHeight + 36) active = index;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
      active = links.length - 1;
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  highlightSection();
  window.addEventListener('scroll', highlightSection, { passive: true });
  window.addEventListener('resize', highlightSection);
}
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
const clock = document.querySelector('#clock');
const manila = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Manila',
  hour: '2-digit',
  minute: '2-digit',
});
function showTime() {
  clock.hidden = false;
  clock.textContent = 'Manila · ' + manila.format(new Date());
}
showTime();
setInterval(showTime, 15000);

function showSection() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
showSection();
window.addEventListener('hashchange', showSection);

const promptForm = document.querySelector('#prompt');
const input = document.querySelector('#command');
const output = document.querySelector('#output');
const commands = new Map([
  ['whoami', 'home'],
  ['projects', 'projects'],
  ['about', 'about'],
  ['skills', 'skills'],
  ['interests', 'interests'],
  ['certificates', 'certificates'],
  ['contact', 'contact'],
  ['codebreak', 'codebreak'],
  ['logaegis', 'logaegis'],
  ['cloud', 'cloud-foundations'],
  ['resume', 'resume'],
]);
promptForm.hidden = false;
promptForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const command = input.value
    .trim()
    .toLowerCase()
    .replace(/^(ls|cd|cat) +/, '')
    .replace(/^[.~]\//, '')
    .replace(/\.md$|\/$/, '');
  input.value = '';
  output.replaceChildren();
  if (command === 'clear') return;
  if (command === 'help' || command === 'ls' || !command) {
    for (const [label, id] of commands) {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = '#' + id;
      if (id === 'resume') {
        link.href = document.getElementById('resume').href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      output.append(link);
    }
    const clear = document.createElement('button');
    clear.textContent = 'clear';
    clear.addEventListener('click', () => {
      output.replaceChildren();
      input.focus();
    });
    output.append(clear);
    return;
  }
  if (command === 'resume') {
    document.getElementById('resume').click();
    return;
  }
  if (!commands.has(command)) {
    output.textContent = "Unknown command. Type 'help' to list commands.";
    return;
  }
  input.blur();
  location.hash = commands.get(command);
  showSection();
});

// Render a deterministic field of glyphs once. CSS handles the slow orbital drift.
function drawOrbit(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(2, 2);
  ctx.translate(280, 210);
  let seed = 73;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 370; i++) {
    const x = random() * 525 - 262,
      y = random() * 362 - 181;
    ctx.fillStyle = 'rgba(255,217,185,' + random() * 0.7 + ')';
    ctx.fillRect(x, y, 1.3, 1.3);
    if (i % 24 === 0) {
      ctx.fillRect(x - 3, y, 7, 1);
      ctx.fillRect(x, y - 3, 1, 7);
    }
  }
  ctx.rotate(-0.32);
  function rings(front) {
    for (let i = 0; i < 17000; i++) {
      const angle = random() * Math.PI * (front ? 1 : -1);
      const radius = 145 + random() * 113;
      if ((radius > 190 && radius < 201) || (radius > 222 && radius < 237)) continue;
      const brightness = radius < 167 ? 0.24 : radius < 190 ? 0.8 : radius < 222 ? 0.45 : 0.22;
      ctx.fillStyle = 'rgba(255,166,99,' + brightness * random() + ')';
      ctx.fillRect(Math.cos(angle) * radius, 0.235 * Math.sin(angle) * radius + random() * 3, 1.6, 1.2);
    }
  }
  rings(false);
  const radius = 125;
  ctx.fillStyle = '#101012';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyphs = '..:;+=ox%#@';
  for (let y = -radius; y <= radius; y += 5.5) {
    for (let x = -radius; x <= radius; x += 4.6) {
      const z = Math.sqrt(radius * radius - x * x - y * y);
      if (!Number.isFinite(z)) continue;
      const latitude = y + z * 0.2 + Math.sin(x * 0.06 + y * 0.08) * 2;
      const bands =
        0.74 + 0.15 * Math.sin(latitude * 0.17) + 0.12 * Math.sin(latitude * 0.41) + random() * 0.22;
      const light = (-x * 0.54 - y * 0.72 + z * 0.56) / radius;
      const value = Math.min(1, Math.max(0.08, light * bands) + 0.5 * (1 - z / radius) ** 6);
      ctx.fillStyle =
        'rgb(' +
        Math.round(68 + 187 * value) +
        ',' +
        Math.round(41 + 133 * value) +
        ',' +
        Math.round(30 + 65 * value) +
        ')';
      ctx.fillText(glyphs[Math.floor(value * (glyphs.length - 1))], x, y);
    }
  }
  rings(true);
}
drawOrbit(document.querySelector('.orbit canvas'));
