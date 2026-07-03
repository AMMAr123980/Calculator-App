# Signalhouse — Mixing & Mastering Studio Landing Page

A responsive, single-page site for an independent mixing & mastering studio.

## Folder structure

```
signalhouse-landing/
├── index.html        # Markup (semantic HTML5)
├── css/
│   └── styles.css    # All styles, custom properties, responsive breakpoints
├── js/
│   └── script.js      # Mobile nav toggle, scroll-reveal animations, sticky header
├── assets/            # (empty) drop images/icons here if you add any
└── README.md
```

## Run it

No build step required. Either:

- Open `index.html` directly in a browser, or
- Serve it locally, e.g. `python3 -m http.server 8000` from this folder, then visit `http://localhost:8000`

## Sections

- Sticky nav with responsive hamburger menu
- Hero with animated waveform visual
- Services (6 cards)
- Process (4-step strip)
- Pricing (3 tiers, one highlighted)
- Testimonial
- Contact
- Footer

## Notes

- Fonts loaded from Google Fonts (Oswald, Source Serif 4, JetBrains Mono) — requires an internet connection.
- Respects `prefers-reduced-motion`; all interactive elements have visible keyboard focus states.
- Deploy as-is to GitHub Pages, Netlify, or Vercel.
