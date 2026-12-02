# T Level Digital — Visual Programming Playground

A browser-based Blockly playground for T Level Digital Software Development Core Area 1. Students build a visual algorithm on the left and see the equivalent Python 3 code update on the right.

## What is included

- Blockly categories for logic, loops, maths, text, lists, variables, functions and input/output
- Live Blockly-to-Python generation
- Rebuilt Python integration for Blockly's standard IF, ELSE IF and ELSE mutator branches
- Starter examples for selection, iteration and an accumulating total
- Copy and `.py` download controls
- Undo, redo and clear controls
- Automatic browser-local saving (no student account or server)
- Wider block-building workspace with a narrower Python panel on desktop, stacking responsively on smaller screens
- Responsive, high-contrast interface with visible focus states and reduced-motion support
- Shrewsbury College house style using the approved primary/secondary palette, Poppins with Arial fallback, and approved blue logo artwork
- Resilient Blockly loading with automatic fallback across cdnjs, unpkg and jsDelivr
- Static files suitable for GitHub Pages

## Publish with GitHub Pages

1. Create a new GitHub repository, for example `tlevel-visual-programming`.
2. Upload the contents of this folder to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and the `/ (root)` folder, then save.
6. GitHub will provide a URL similar to:
   `https://YOUR-USERNAME.github.io/tlevel-visual-programming/`

No build process is needed. The page loads pinned Blockly 12.3.1 assets from cdnjs, with automatic fallback to unpkg and jsDelivr. Students need an internet connection when opening the site for the first time. After Blockly has loaded, their current workspace remains usable if the connection drops.

## Run locally

Because the project is static, use any small local web server. From this folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## File structure

```text
.
├── index.html        Page structure and Blockly script imports
├── styles.css        Responsive visual design
├── app.js            Blockly setup, examples, Python generation and saving
├── python-controls-integration.js  Live-shape controls_if generator integration
├── loader.js         Pinned Blockly loader with CDN fallback
├── assets/
│   ├── shrewsbury-college-logo.png
│   └── shrewsbury-college-logomark.png
├── README.md
├── tests/
│   ├── test-python-controls.js
│   └── controls-if-browser.html
└── LICENSE
```

## Customise

- Edit `toolbox` in `app.js` to add, remove or reorder blocks.
- Edit `EXAMPLES` in `app.js` to change starter algorithms.
- Change the CSS custom properties at the top of `styles.css` to adjust the colour system.
- The browser save key is `tlevel-blockly-workspace-v1`. Change it if you deploy an incompatible future version.

## Brand implementation

- Primary colours: Deep River Navy `#1f114c`, Shrewsbury Blue `#24367f`, Shropshire Yellow `#edd047` and White `#ffffff`.
- Secondary colours: Dingle Blossom `#a796c8`, Salmon Pink `#f5adb0`, Castle Orange `#f7ab57`, Blue Skies Cyan `#00b3e8` and HE Teal `#00b8ab`.
- Interface typography uses Poppins with Arial fallback. Monospace is retained only inside the Python code panel because it communicates code structure.
- The header uses approved blue Shrewsbury College artwork on white at more than the 100px digital minimum, with surrounding clear space. The favicon is derived directly from the approved logomark; no logo has been redrawn or approximated.
- Do not recolour, stretch, rotate or recreate the logo assets. Replace them only with another approved export supplied by Shrewsbury College.

## Data and privacy

The site has no login, analytics, database or server-side component. Blockly workspace data is saved only to the current browser's `localStorage`. Clearing browser data removes the saved workspace.

## Test the IF / ELSE integration

The standard Blockly `controls_if` generator is explicitly installed by `python-controls-integration.js`. It traverses the block's composed live input list after the mutator changes its shape instead of relying on private mutation counters. It then emits Python `if`, `elif` and `else` suites with valid indentation. Empty suites receive `pass`, so intermediate student work remains valid Python. The playground schedules regeneration after every Blockly event on the next animation frame, ensuring the mutator has finished composing before Python is read.

Run the regression tests with Node.js:

```bash
node tests/test-python-controls.js
```

The Node suite covers simple IF, IF/ELSE, IF/ELSE IF, multiple ELSE IF branches, IF/ELSE IF/ELSE, live mutator inputs, empty suites and removal of previously added branches.

For a repeatable integration test against the real pinned Blockly build, start the local server and open:

`http://localhost:8080/tests/controls-if-browser.html`

It constructs actual standard `controls_if` blocks with serialized mutations and checks all five required shapes using the production Python generator integration.

## Licence and attribution

The website code in this repository is released under the MIT Licence. Blockly is a separate open-source project distributed under the Apache 2.0 Licence.
