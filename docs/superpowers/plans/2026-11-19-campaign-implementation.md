# Campaign implementation and review plan

User authorised completion on 2026-11-19. Branch: codex/campaign-enhancements. Local commit authorised by the owner; no push requested.

1. Gameplay: change index.html firing to delayed red projectiles, retain kill-source payment, replace clusters/zigzags with pairs, add big balls, improve bounded fragments, halve prices, enlarge upgrades, show shield segments. Update qa/harness.html expectations; verify damage only on arrival and save compatibility.
2. Campaign: add the 40-level win through gameover/onRunEnd, once-only victory payout and persisted completion marks. Extend tier pressure and Expert refill limits. Test real level spawns/clears, all stages, no level 41, restart and refill boundaries.
3. Scenery: extend REGION I with five palettes and prebuilt set pieces. Draw White House geometry in code. Verify every new stage at FX off/low/high, reduced motion, mobile and packed output; inspect screenshots.
4. Package: run standard/reduced-motion gates, real GPU performance run, build packed HTML/ZIP and attempt Android build. Review diff, update README and QA evidence. Report measured evidence and remaining human/device checks.
