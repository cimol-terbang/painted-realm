# Recipes

Every function in `painterly-library.js`. If it is not listed here, it does
not exist. Do not invent calls.

## State and constants

- `PAL` - palette object, see `style-bible.md`
- `WORLD` - `{w: 2600, h: 1700}` default world size
- Shared state set by generation: `seed`, `R`, `ground`, `objects`,
  `pathPts`, `pond`, `housePos`, `time`
- `DRAW` - map from object type to draw function:
  `tree, pine, bush, rock, lamp, crate, barrel, fence, house, palm, hut,
  dock, boat, shells, mushrooms, fern, log, stump, bridge, cliff, snowpine, snowman, cabin, cactus, tent, bones, townhouse, fountain, stall, swamptree, reeds, lily, crystal, stalagmite, torch, chest, deadtree, basalt, waterfall, windmill, lighthouse, well, campfire, scarecrow, haybale, beehive, torii, statue, bench, mailbox, fruittree, cropplot`

## Helpers

- `mulberry(a)` returns a seeded random function
- `rr(a, b)` random in range using `R`; `pick(arr)` random element using `R`
- `ellipse(c, x, y, rx, ry, fill)` filled ellipse
- `blob(c, x, y, rx, ry, wobble, phase)` wobbly closed path, caller fills
- `shadow(c, x, y, rx, ry, alpha)` soft contact shadow
- `smoothLine(c, pts)` smooth curve path through points, caller strokes
- `samplePath(pts)` sampled points along segments, for distance checks
- `dist2(x1, y1, x2, y2)` squared distance

## Ground

- `makeGround()` paints the village ground into the global `ground` canvas
  and sets `pathPts`. Requires `R` seeded first.
- `paintPatch(c, x, y, w, h, type, seed)` paints one material:
  `grass`, `dirt`, `sand`, `water`, or `stone`
- `paintRoad(c, segs, width, seed, style)` layered road strokes; `segs` is
  an array of point arrays sharing junction points. Styles: `dirt`
  (default), `stone` cobbles, `sand`, `trail` faint forest path, `snow`
  packed snow, `plank` boardwalk
- `paintBeachGround(c, w, h, seed)` grass, sand band, shoreline, sea
- `beachShoreX(y, h, base)` shoreline x at a given y
- `paintForestGround(c, w, h, seed)` dark forest floor, clearing, path
- `paintRiver(c, pts, width, seed)` layered river with banks and stones
- `paintSnowGround(c, w, h, seed)` snowfield, frozen lake, path
- `snowPath(w, h)` the snow path control points, top edge to bottom
- `paintDesertGround(c, w, h, seed)` dunes, oasis, sand path
- `desertPath(w, h)` the desert path control points, top edge to bottom
- `paintTownGround(c, w, h, seed)` grass, stone crossroads, cobble plaza
- `townRoads(w, h)` the town crossroads control points
- `paintSwampGround(c, w, h, seed)` murky pools, plank path
- `swampPath(w, h)`, `swampPools(w, h)` swamp path and pool shapes
- `paintCaveGround(c, w, h, seed)` dark cracked stone, stone path
- `cavePath(w, h)` the cave path control points
- `paintVolcanoGround(c, w, h, seed)` ash ground, lava river, stone path
- `volcanoPath(w, h)`, `lavaRiver(w, h)` volcano path and lava shapes
- `drawLava(c, w, h, t)` animated lava glow overlay
- `paintPlateau(c, x, y, rx, ry, seed)` raised ground with contour
  terraces; paint before rivers and objects so height reads first
- `forestPath(w, h)` the forest path control points, top edge to bottom

## Placement and validation

- `freeSpot(x, y, pad)` true when a point clears road, pond, house, spawn
- `canopyBlobs(s)` seeded canopy blob layout for a leaf tree of size `s`
- `generateObjects(seed)` placed village objects: house, trees, pines,
  bushes, rocks, lamps beside roads, crates, barrel, fences
- `generateForestObjects(seed, w, h)` dense edge tree walls, scattered
  trees, bushes, rocks, ferns, mushrooms, logs, stumps, path and clearing
  kept clear
- `generateSnowObjects(seed, w, h)` cabin, snow pines, rocks, bushes,
  stumps, snowmen, path and frozen lake kept clear
- `generateDesertObjects(seed, w, h)` tent, oasis palms, cacti, rocks,
  bushes, bones, cliffs, path and oasis kept clear
- `generateTownObjects(seed, w, h)` fountain, houses and stalls in seeded
  slots, roadside lamps, trees, bushes, crates, barrels
- `generateSwampObjects(seed, w, h)` mossy trees, reeds and lilies at the
  pools, mushrooms, ferns, logs, rocks
- `generateCaveObjects(seed, w, h)` chests, stalagmites, crystals, rocks,
  mushrooms, path torches
- `generateVolcanoObjects(seed, w, h)` basalt columns, dead trees, rocks,
  bones, crystals, lava kept clear
- `validateWorld({objects, pathPts, pond, housePos, spawn})` village checks
- `validateBeach({objects, w, h, spawn})` beach checks: land objects out of
  sea, boats on water, dock reaches sea, entrance road clear, spawn clear,
  objects in bounds
- `validateForest({objects, w, h, spawn})` forest checks: canopies off path,
  clearing clear, spawn and exit clear, tree density balanced, in bounds
- `validateSnow({objects, w, h, spawn})` snow checks: canopies off path,
  objects out of frozen lake, spawn clear, density balanced, in bounds
- `validateDesert({objects, w, h, spawn})` desert checks: objects off path
  and out of oasis, spawn clear, in bounds
- `validateTown({objects, w, h, spawn})` town checks: objects off roads,
  plaza clear, houses standing, spawn clear, in bounds
- `validateSwamp({objects, w, h, spawn})` swamp checks: canopies off path,
  land objects out of pools, spawn clear, in bounds
- `validateCave({objects, w, h, spawn})` cave checks: objects off path,
  spawn clear, in bounds
- `validateVolcano({objects, w, h, spawn})` volcano checks: objects off
  path and out of lava, spawn clear, in bounds
- All validators return an array of `{name, ok, value}` checks

## Object recipes

All take `(c, o)` where `o` has at least `x, y` and usually `s` (size) and
`seed`. Draw with the object's base at `o.y`; sort by `o.y` for depth.
Leaf tree, pine, palm, boat, lamp, house smoke, and portal animate from the
global `time`; the seed sets each object's phase so motion is not in unison.

- `drawTree` leaf tree, uses `o.blobs` from `canopyBlobs`, `o.apples`
- `drawPine` four-layer pine
- `drawBush` seeded bush
- `drawRock` three-facet rock, seeded silhouette
- `drawLamp` street lamp with pulsing glow, uses global `time`, `o.ph`
- `drawCrate`, `drawBarrel` wooden props
- `drawFence` from `o.x, o.y` to `o.x2, o.y2`
- `drawHouse` plaster house, terracotta roof, chimney smoke uses `time`
- `drawPalm` curved palm with fronds and coconuts
- `drawBeachHut` stilt hut with thatch roof
- `drawDock` plank dock, uses `o.w`, `o.d`
- `drawBoat` sail boat, uses `o.s`
- `drawShells` shells and starfish cluster
- `drawMushrooms` seeded mushroom cluster
- `drawFern` seeded fern fronds
- `drawLog` fallen mossy log with growth rings
- `drawStump` cut stump with growth rings
- `drawBridge` arched plank bridge, `o.w`, `o.d`, `o.dir` (`'v'` vertical)
- `drawCliff` seeded rock cliff face with grassy top
- `drawSnowPine` snow-capped pine, sways like the pine
- `drawSnowman` snowman with scarf and carrot nose
- `drawCabin` log cabin with snow roof and chimney smoke
- `drawCactus` seeded saguaro with flower
- `drawTent` striped desert tent with flag
- `drawBones` ribcage and skull
- `drawTownHouse` seeded wall and roof colors, flower boxes
- `drawFountain` animated plaza fountain
- `drawStall` striped market stall with goods
- `drawSwampTree` mossy twisted tree with hanging moss
- `drawReeds` swaying cattail reeds
- `drawLily` lily pad with flower
- `drawCrystal` glowing seeded crystal cluster
- `drawStalagmite` cave rock spikes
- `drawTorch` flickering path torch
- `drawChest` treasure chest
- `drawDeadTree` bare ash tree
- `drawBasalt` basalt columns
- `drawWaterfall` animated falls into a pool
- `drawWindmill` turning windmill
- `drawLighthouse` striped lighthouse with glow
- `drawWell` stone well with bucket
- `drawCampfire` flickering campfire with smoke
- `drawScarecrow` straw scarecrow
- `drawHayBale` rolled hay bale
- `drawBeehive` hive with orbiting bees
- `drawTorii` red torii gate
- `drawStatue` mossy stone statue
- `drawBench` park bench
- `drawMailbox` mailbox with flag and letter
- `drawFruitTree` leaf tree with seeded fruit
- `drawCropPlot` farm plot, `o.stage` 0 seeds, 1 sprouts, 2 grown, 3 harvest

## Markers

- `drawPortal(c, x, y, t)` pure glowing portal, no frame. Reserve for
  dungeons and other worlds, not ordinary zone travel.
- `drawWaves(c, w, h, t)` animated foam overlay for the beach, drawn per
  frame over the static ground before objects
- `drawPond(c, t)` animated ripple overlay for the village pond
- `drawSignpost(c, x, y, label, dir)` direction sign; `dir` is `1` or `-1`.
  Use at road exits between zones.

## Sky

- `skyIslands(w, h)` and `skyBridges(w, h)` shared island and bridge shapes
  for the painter, generator, and project collision
- `paintSkyGround(c, w, h, seed)` cloud sea, rainbow, floating islands with
  rock undersides, and plank bridges between them
- `drawSkyTree` pink blossom tree with falling petals, registered as `skytree`
- `generateSkyObjects(seed, w, h)` and `validateSky(data)`

## Interior

- `paintRoom(c, w, h, seed)` wooden floor, back wall with windows, and a
  door at the south edge; returns the room bounds and door position
- `drawRug`, `drawBed`, `drawTable`, `drawChair`, `drawBookshelf`,
  `drawFireplace`, `drawPlantPot` furniture recipes, registered in `DRAW`
  as `rug`, `bed`, `table`, `chair`, `bookshelf`, `fireplace`, `plantpot`

## Weather and time

- `drawDayNight(c, w, h, phase)` screen-space tint: phase 0 dawn, .25
  noon, .5 dusk, .75 midnight, with stars and moon at night
- `drawWeather(c, w, h, t, kind)` screen-space particles: `rain`, `snow`,
  `fog`, `petals`, `fireflies`, `ash`, or `clear`

## Feature detection

- `detectWater(kind, x, y, w, h)` returns the water zone at a point:
  `pond`, `sea`, `river`, `oasis`, `frozen-lake`, `fountain`, `swamp-pool`,
  `lava`, or `null`. Projects use it for fishing, swimming, and hazards.
- `detectFeature(kind, x, y, objects, w, h)` checks water first, then the
  nearest object type within 90 units, or `null`.

- `generateBeachObjects(seed, w, h)` beach hut, lighthouse, palms, rocks,
  shells, bushes, dock, and boat, clear of the entrance road
