# Cat Catch

Objective: build the Cat Catch browser game (desktop + phone) per the design doc https://claude.ai/artifact/A6NBAp9tp9f98VdFAWNvp8.
Branch: feat/skeleton (milestone 1). Delivery: ask-on-risk. Test runner: Vitest (`npm test`).

## Specs

- S1 (milestone 1, "Skeleton"): "Vite project, canvas scaled to the 360 × 640 world, game loop with delta time."
- S2: Stack per design doc defaults: "plain JavaScript (ES modules) with the Canvas 2D API, served and built with Vite."
- S3: Loop rule from design doc: "`update(dt)` then `render()` each frame via `requestAnimationFrame`; clamp `dt` to 0.05 s so a background tab doesn't make items jump."
- S4: Scaling rule from design doc: "the game runs in a 360 × 640 logical world; the canvas scales to fit the screen keeping aspect ratio, with themed bars on the sides." and "canvas backing size = CSS size × `devicePixelRatio` (capped at 2 for performance)."
- S5: Touch rules needed from day one: "`touch-action: none`, `overscroll-behavior: none`, no text selection or long-press menu on the canvas."
- S6 (milestone 2, "Core loop with boxes"): "cat moves with touch / mouse / keys; one item type falls; collision; score."
- S7: Controls from design doc: touch/mouse "Cat moves toward the finger's x with a max speed (no teleport)"; "Arrow keys or A / D: Constant speed left / right"; "All input goes through one Input module that outputs a single target x"; "Use **Pointer Events**".
- S8: Collision from design doc: "The cat catches an item when their hitboxes overlap." and "Hitboxes: smaller than the sprites (about 70%)".
- S9: Score from design doc: "Small fish | Good | +10 points". Items spawn "at random x positions at the top and fall straight down"; start values "Fall speed 180 px/s", "Spawn interval 1.1 s". Missed fish: "no penalty in the MVP".
- S10 (milestone 3, "Rules"): "all 7 item types, lives, combo, invulnerability, difficulty curve, game over, high score."
- S11: Item table from design doc: Small fish +10 (50%); Big fish "+25 points, falls faster" (15%); Golden fish "+100 points, rare" (3%); Cucumber "Lose 1 life" (20%); Water drop "Lose 1 life" (10%); Yarn ball "Magnet: fish fly to the cat for 5 s" (1%); Milk bowl "+1 life (max 5)" (1%). "The run ends when the cat has lost all 3 lives."
- S12: Combo: "each catch in a row raises a multiplier (x1, x2 at 5, x3 at 15, x4 at 30). A bad item or a miss resets it." Missed fish: "it only breaks the combo."
- S13: "Invulnerability: 1 s of blinking after losing a life".
- S14: Difficulty: "Fall speed 180 px/s, +6 px/s every 5 s, cap 480 px/s"; "Spawn interval 1.1 s, −0.03 s every 5 s, cap 0.45 s"; "Bad item share 30%, +1% every 10 s, cap 45%".
- S15: "High score is saved in `localStorage`, wrapped in try/catch (private browsing can block it)." Game over shows "final score, best score, \"New record!\" badge" (full screen in milestone 4; milestone 3 uses a simple overlay with tap to restart).
- S16: "Object pooling for falling items: reuse objects instead of creating new ones".
- S17 (milestone 4, "Screens"): "title, pause, game over, settings; scene manager." Scenes: "one active scene at a time with `enter`, `update`, `render`, `exit`; a tiny scene manager switches them."
- S18: Flow from the design doc diagram: Title → Play ("tap Play"); Title ↔ Settings ("Settings" / "Back"); Play → Pause ("Pause / app hidden"); Pause → Play ("Resume"); Pause → Title ("Quit"); Play → Game over ("0 lives"); Game over → Play ("Play again"); Game over → Title ("Menu"). "Pause triggers on the pause button, P / Esc, or when the app is hidden; Resume continues the same run."
- S19: Screens: "**Title:** game logo, cat idle animation, Play button (large, thumb reachable), best score, settings gear." "**Play HUD:** score top-left, combo multiplier under it, hearts top-right, pause button in the top corner (at least 44 × 44 px touch target)." "**Game over:** score, best score, \"New record!\" badge, Play again (primary) and Menu." "**Settings:** music on/off, effects on/off, vibration on/off, reset high score (with confirmation), credits."
- S21 (milestone 5, sprites part): user chose "pack pixel art" and "Zeenaz CC0 cat" for the cat; for the falling items: "Yes, draw them" (original 16 px sprites matching the cat). Design doc: "Cat | ~96 × 96 px; idle 4, run 6, catch 2, hurt 2 frames" and "Falling items | 7 sprites, ~48 × 48 px".
- S22 (milestone 5, sound part): user: "Yes, add sound". Design doc: "The game needs 9 short sound effects and 1 looping music track, played through the Web Audio API. Sounds unlock on the first tap (browsers block audio until the user interacts), and mute settings are remembered." Sounds: Catch, Golden catch, Combo up, Hurt ("Short cartoon \"boing\" + meow"), Power-up, Life lost ("Lives drop to 1"), Game over, UI click, New record; Music "Title and play screens", "Upbeat, looping". "Two volume channels: music and effects, each with its own mute toggle". "Slight random pitch (±5%) on repeated sounds like Catch". Vibration: "short vibration on hurt (`navigator.vibrate(50)`, Android only), with a toggle." Decision: sounds and music are synthesized at runtime with Web Audio (chiptune, like jsfxr output) instead of downloaded .mp3 files: no downloads, no licences, near-zero size, matches the pixel art.
- S23 (milestone 5, effects part): user: "Yes, finish it". Design doc milestone 5: "small effects (score pop-ups, screen shake on hurt)".
- S20: "**First run:** a 3-second hint overlay (\"Drag to move. Catch fish, avoid cucumbers!\") shown once."

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S1, S2 | inline | done | Vite 8.4.1, `npm run build` OK (2.3 kB JS) |
| T2 | S3 | inline | done | RED: test files failed (no module); GREEN: test/loop.test.js 6 tests |
| T3 | S4, S5 | inline | done | GREEN: test/viewport.test.js 7 tests; browser check 375x812 @2x → canvas 750x1333, letterboxed, touch-action none |
| T4 | S6, S7 | inline | done | RED: 4 new test files failed (no modules); GREEN: input 7 + cat 6 tests; browser: mouse over left bar moves cat left, ArrowRight moves it right |
| T5 | S6, S8, S9 | inline | done | GREEN: collision 5 + game 6 tests; browser: score reached 20 catching boxes |
| T6 | S10, S11, S14 | inline | done | RED: items/difficulty files failed (no module); GREEN: items 4 + difficulty 4 tests |
| T7 | S10, S12, S13, S16 | inline | done | RED: 17 game tests failed; GREEN: game 19 tests; browser: 58 s simulated run ended with 0 lives, score 190 |
| T8 | S10, S15 | inline | done | GREEN: storage 6 tests; browser: localStorage catCatch.highScore = 190, "New record!" shown, tap restarts |
| T9 | S17 | inline | done | RED: scenes/ui/settings files failed (no module); GREEN: scenes 5 + ui 6 + settings 6 tests |
| T11 | S21 | inline | done | 9f52351 cat sheet + CREDITS.md; RED: sprites file failed + 3 cat facing tests; GREEN: 105 tests; browser: all 7 item sprites, walking/standing cat with facing, sleeping cat on title, frightened cat on game over |
| T12 | S22 | inline | done | RED: audio file failed + 5 game event + 8 sound-flow tests; a burst-after-gap test failed with 364 notes, then fixed; GREEN: 132 tests; browser: real click unlocks Web Audio, 9 sounds + music schedule with no errors (not listened to) |
| T13 | S23 | inline | done | RED: effects file failed + 5 game tests; GREEN: 141 tests; browser (audio kept locked): "+100" and "+1 life" pop-ups drawn, shake 0.27 s after a cucumber |
| T10 | S18, S19, S20 | inline | done | RED: flow file failed; GREEN: flow 16 tests (first run caught an Object.assign getter bug); browser: title, hint, pause, game over (New record!), settings with reset confirmation all rendered |

## Log

- L1 (2026-12-04): "Sí, continua con el milestone 1" (user accepted the default open decisions: vanilla Canvas + Vite, plain JavaScript, English UI, GitHub Pages).
- L2 (2026-12-04): Milestone 1 done. Tests 13/13 pass, build OK, checked in browser at desktop and 375x812 mobile. Engram mirror pending (memory tool unavailable this session). Next: milestone 2, core loop with boxes (input module, one falling item, collision, score).
- L3 (2026-12-05): "Empieza con el milestone 2". Done on branch feat/core-loop: tests 37/37, build OK, browser check with mouse and keyboard. Pointer events listen on window so the side bars also steer (touch-action none on body). Cat follow speed set to 900 px/s (design doc gave no number). Object pooling deferred to milestone 3. Real-phone touch test still pending. Next: milestone 3, rules (7 item types, lives, combo, invulnerability, difficulty curve, game over, high score).
- L4 (2026-12-05): "Start milestone 3". Done on branch feat/rules: tests 63/63, build OK. Choices made where the doc gave no number: big fish falls 1.3x, magnet pull 360 px/s, bad items caught while invulnerable are consumed without penalty, power-ups keep a fixed 1% each as bad share rises (fish share shrinks), only missed fish break the combo. Added a dev-only `window.__catCatch` hook (step frames by hand) because the hidden preview pane pauses the game; verified it is stripped from the production build. Next: milestone 4, screens (title, pause, game over, settings, scene manager).
- L5 (2026-12-05): "Start milestone 4". Done on branch feat/screens: tests 96/96, build OK. src/app.js wires shared state and the 5 scenes with no DOM, so the whole flow is unit tested. Own choices: pause button top-right with hearts to its left; Space also resumes; Escape leaves game over and settings; reset confirmation lasts 3 s; settings toggles only persist values (audio and vibration arrive in milestone 5); credits text points to CREDITS.md (file not created yet). Next: milestone 5, juice (sprites, animations, sound, music, effects).
- L6 (2026-12-05): "Prefiero pack pixel art. Puede ser el gato de cuerpo completo o solo la cabeza, presenta opciones" → "Zeenaz CC0 cat" → "Yes, download it" → "Yes, draw them". Branch feat/juice. Item sprites are original 16 px art generated by tools/draw_items.py (Pillow). ITEM.size changed 40 → 48 (exact 3x pixels); cat drawn 64 x 64 (4x) with its 64 x 48 hitbox unchanged. Images load in the background with placeholder fallback; paths use import.meta.env.BASE_URL for GitHub Pages. Still to do in milestone 5: sound, music, score pop-ups, screen shake, vibration.
- L7 (2026-12-05): "Yes, add sound". Sounds and music are synthesized with Web Audio (src/audio): 9 effects, a 32-step chiptune loop, effects and music toggles, ±5% pitch on catch, 50 ms vibration on hurt. Own choices: a new record plays the fanfare instead of the game over phrase; music plays on title, settings and play, stops on pause and game over. Still to do in milestone 5: score pop-ups and screen shake.
- L8 (2026-12-05): "Yes, finish it". Mid-turn: "Me dejaste sonando la musica, quitala" → music stopped and preview closed; browser checks now keep audio locked. Pop-ups (points incl. combo, "Magnet!", "+1 life") rise 40 px over 0.8 s; screen shake 0.3 s, 6 px, world only (HUD still). Milestone 5 complete. Next: milestone 6, ship (PWA manifest + service worker, icons, real-phone test, deploy to GitHub Pages).
