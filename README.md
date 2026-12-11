# Ceramic Theodolite

A small, self-contained HTML5 Canvas game about the precision and judgment of
ceramic firing. Start from the animated kiln main menu, learn to aim a
theodolite in the two-target Beginner's Kiln, then fire vessels across the
unlocked chambers.

## Run

Open `index.html` in a modern browser. The game has no build step or external
JavaScript dependencies.

## Main menu

- **Play game**: start Level 1, The Beginner's Kiln.
- **Level selection**: choose an unlocked chamber; completing a level unlocks
  the next one.
- **Instructions**: review the firing objective and controls.
- **Sound**: toggle synthesized interface and firing sounds.
- **Exit**: try to close the tab; browsers that block this action explain how
  to close it manually.

## Controls

- **Left / Right**: adjust the theodolite angle or aiming scope
- **1 / 2 / 3**: select celadon, iron ash, or cobalt glaze
- **Up / Down**: add fuel or vent the kiln; press again to return to steady cooling
- **Space**: lock a kiln target or fire the active vessel
- **R**: restart the current level

The on-screen controls are also usable by mouse, touch, and keyboard focus.

## Level mechanics

- **Level 1 — The Beginner's Kiln**: align and lock two targets within the
  aiming tolerance to earn an accuracy score.
- **Level 2 — Ember Gallery**: fire all three vessels before thermal cracks
  reach the kiln supports. The warning begins as the crack meter fills; restart
  the level to reset the hazard.

