# Cat Catch

Objective: build the Cat Catch browser game (desktop + phone) per the design doc https://claude.ai/artifact/A6NBAp9tp9f98VdFAWNvp8.
Branch: feat/skeleton (milestone 1). Delivery: ask-on-risk. Test runner: Vitest (`npm test`).

## Specs

- S1 (milestone 1, "Skeleton"): "Vite project, canvas scaled to the 360 × 640 world, game loop with delta time."
- S2: Stack per design doc defaults: "plain JavaScript (ES modules) with the Canvas 2D API, served and built with Vite."
- S3: Loop rule from design doc: "`update(dt)` then `render()` each frame via `requestAnimationFrame`; clamp `dt` to 0.05 s so a background tab doesn't make items jump."
- S4: Scaling rule from design doc: "the game runs in a 360 × 640 logical world; the canvas scales to fit the screen keeping aspect ratio, with themed bars on the sides." and "canvas backing size = CSS size × `devicePixelRatio` (capped at 2 for performance)."
- S5: Touch rules needed from day one: "`touch-action: none`, `overscroll-behavior: none`, no text selection or long-press menu on the canvas."

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S1, S2 | inline | done | Vite 8.4.1, `npm run build` OK (2.3 kB JS) |
| T2 | S3 | inline | done | RED: test files failed (no module); GREEN: test/loop.test.js 6 tests |
| T3 | S4, S5 | inline | done | GREEN: test/viewport.test.js 7 tests; browser check 375x812 @2x → canvas 750x1333, letterboxed, touch-action none |

## Log

- L1 (2026-12-04): "Sí, continua con el milestone 1" (user accepted the default open decisions: vanilla Canvas + Vite, plain JavaScript, English UI, GitHub Pages).
- L2 (2026-12-04): Milestone 1 done. Tests 13/13 pass, build OK, checked in browser at desktop and 375x812 mobile. Engram mirror pending (memory tool unavailable this session). Next: milestone 2, core loop with boxes (input module, one falling item, collision, score).
