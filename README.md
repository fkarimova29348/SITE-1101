# Fatima — SITE 1101 Personal Portfolio

**Student:** Fatima  
**Course:** SITE 1101 — Principles of Information Systems  

## Description

A static, multi-page personal portfolio website built with semantic HTML, modular CSS, and vanilla JavaScript. It introduces Fatima's background, documents coursework projects (Logic Gate Breadboard Lab, Hour of Code Workshop, Robotics, and this portfolio), and includes an original interactive **Circuit Switchboard** gamified resume with a full static `<noscript>` fallback.

Every asset and font stack is local (zero external CDNs or remote fonts), and all internal paths are strictly relative so the site runs identically at both `/` and `/SITE-1101/`.

## Page Overview

- **`index.html` (Home):** Profile portrait placeholder, personal introduction, semester focus snapshot, featured project previews, and an entry callout to the interactive resume.
- **`about.html` (About):** Background narrative, academic qualifications timeline, activities inside and outside SITE 1101, and grouped technical and collaborative skills.
- **`projects.html` (Projects):** Four substantively distinct project showcases — Project 1 (Logic Gates with XOR truth table), Project 2 (Hour of Code with 60-minute session timeline), Project 3 (Robotics with sensor decision rules), and Project 4 (Modular Portfolio architecture) — plus accessible category filtering.
- **`resume.html` (Interactive Resume):** Playable 6×5 Circuit Switchboard puzzle that unlocks five resume stations as signal reaches them, complete with Hint, Challenge Mode, Power All, keyboard navigation, and a full `<noscript>` static resume fallback.
- **`404.html` (Not Found):** Clean recovery page with relative links back to all main sections.

## Editing Profile Data & Repository Link

Editable profile copy, project descriptions, interactive resume stations, and the live GitHub repository URL are stored in one place:

- **`data/profile.json`**

To connect all GitHub icons across the header and footer to your real repository, update `site.repositoryUrl` in `data/profile.json`:

```json
"repositoryUrl": "https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO_NAME>"
```

Until that field is set, the GitHub icon safely points to the in-page footer setup note rather than a fake URL.

## Project Structure

```text
SITE-1101/
├── index.html
├── about.html
├── projects.html
├── resume.html
├── 404.html
├── README.md
├── .gitignore
├── data/
│   └── profile.json
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   └── game.css
├── js/
│   ├── site.js
│   ├── data-loader.js
│   ├── projects.js
│   └── circuit-game.js
└── assets/
    └── images/
        ├── favicon.svg
        ├── profile-fatima.svg
        ├── project-logic-gates.svg
        ├── project-hour-of-code.svg
        ├── project-robotics.svg
        └── project-portfolio-systems.svg
```

## Technologies Used

- **HTML5:** Semantic landmarks (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`), skip links, logical heading levels, and `<noscript>` fallback.
- **CSS3:** Modular stylesheets (`tokens`, `base`, `layout`, `components`, `game`), CSS Grid, Flexbox, high-contrast color tokens, system font stacks, and `prefers-reduced-motion` support.
- **Vanilla JavaScript (ES5-compatible modular IIFEs):** Progressive navigation toggle, JSON data hydration, category filtering, missing-image fallback handling, and breadth-first circuit tracing.
- **Local SVG Graphics:** Lightweight, resolution-independent local illustrations with explicit `width`, `height`, and descriptive `alt` text.

## Interactive Resume Explanation

The **Circuit Switchboard** on `resume.html` is an original logic-routing puzzle inspired by SITE 1101 coursework:

1. **Grid & Ports:** Each tile on the 6×5 board stores its open connections in four directions (`0 = North, 1 = East, 2 = South, 3 = West`). Rotating a conduit tile shifts its open ports clockwise by 90 degrees.
2. **Signal Tracing (BFS):** After each move, `tracePower()` runs a breadth-first search starting from the fixed `PWR` tile at row 3, column 1. Power flows to an adjacent tile only when both facing edges have open ports.
3. **Unlocking Stations:** Five resume stations (`N1`–`N5`) sit at the ends of circuit branches. Whenever power reaches a station, it unlocks and displays that resume section in the Station Dossier panel.
4. **Controls & Accessibility:**
   - Mouse/touch: click or tap any wire tile to rotate it; click any station or pill (`N1`–`N5`) to inspect it.
   - Keyboard: move across active tiles with `Arrow` keys or `WASD`, and press `Enter` or `Space` to rotate or select.
   - Helpers: **Hint** highlights the next misaligned wire; **Switch to Challenge Board** adds a harder scramble with decoy wires; **Power All** completes the circuit instantly; **Show Full Linear Resume** opens all five stations in one readable layout.
   - **No-JavaScript Fallback:** With JavaScript disabled, the interactive controls stay hidden and the `<noscript>` block displays the complete five-section resume cleanly.

## Run Locally

Serve the repository folder over HTTP so `fetch("data/profile.json")` works cleanly (avoid opening files via `file://` if you want JSON loading tested):

### Option 1: VS Code / Cursor Live Server
1. Open the `SITE-1101` folder in VS Code or Cursor.
2. Right-click `index.html` and choose **Open with Live Server**.

### Option 2: Python (if installed)
```bash
python -m http.server 8000
```
Open `http://localhost:8000/` in your browser.

### Option 3: Windows PowerShell (no extra tools required)
From inside the `SITE-1101` folder, run a lightweight local HTTP server or use VS Code Live Server, then visit `http://localhost:8000/`.

To test the `/SITE-1101/` subpath locally, start your local server from the **parent** folder of `SITE-1101` and open `http://localhost:8000/SITE-1101/`.

## GitHub Pages Setup

### Project Site (`https://<YOUR_GITHUB_USERNAME>.github.io/SITE-1101/`)
1. Create a **public** repository named `SITE-1101` on GitHub.
2. Update `site.repositoryUrl` in `data/profile.json` to `https://github.com/<YOUR_GITHUB_USERNAME>/SITE-1101`, then commit the change.
3. Push your local repository to GitHub:
   ```bash
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/SITE-1101.git
   git branch -M main
   git push -u origin main
   ```
4. In GitHub, open **Settings → Pages**.
5. Under **Build and deployment**, select **Deploy from a branch**, choose **`main`** and **`/ (root)`**, and click **Save**.
6. Wait 1–2 minutes and verify your site at `https://<YOUR_GITHUB_USERNAME>.github.io/SITE-1101/`.

### User Site (`https://<YOUR_GITHUB_USERNAME>.github.io/`)
Follow the same steps using a public repository named `<YOUR_GITHUB_USERNAME>.github.io`. Because all paths are relative, no code changes are required.

## Screenshots

*Screenshots placeholder — add desktop and mobile captures here once Fatima inserts her personal photo and real project photos (e.g., `docs/screenshot-home.png`, `docs/screenshot-projects.png`, `docs/screenshot-resume.png`).*

## Credits

- **Original code & layout:** Authored specifically for Fatima's SITE 1101 portfolio using standard HTML, CSS, and vanilla JavaScript.
- **Original SVG visuals:** Custom inline and local SVG diagrams (`assets/images/*.svg`) created for this project as clean, offline-ready visuals and placeholders.
- **GitHub Mark Icon:** Standard GitHub Octocat vector path used to link to the website's source repository.
