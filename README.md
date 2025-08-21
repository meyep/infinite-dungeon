```markdown
# The Infinite Dungeon — Glossy Prototype

This is an updated browser-based prototype with:
- Glossy, colorful UI (glass + neon accents).
- Interactive radial pause menu where the mouse "explodes" into menu items (press P or click Pause).
- Local "AI" tendencies saved to localStorage so the dungeon adapts to your playstyle.
- Modular JS (ai.js, dungeon.js, app.js) so you can evolve the backend later.

How to run locally
1. Clone or copy the repo files into a folder.
2. Serve as static files:
   - Python 3:
     python -m http.server 8000
     open http://localhost:8000
   - Or use VS Code Live Server.

Controls
- Click choices to progress rooms and teach the AI.
- Press `P` or click the Pause button to trigger the colorful radial menu.
- Use New Run to reset the run state (AI tendencies persist across runs until Reset AI).

Create & publish repository (commands)
1. Initialize and commit locally:
   git init
   git add .
   git commit -m "Glossy UI + radial pause menu prototype"

2. Create GitHub repo and push (using gh CLI):
   gh repo create my-infinite-dungeon --public --source=. --remote=origin --push

   OR using the website:
   - Create repo at https://github.com/new
   - Then:
     git remote add origin https://github.com/<your-user>/<your-repo>.git
     git branch -M main
     git push -u origin main

3. Enable GitHub Pages:
   - Repo → Settings → Pages → Source: main branch / root → Save
   - Your site appears at: https://<your-user>.github.io/<your-repo>/

Notes & next steps
- This prototype keeps everything client-side for quick iteration.
- Replace localStorage with a backend to aggregate learning across players.
- Add sound fx and particle art for extra polish.

License: MIT
```