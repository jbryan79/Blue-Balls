# Contributing to Blue Balls

Thanks for wanting to help. Bug reports, balance feedback and pull requests are all welcome.

## Reporting a bug

Open an issue with the **Bug report** template. The most useful reports include:

- Browser and OS (or phone model), and the graphics tier (FX setting)
- Difficulty, level and stage where it happened
- What you expected and what happened instead
- Any red errors from the browser console (F12 → Console)

## Working on the code

The whole game is `index.html` plus `vendor/three.min.js`. There is no build step and no npm dependency.

1. Fork and clone the repo.
2. Open `index.html` in a browser. Add `?debug` to the URL for the debug seams, or `?perf=1` for the stats box.
3. Make your change. The script is organised into labelled `REGION A–P` blocks; keep new code in the region it belongs to.
4. Run the gate before opening a pull request:

   ```
   npm run check
   ```

   It needs Node and a local Chrome. `npm run check:reduced` and `npm run check:phone` cover reduced motion and a phone-sized window.

## Pull requests

- One change per pull request, with a short description of what it does and how you tested it.
- Screenshots or a short clip for anything visual.
- Keep balance changes separate from code changes so they can be judged on their own.
- Do not commit build output (`dist/`, `build/`) or signing keys.

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
