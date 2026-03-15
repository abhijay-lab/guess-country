# Mini GeoGuessr

A tiny first-version GeoGuessr-style game. Each round shows a landmark image, the player clicks a world map, and the app scores the guess by distance.

## What is included

- No build step
- No backend
- Five-round game loop
- Distance-based scoring
- Small built-in location set

## Run it

Serve the repo root with any static file server. For example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Next logical upgrades

- Replace landmark photos with true street-level panoramas
- Move locations into a backend or JSON dataset
- Add usernames, leaderboards, and daily challenges
- Prevent obvious landmark-only clues by choosing harder scenes
