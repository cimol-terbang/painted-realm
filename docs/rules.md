# Rules

Rules learned from building and testing. Each one exists because breaking it
produced a visible failure.

## Placement

- Nothing stands on a road. Road half-width is about 76 world units; placed
  objects keep at least 100 units from every road point. For trees the
  clearance is measured from the canopy edge, not the trunk: a trunk 150
  units from a road still hangs its canopy over it. Forest trees keep
  225 units or more from the path. Lamps sit beside the
  road at 100 to 175 units, searched around a road anchor, never placed by
  hand-guessed coordinates.
- Nothing stands in a pond or the sea, except docks and boats.
- Nothing overlaps the house footprint or blocks its door.
- Spawn is clear of colliders by at least 95 units.
- Scatter respects a minimum spacing so canopies do not merge into one blob,
  and density stays balanced across the map. The validator checks this.

## Roads and continuity

- Roads meet at one exact junction point. Stroke every segment per layer
  (edge layer for all segments, then main, then centre) so no dark edge cuts
  across the intersection.
- Pebbles and detail on roads use earthy colors only. Colored speckles read
  as confetti.
- A waterfall needs a real source and real height: an upper stream on a
  `paintPlateau` terrace feeding a source pool at the cliff top, falling
  to lower water. Water never appears from bare rock.
- Road material follows the biome: dirt in the village, sand at the beach,
  a faint trail in the forest, packed snow in the snow biome. Stone and
  plank roads are for towns, docks, and bridges.
- A road that leaves the map continues on the next map with the same material
  and direction. The player arrives on that road, facing along it.
- Zone transitions happen by walking off the map edge on the road, with a
  short fade and a signpost naming the destination. Portals feel forced
  for ordinary travel; reserve them for dungeons and other worlds.

## Generation

- Everything seeded is deterministic: same seed, same map. Use `mulberry`.
- Every recipe is seed-aware. Same recipe, different seed, same family
  resemblance, never identical clones and never a different style.
- Validate every generated map with `validateWorld`. On failure, regenerate
  with the next seed, up to a small retry limit.
- Test at least three seeds before calling a recipe or biome done.

## Product

- No proof text in the product. UI shows names and values only, never
  implementation justifications, source labels, or explanatory captions.
- English diction in project files, UI, labels, and comments.
- Games force landscape. Auto-landscape (rotating the whole game view in
  portrait, with remapped touch coordinates) is acceptable when the project
  asks for it. Never stretch or squash the view.
- Fixed render quality. No adaptive quality switching.
- Animation is time formulas, never frame assets. Keep amplitude small and
  phase per object from its seed, so a forest sways like wind, not in unison.
  Animated overlays such as shoreline foam draw per frame over the static
  ground; the ground itself is never repainted for animation.
- The ground is painted once and blitted. Props are drawn per frame sorted
  by `y`. Do not repaint static ground or re-scatter static detail per frame.
- View culling margins must exceed the tallest and widest recipe. A tree
  base is culled by its `y`, but its canopy reaches hundreds of units above
  the base; a small bottom margin makes whole trees pop in late at the
  screen edge. Use margins of at least 520 below, 700 above, 420 sideways.

## Library versus project

- The library owns palette, recipes, placement rules, biome composition, and
  the validator.
- The project owns map list, transitions, spawn logic, enemies, combat, UI,
  and saving.
- The library hands over ground, objects, colliders, spawn, and road exits.
  The project decides where an exit leads.
