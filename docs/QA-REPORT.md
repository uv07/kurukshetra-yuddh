# QA report — Kurukshetra Yuddh v0.1

Method: *test-playable-web-games* (mengto/skills): a player-journey test matrix across devices, repeatable test states reached through the `?qa=` route, an on-screen/state check after every action, console and performance checks, and evidence screenshots in `shots/qa/`.

Run it yourself: `python3 tools/qa.py` (needs Playwright + Chromium).

## Result: 57 / 57 checks pass

| Area | Devices | Checks |
|---|---|---|
| Launch, select, round intro | Desktop 1280×720 | D1–D3 |
| Move, jump, punch, kick, grab, sweep, weapon strike, combo, arrows, block | Desktop keyboard | D4–D13 |
| All 14 finishers play and deal full damage; blocked finisher deals 0 | Desktop | D14, D15 |
| KO → round 2, victory, rematch, defeat, timer expiry | Desktop | D16–D20 |
| Pause/resume, auto-pause on app switch, mute, gallery, help, saved settings | Desktop | D21–D25 |
| Performance smoke, console errors | Desktop | D26, D27 |
| Title/select fit, touch controls, joystick + 2-finger input, no stuck keys, **no zoom/scroll on double-tap or pinch**, ASTRA button, pause by tap, watermark placement, console | Android 915×412, iPhone 844×390, small 740×360 (landscape, touch) | T1–T9 each |
| "Turn sideways" prompt | Portrait 390×844 | P1 |
| Reduced-motion setting | Desktop | R1 |

## Issues found and fixed in this pass

| # | Severity | Device | Issue | Fix |
|---|---|---|---|---|
| 1 | Major | Mobile Chrome | Repeated taps on the controls triggered browser double-tap zoom, cropping the arena | `touch-action:none`, gesture/double-tap/pinch blockers, `viewport-fit=cover`, viewport-locked layout, fullscreen + landscape lock, installable app manifest |
| 2 | Major | Phones (landscape) | **Fight!** button was off-screen on fighter select | Compact layout for short screens; action buttons stick to the bottom |
| 3 | Major | Phones | Touch buttons covered the fighters and the Uv mark | Controls moved to screen edges / safe areas; mark moves to the top on touch |
| 4 | Major | All (worst on low-end) | 5 finishers rendered 5–12× slower than real time (Sahadeva, Duryodhana, Yudhishthira, Dushasana, Ghatotkacha) | Canvas CSS filters replaced by cached colour-wash tinting → all at ~real time |
| 5 | Minor | Mobile | A finger sliding off a button could leave a move held | Pointer capture + release on `lostpointercapture`, blur and app switch |
| 6 | Minor | Mobile | Pause/mute buttons overlapped the finisher title | Hidden while a finisher plays |

## Not covered here (needs a real device)
- Real-GPU frame rate on a low-end Android phone.
- iOS Safari fullscreen (iOS has no fullscreen API for pages: use **Add to Home Screen**).
- Audio output and vibration feel.

## Pass 2 — controls parity with Sansad Showdown (Craft Anything, clean room)
Studied by playing fightkaro.com as a guest and from its public How-to-play/FAQ pages (no code or assets used).

**Bug:** at human speed only 3/12 keyboard moves came out. Causes: no input buffer, combos only chained on hit, J+K grab needed the same frame, fwd+P needed the direction first, no crouch attack.

**Fixes:** 0.3 s input buffer (presses during recovery / hitstun are kept); chains P-P-P, P-P-K, P-K-K, K-K and down+P→P/K on hit or miss; 75 ms leniency (direction or second button just after the press upgrades the move: fwd+P, down+K, J+K grab); new down+P low jab; buffered jump; COUNTER! (+25 %) when hitting a fighter mid-attack; war-cry and move-name speech bubbles; select-screen keys (←/→, ↑/↓, T, 1/2/3, Enter); pause menu Sound / Quit to select; joystick thresholds tuned.

**Result:** keyboard probe 12/12 (`tools/inputprobe.py`), touch probe 9/9, full matrix 57/57 (`tools/qa.py`).

## Pass 3 — Kick and Astra response time
Measured in game frames from the button press (`tools/latency.py`, 60 fps).

| Situation | Kick before | Kick after | Astra before | Astra after |
|---|---|---|---|---|
| Standing | starts 1 f, hits ~9 f | starts 1 f, **hits 4 f** | 1 f | 1 f |
| During own weapon strike | **lost** | 1 f | **lost** | 1 f |
| During own lunge kick | ~15 f | 1 f | ~12 f | 1 f |
| In the air | 1 f | 1 f | **lost** | 1 f |

Fixes: presses never expire while the fighter is busy; every grounded attack can cancel into the next after its hit frames; Astra cancels out of any attack and fires from the air; faster startup on all attacks (kick 0.12 s → 0.06 s); hit stagger 0.28 s → 0.2 s.
