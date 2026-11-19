# Campaign validation record — 2026-11-19

Built in E:/Dev/Games/Blue Balls on codex/campaign-enhancements. Local commit authorised by the owner; no push requested.

## Functional checks

The expanded qa/check.js tests paired natural spawns, removed zigzags, big ball size/health, all six red projectile ranks and delayed hits, all 40 natural level quotas/clears, ten stage transitions, the level-40 win, one payout, completion persistence across reload, Expert shield/pulse boundaries, shield segments, Store purchases, save migration and the existing traitor/weapon-variant rules. See latest-check.log and latest-reduced-check.log for the final runs.

Desktop and 390x844 touch emulation were inspected. All five new scenes render; the White House is drawn from geometry and remains visible on low/off graphics and after winning. The packed single-file build was opened in Chrome and its ten stages/finale queried successfully. The Android build exits successfully; package bytes are checked against index.html.

## Difficulty probes

Seeded, accelerated simulation at 180 Hz; aim every fourth frame, no dodging/pulses, normal shields, shield/fire-rate/damage perk priority. These are logic probes, not real-time human trials or GPU benchmarks. Non-simulation timers and incidental RAF work mean seeds do not guarantee bit-for-bit identical repetitions.

| Case | Runs | Wins | Median level reached |
|---|---:|---:|---:|
| Original Expert | 10 | 0 | 20.0 |
| New Expert | 10 | 0 | 9.0 |
| New Expert, permanent upgrades | 10 | 0 | 19.5 |
| Intermediate pilot | 3 | 3 | 40 |
| Hard pilot | 3 | 0 | 25 |

The new unupgraded Expert's median (9) is less than half the old Expert baseline (20); the fully upgraded Expert median (19.5) is also below that baseline. No Expert probe won, even with permanent combat upgrades. The owned probe equips Recycler, not an optimally played Store variant. Whether a practiced human can win is deliberately left for real play.

Some draft tuning targets were not met: the three-run Hard pilot gets farther than the proposed old-Expert ±3 target, and the Intermediate pilot wins all three, above the proposed 50% ceiling. Those are visible deviations from designer-chosen draft thresholds, not failed gameplay assertions. Beginner remains untouched by late armour. Intermediate armour begins only after level 20. The primary requested Expert difficulty is substantially increased; exact human difficulty remains unverified.

## Performance boundary

campaign-perf.json records an earlier full 40-level real-GPU, FX-ultra, sound-running run before final armour tuning. Its p99 frame gaps stayed below 8 ms; sampled rolling CPU cost peaked at 1.02 ms. This slightly exceeds the draft under-1-ms CPU threshold. campaign-perf-release.json is the follow-up run on the final Expert mechanics; review focus interruptions before treating timing as a benchmark. Per-level CPU fields sample the final rolling 120 frames, not an entire-level mean.

## Device boundary

APK builds and signature verification pass; a physical Android phone was not used. Emulated touch layout is not physical touch/performance validation. The earlier quiet-section slowdown report is still separate and is not claimed fixed by this work.


Final measurement: Final Expert mechanics, real GPU, FX ultra, sound running @0.27: sampled 40 levels through 40; max level p99 8.2 ms; max reported rolling CPU average 0.97 ms; 0 page errors. A focus interruption invalidates this as an uninterrupted difficulty/performance certification. The run was manually ended at level 40 after its timing samples were collected; it does not prove a victory. The functional gate separately proves victory and payout. No full-campaign FPS guarantee is claimed.
