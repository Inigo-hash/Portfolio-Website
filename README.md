# Iñigo Agunod — Personal Portfolio

A terminal-inspired Cloud and DevOps portfolio with an amber ASCII planet. Use the navigation links or enter `help` at the prompt for clickable commands. Built with plain HTML, CSS, and JavaScript. No package installation, framework, external fonts, analytics, or build step.

## Run locally

Open `index.html` directly, or run `python3 -m http.server 8000` in this folder and visit http://localhost:8000.

## Edit

- `index.html`: biography, project descriptions, navigation, and certificate cards.
- `styles.css`: colors, responsive layouts, and reduced-motion styles.
- `script.js`: command shortcuts, image viewer, Manila clock and canvas artwork.
- `assets/certificates/`: WebP copies of my cloud certification and coursework and seminar certificates.

To add a certificate, add a readable full-size WebP and a smaller thumbnail, then copy a certificate article in `index.html`. Set its title, issuer, date, actual award type, image dimensions, and descriptive alt text. The `.certificate-image` link opens the viewer. Without JavaScript, the link still opens the document.

## Performance and accessibility

System fonts, no runtime dependencies, lazy-loaded thumbnails, explicit image dimensions, transform-only decorative animation, reduced-motion support, semantic headings, keyboard focus indicators, native disclosure panels, and a native dialog with Escape dismissal.

The featured IT Specialist – Cloud Computing certification links to Credly.

## Hosting

Serve this folder with any static host, including an Nginx server or GitHub Pages. For GitHub Pages, select the `main` branch and `/ (root)` under repository Settings → Pages. Pushing the files alone does not enable hosting.
