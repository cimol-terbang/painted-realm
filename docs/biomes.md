# Biomes

A biome is a composition of existing recipes plus its own ground painting.
Adding a biome should not require changing the library foundation.

## Village

- Ground: `makeGround()` - grass, farm plot, pond, road network with one
  junction, reeds, flowers, grass tufts
- Objects: `generateObjects(seed)` - house, leaf trees, pines, bushes, rocks,
  lamps beside roads, crates, barrel, fences
- Roads leave the map to the south and east; the east road is the natural
  exit to the beach, marked with a `Beach` signpost
- Spawn on the south road, facing into the village
- Validate with `validateWorld` before use; regenerate with the next seed
  on failure, up to a small retry limit
- Known limitation: the village layout skeleton is fixed. House, pond,
  junction, garden, and exits are constants in the library; the seed varies
  dressing only, so two villages share one structure. Seeded layouts need
  house, pond, and junction chosen from safe zones, roads generated between
  them, and spawn, signposts, collision, and the validator reading one
  layout object instead of globals. Do not claim villages vary structurally
  until that exists.

## Beach

- Ground: `paintBeachGround(ctx, w, h, seed)` - grass, sand band, wet sand,
  foam lines, sea along one soft shoreline
- Entrance road painted with `paintRoad` from the west edge toward the hut
  and sand, so arrival continues the road from the previous map
- Objects: beach hut, palms on grass and sand, rocks near the shore, shells
  on sand, dock extending into the sea, boat on the water, bushes inland
- The sea blocks movement except on the dock. The dock rectangle is walkable.
- Exit west on the entrance road, marked with a `Village` signpost
- Arrival spawn just inside the west edge, on the road, facing east
- Validate with `validateBeach`; placement must keep palms, bushes, and
  rocks off the entrance road, not only out of the sea

## Forest

- Ground: `paintForestGround(ctx, w, h, seed)` - darker forest floor, leaf
  litter, dappled light, one sunlit clearing, a dirt path running top edge
  to bottom edge
- Objects: `generateForestObjects(seed, w, h)` - dense pine and leaf tree
  walls near the edges, scattered trees, bushes, rocks, ferns, mushrooms,
  fallen logs, stumps. Path and clearing stay clear.
- Entrance at the top edge on the path, exit at the bottom edge, both marked
  with signposts. In the reference game the village south road leads here.
- Arrival spawn just inside the top edge, on the path, facing south
- A river crosses the forest with `paintRiver`; the path crosses it on a
  `drawBridge` (`dir:'v'`), cliffs flank the banks. The river blocks
  movement except on the bridge deck.
- Validate with `validateForest` before use

## Snow

- Ground: `paintSnowGround(ctx, w, h, seed)` - muted snowfield, drifts, a
  frozen lake with ice cracks, a dirt path top edge to bottom edge
- Objects: `generateSnowObjects(seed, w, h)` - log cabin, snow pines,
  rocks, bushes, stumps, snowmen. Path and frozen lake stay clear.
- Entrance at the top edge on the path, marked with a signpost. In the
  reference game the forest path continues south into the snow.
- The frozen lake is walkable ice in the reference game; objects never
  stand on it.
- Validate with `validateSnow` before use

## Desert

- Ground: `paintDesertGround(ctx, w, h, seed)` - muted dunes, an oasis
  with palms around it, a sand path top edge to bottom edge
- Objects: `generateDesertObjects(seed, w, h)` - tent, oasis palms, cacti,
  rocks, bushes, bones, cliffs. Path and oasis water stay clear.
- Entrance at the top edge on the path, marked with a signpost. In the
  reference game the snow path continues south into the desert.
- Oasis water blocks movement in the reference game.
- Validate with `validateDesert` before use

## Town

- Ground: `paintTownGround(ctx, w, h, seed)` - grass, stone crossroads,
  a cobble plaza at the center
- Objects: `generateTownObjects(seed, w, h)` - animated fountain on the
  plaza, houses and market stalls in seeded slots, roadside lamps, trees,
  bushes, crates, barrels
- Entrance at the top edge on the main road, marked with a signpost. In
  the reference game the desert path continues south into the town.
- Houses and stalls block movement in the reference game; the fountain
  basin blocks its ellipse.
- Validate with `validateTown` before use

## Swamp

- Ground: `paintSwampGround(ctx, w, h, seed)` - dark wet grass, four murky
  pools, a plank path top edge to bottom edge
- Objects: `generateSwampObjects(seed, w, h)` - mossy trees, reeds and
  lilies at the pools, mushrooms, ferns, logs, rocks
- Pools block movement in the reference game; fishing works at the edge.
- Validate with `validateSwamp` before use

## Cave

- Ground: `paintCaveGround(ctx, w, h, seed)` - dark cracked stone, a stone
  path top edge to bottom edge
- Objects: `generateCaveObjects(seed, w, h)` - treasure chests,
  stalagmites, glowing crystals, rocks, mushrooms, path torches
- Entrance at the top edge on the path. In the reference game the swamp
  path continues south into the cave.
- Validate with `validateCave` before use

## Volcano

- Ground: `paintVolcanoGround(ctx, w, h, seed)` - ash ground, a lava river
  crossing the map, a stone path top edge to bottom edge. `drawLava`
  animates the glow per frame.
- Objects: `generateVolcanoObjects(seed, w, h)` - basalt columns, dead
  trees, rocks, bones, crystals. Lava stays clear.
- Lava blocks movement in the reference game except where the path
  crosses it.
- Validate with `validateVolcano` before use

## Sky

Floating islands over a cloud sea, reached by portal rather than a road.
Plank bridges join the islands; falling means the cloud sea is not
walkable. Pink blossom trees, crystals, a statue, and a chest on the far
island. The pure portal recipe belongs here and in dungeons, never on
ordinary biome roads.

## Adding a biome

1. Paint its ground with `paintPatch`, `paintRoad`, and blob shapes, or write
   one ground painter in the style of `paintBeachGround`.
2. Reuse existing object recipes first. Add new recipes only where the biome
   truly needs them, following the recipe rules in `AGENTS.md`.
3. Place objects with the same clearance rules: off roads, out of water
   unless they belong there, clear of structures and spawn.
4. Give it a road entrance and exit with signposts, aligned with the
   neighbouring map so travel feels continuous.
5. Add a scene card and recipe cards to `catalog.html`, and document the
   biome here.
6. Write a validator for the biome, in the style of `validateBeach` and
   `validateForest`, covering its own failure modes. Wire it into the
   catalog report and regenerate on failure.
