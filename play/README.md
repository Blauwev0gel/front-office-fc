# play/

A generated, playable copy of `game/` with the English data (`england.json`, 1,088 clubs), committed so the game can be opened without building. Do not edit files here: change `game/` or `engine/` and rebuild.

```bash
node game/build.cjs --out play
```

After a merge to `main`, `.github/workflows/pages.yml` publishes this folder to GitHub Pages (the repository's Pages source must be set to GitHub Actions).

Football data: OpenFootballBase (CC BY-SA / CC0), English pyramid only. Engine: `engine/engine.js`.
