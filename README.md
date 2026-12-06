# Cat Catch

A small pixel art arcade game: move the cat, catch the fish, dodge the cucumbers. Plays in any modern browser on phone or desktop, and installs to the home screen as an offline app.

Play: https://joudas.github.io/gto/

## Controls

- **Phone:** drag a finger anywhere.
- **Desktop:** move the mouse, or use the arrow keys / A and D.
- **Pause:** the pause button, `P` or `Esc`.

## Develop

```bash
npm install
npm run dev      # dev server
npm test         # unit tests (Vitest)
npm run build    # production build in dist/
```

Gameplay numbers live in `src/config.js`. Game rules are pure code in `src/game/`, with no DOM, so they are unit tested.

## Deploy

Every push to `main` runs the tests, builds the game and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). In the repository settings, set **Pages → Source** to **GitHub Actions** once.

## Credits

See [CREDITS.md](CREDITS.md). Cat sprite by Zeenaz (CC0); item sprites and sounds are original.
