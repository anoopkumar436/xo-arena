# XO Arena

A responsive, dependency-free Tic-Tac-Toe website built with HTML, CSS, and vanilla JavaScript.

## Features

- Two-player local Tic-Tac-Toe
- Grey, White, and Black themes
- Responsive desktop and mobile layout
- Scoreboard and recent match history
- Theme, scores, and history saved in browser local storage
- Keyboard-friendly buttons and accessible labels
- No external libraries, build step, backend, or API keys

## Run locally

1. Extract the ZIP.
2. Open `index.html` in a modern browser.

For a local web server (optional):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Deploy

This is a static website. Upload the contents of this folder to any static hosting provider.

### Netlify

1. Sign in to Netlify.
2. Choose **Add new site** → **Deploy manually**.
3. Drag the extracted `xo-arena` folder (or its contents) into the deploy area.

### GitHub Pages

1. Create a GitHub repository and upload all files in this folder to the repository root.
2. Open **Settings** → **Pages**.
3. Under Build and deployment, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.

### Vercel

1. Import the GitHub repository into Vercel.
2. Choose the framework preset **Other**.
3. Leave the build command empty.
4. Set the output directory to `.` and deploy.

## Project structure

```text
xo-arena/
├── index.html
├── styles.css
├── app.js
├── favicon.svg
└── README.md
```

## Notes

- Game scores and match history are stored in the current browser using `localStorage`. They are not synced across devices or users.
- This version is a local two-player game. Online multiplayer, accounts, cloud leaderboards, and a server-side database are not included.
- No analytics or tracking scripts are included.
