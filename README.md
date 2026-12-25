# Painted Realm

A painterly 2D map library for browser games. No image files, no tiles, no
build step, no dependencies. Every asset is a parametric drawing recipe in
plain JavaScript, and the ground is painted whole as one continuous canvas.

- **Seeded**: the same seed always produces the same map; a new seed varies
  trees, roofs, flowers, and placement inside one fixed style.
- **AI-native**: `AGENTS.md` is the entry point for AI agents, with a
  required workflow, exact recipe signatures, and rules learned from real
  failures.
- **Validated**: every biome ships a validator that checks generated maps
  before they reach the player.

## Quick start

Open `catalog.html` in a browser to see every recipe drawn live. Press
**New Seed** to redraw the whole catalog from another seed.

Use the library in a page:

```html
<canvas id="game" width="1280" height="800"></canvas>
<script src="painterly-library.js"></script>
<script>
  const ctx = document.getElementById('game').getContext('2d');

  seed = 61916;
  R = mulberry(seed);

  makeGround();                       // village ground, painted once
  objects = generateObjects(seed);    // placed props and vegetation

  const report = validateWorld({ objects, pathPts, pond, housePos,
                                 spawn: [1250, 1400] });
  if (report.some(r => !r.ok)) throw new Error('invalid map');

  ctx.drawImage(ground, 0, 0);
  for (const o of objects.sort((a, b) => a.y - b.y)) DRAW[o.type](ctx, o);
</script>
```

## How it renders

| Layer | When | How |
| --- | --- | --- |
| Ground | Once per map | Painted whole into an offscreen canvas: grass, roads as thick brush strokes along smooth curves, shorelines as soft blobs |
| Objects | Every frame | Recipe functions drawn sorted by `y` for depth, culled outside the camera |
| Animation | Every frame | Time formulas, not frames: swaying canopies, waves, pond ripples, waterfall flow, lava glow |
| Weather and time | Every frame | Screen-space overlays: `drawWeather`, `drawDayNight` |

The ground is never repainted per frame. Animation is sine math on objects
that are already being drawn, so it costs almost nothing.

## Biomes

| Biome | Ground painter | Generator | Validator |
| --- | --- | --- | --- |
| Village | `makeGround` | `generateObjects` | `validateWorld` |
| Beach | `paintBeachGround` | `generateBeachObjects` | `validateBeach` |
| Forest | `paintForestGround` | `generateForestObjects` | `validateForest` |
| Snow | `paintSnowGround` | `generateSnowObjects` | `validateSnow` |
| Desert | `paintDesertGround` | `generateDesertObjects` | `validateDesert` |
| Town | `paintTownGround` | `generateTownObjects` | `validateTown` |
| Swamp | `paintSwampGround` | `generateSwampObjects` | `validateSwamp` |
| Cave | `paintCaveGround` | `generateCaveObjects` | `validateCave` |
| Volcano | `paintVolcanoGround` | `generateVolcanoObjects` | `validateVolcano` |
| Sky | `paintSkyGround` | `generateSkyObjects` | `validateSky` |
| Interior | `paintRoom` | project-placed furniture | room bounds |

Zones connect by road exits at the map edge with signposts. The pure portal
recipe is reserved for dungeons and other worlds, such as the sky islands.

## Systems

- **Roads**: `paintRoad(c, segments, width, seed, style)` with six
  materials, `dirt`, `stone`, `sand`, `trail`, `snow`, `plank`. Junctions
  are drawn as one union, layer by layer, so no seam cuts the crossing.
- **Elevation**: `paintPlateau` raises ground in contour terraces. A
  waterfall needs a real source and real height: an upper stream on a
  plateau, a source pool at the cliff top, falling to lower water.
- **Weather**: `drawWeather(c, w, h, t, kind)` with `rain`, `snow`, `fog`,
  `petals`, `fireflies`, `ash`, `clear`.
- **Time**: `drawDayNight(c, w, h, phase)`, phase `0` dawn, `.25` noon,
  `.5` dusk, `.75` midnight, with stars and a crescent moon.
- **Feature detection**: `detectWater(kind, x, y, w, h)` returns `pond`,
  `sea`, `river`, `oasis`, `frozen-lake`, `fountain`, `swamp-pool`, `lava`,
  or `null`; `detectFeature` adds the nearest object type. Projects use
  these for fishing, hazards, and interaction prompts.
- **Placement rules**: lamps stand roadside, never on the road; tree
  clearance is measured from the canopy edge, not the trunk; door fronts
  stay clear. Full list in `docs/rules.md`.

## Using it with an AI

Hand this repository to an AI agent and ask for a map:

> Read this repository, then build me a beach map with three boats and a
> portal at the south edge.

The agent starts at `AGENTS.md`, reads the style bible, recipe signatures,
rules, and biome composition in order, generates, validates on several
seeds, and checks new recipes visually in the catalog. If the agent cannot
view images, it is instructed to say so and ask for a screenshot.

## Library boundary

Painted Realm draws the world and answers questions about it. NPCs, dialog,
shops, combat, inventory, and save data belong to the project using the
library, not to the library itself.

## Repository structure

```text
AGENTS.md                 entry point and required workflow for AI agents
painterly-library.js      palette, recipes, placement, validators
catalog.html              visual catalog of every recipe, seed variations
docs/
  style-bible.md          palette, light, rendering rules
  recipes.md              every recipe and its exact signature
  rules.md                placement, road, continuity, product rules
  biomes.md               composition of all ten biomes
examples/
  minimal.html            smallest working scene
  beach-three-boats-two-portals.html
                          prompt test scene
```

## License

Released into the public domain under the [Unlicense](LICENSE). Copy it,
change it, sell it, ship it in a game. No attribution required.
