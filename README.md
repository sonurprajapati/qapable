# QAPable Website

A lightweight, responsive static website for [qapable.in](https://qapable.in). The original page content and visual styling have been retained while the code is organized into maintainable files.

## Project structure

```text
qapable-website/
├── index.html                  # Page structure and content
├── assets/
│   ├── css/
│   │   └── styles.css          # All website styles and responsive rules
│   ├── images/
│   │   └── logo.svg            # Reusable QAPable brand mark and favicon
│   └── js/
│       └── main.js             # Small interactive behaviours
└── README.md
```

## Run locally

No build step or package installation is required. Open `index.html` in a browser, or run a local static server from this directory:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Update guide

- **Text, links, sections:** edit `index.html`.
- **Colors, spacing, typography, responsive layout:** edit `assets/css/styles.css`.
- **Navigation and other interactions:** edit `assets/js/main.js`.
- **Brand mark / favicon:** replace `assets/images/logo.svg` while keeping the same path, or update its references in `index.html`.

## Deployment

This is a static site. Deploy the project root to Vercel (or any static hosting provider). The root directory should contain `index.html`; no build command or output directory is needed. Keep the `assets` folder alongside it.

## Notes

- No framework or build tooling is required, keeping hosting and maintenance simple.
- Existing page copy, email destinations, navigation sections, and LinkedIn destination are preserved.
- The year in the footer is populated automatically by `assets/js/main.js`.
