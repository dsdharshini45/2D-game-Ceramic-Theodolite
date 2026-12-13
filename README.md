# Ceramic Theodolite

A small, self-contained HTML5 Canvas game about the precision and judgment of
ceramic firing. Start from the animated kiln main menu, learn to aim a
theodolite in the multi-target Beginner's Kiln, then fire vessels across the
unlocked chambers.

## Run

Open `index.html` in a modern browser. The game has no build step or external
JavaScript dependencies.

## Main menu

- **Play game**: start Level 1, The Beginner's Kiln.
- **Level selection**: choose an unlocked chamber; completing a level unlocks
  the next one.
- **Instructions**: review the chamber objectives and controls.
- **Sound**: enable or mute the original ambient soundtrack and synthesized
  interface/gameplay effects. Audio starts only after you press the toggle.
- **Exit**: try to close the tab; browsers that block this action explain how
  to close it manually.

## Controls

- **Left / Right**: adjust the theodolite angle or aiming scope
- **1 / 2 / 3**: select celadon, iron ash, or cobalt glaze
- **Up / Down**: add fuel or vent the kiln; press again to return to steady cooling
- **A / D**: move the Level 2, 3, or 6 kiln scout across supported platforms and viaducts
- **Space**: lock an anchor/target or fire the active vessel
- **R**: restart the current level

The on-screen controls are also usable by mouse, touch, and keyboard focus.
On smaller screens the console moves below the kiln and touch targets grow for
easier play. Route levels have touch-friendly scout movement buttons. Aiming
buttons fine-tune by 0.1°; route-level sliders support 0.01° precision for
accurate anchor scoring. The scope eases toward the selected angle, and the
readout shows hundredths on route levels. Live indicators show when the active
target is near or within its firing tolerance.

## Level mechanics

- **Level 1 — The Beginner's Kiln**: plan a clear route and align four elevated
  targets in A → B → C → D order. Sliding barriers move smoothly across the
  chamber, while ember vents cycle through stable, charging, and active states.
  The scope, target checklist, and console warning indicate blocked sight lines
  so you can time a clear shot and earn an accuracy score.
- **Level 2 — Cracked Chamber**: aim at anchors A → B and C → D to construct
  two laser viaducts over thermal chasms. Follow the live alignment feedback
  and wait for the green signal before locking a node. Walk the kiln scout to
  the exit; unsupported gaps stop movement. Thermal cracks advance through
  three stages, accelerating from ×1.00 to ×1.50; the warning begins at 36
  thermal-progress units and the chamber breaches at 60. Earn points for
  accurate anchors and completed viaducts, plus an exit-time bonus. Victory
  unlocks Level 3; retry resets the route, score, and hazard.
- **Level 3 — Cobalt Crossing**: align six anchors in order (A → B, C → D,
  E → F) to build three bridges across the cobalt vault. Guide the scout to
  the exit before collapse; the tighter timer accelerates through three
  stages. Accurate anchors, completed bridges, and a fast escape award up to
  1,050 points. Victory unlocks Level 4; retry resets the route and timer.
- **Level 4 — Pendulum Foundry**: fire five vessels with the correct bearing,
  glaze, and heat while two moving gates cross the laser sight line. Stay
  within 3° and wait for a clear window; gate collisions prevent firing. Aim
  and heat precision score up to 1,000 points. Victory plays a celebration
  and unlocks Level 5.
- **Level 5 — Ashen Kiln**: fire the ash-glazed vessels through narrow heat
  bands to unlock the final chamber.
- **Level 6 — Grand Kiln**: solve six laser alignments in A → B, C → D, E → F
  order to build three glowing spans across deep chasms. Sweeping golden gates
  block the laser and must be timed around; periodic fog banks veil the nodes,
  while the alignment console stays reliable. Gate and fog warnings signal
  when to wait or proceed. Guide the scout to the crown before the 72-second
  eruption timer expires. Precise anchors, built spans, and a fast escape
  award up to 1,690 points and trigger the grand finale.

