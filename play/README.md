# play/

A generated, playable copy of the game in `game/`, committed so it can be opened straight from GitHub: after a merge to `main`, `.github/workflows/pages.yml` publishes it to GitHub Pages (https://blauwev0gel.github.io/front-office-fc/). Until then: https://raw.githack.com/Blauwev0gel/front-office-fc/experiment/calendar-transfer-summer-20261215/play/index.html Do not edit files here: change `game/` or `engine/` and rebuild.

```bash
node game/build.cjs --out play
```

Football data: OpenFootballBase (CC BY-SA / CC0), English pyramid only (`england.json`). Engine: `engine/engine.js`, including calendar-led summer. Preview URL not independently verified.
