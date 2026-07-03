# Reckon — Precision Calculator

A calculator web app styled like a physical instrument panel — brushed casing, an LCD-glass display, tactile keys, and an analog day/night switch. Built with vanilla HTML5, CSS3, and ES6 JavaScript. No frameworks, no build step.

**[Live demo →](#)** *(add your deployed URL here)*

---

## Features

- **Core math** — addition, subtraction, multiplication, division, percentage, decimals, and signed numbers
- **Robust input handling** — blocks double decimals and stray leading operators, and recovers cleanly after an error
- **Divide-by-zero handling** — shows a clear on-screen message instead of `Infinity` or `NaN`, with a red status-LED flash
- **Chained calculations** — keep operating on a running result without pressing `=` each time
- **Calculation history** — a slide-out log of past calculations, with a one-tap clear
- **Copy result** — copies the current display value to the clipboard
- **Day / night themes** — an analog toggle switch, remembered on your next visit
- **Full keyboard support** — numbers, `+ - * /`, `Enter`/`=`, `Backspace`, `Delete`, `Escape`, `%`
- **Responsive** — comfortable from a small phone up to a desktop window
- **Accessible** — semantic markup, ARIA labels on icon buttons, visible focus rings, `prefers-reduced-motion` respected

## Technologies used

| Layer | Choice |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 (custom properties for theming, CSS Grid for the keypad) |
| Behavior | Vanilla JavaScript (ES6, no dependencies) |
| Type | [Space Mono](https://fonts.google.com/specimen/Space+Mono) for the display, [Inter](https://fonts.google.com/specimen/Inter) for interface text |

## Folder structure

```
Calculator-App/
│
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   └── icons/
├── README.md
└── screenshots/
```

## Installation

No build tools or dependencies required.

```bash
git clone <your-repo-url>
cd Calculator-App
```

Then open `index.html` directly in a browser, or serve it locally:

```bash
npx serve .
# or
python3 -m http.server 8080
```

## Usage

- Click or tap the keys, or use your keyboard.
- `AC` resets the calculator completely; `DEL` removes the last digit typed.
- The clock icon on the display opens the calculation history; the trash label inside it clears the log.
- The switch in the header toggles between day and night themes.
- The pill button in the footer copies the current result.

### Keyboard shortcuts

| Key | Action |
|---|---|
| `0`–`9` | Enter digits |
| `.` | Decimal point |
| `+` `-` `*` `/` | Operators |
| `%` | Percent |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last digit |
| `Delete` | Clear all |
| `Escape` | Reset |

## Screenshots

*(add screenshots of the day and night themes here)*

```
screenshots/
├── day-theme.png
└── night-theme.png
```

## Future improvements

- Scientific mode (square root, exponents, trigonometric functions)
- Persisted history across sessions
- Optional key-press sound effects with a mute toggle
- Unit conversion panel

## Author

Built as a frontend engineering portfolio project. Feel free to fork and adapt it.

## License

MIT — free to use, modify, and distribute.
