# AGENTS.md

You are an AI agent using Painted Realm, a painterly map library. Follow this workflow.

## Read first, in this order

1. `docs/style-bible.md` - the look. Do not invent your own palette or style.
2. `docs/recipes.md` - the exact functions that exist. Never call a function
   that is not listed there or in `painterly-library.js`.
3. `docs/rules.md` - placement, road, continuity, and product rules. These
   came from real failures. Do not relearn them.
4. `docs/biomes.md` - how all ten biome maps are composed.

## Workflow

1. Load `painterly-library.js` before your own code. It defines globals:
   `PAL`, `WORLD`, `DRAW`, the recipe functions, and shared state
   (`seed`, `R`, `ground`, `objects`, `pathPts`, `pond`, `housePos`, `time`).
2. Set `R = mulberry(seed)` before generating anything seeded.
3. Paint the ground once into an offscreen canvas with the biome painter
   listed in `docs/recipes.md` (`makeGround()` for the village,
   `paintBeachGround`, `paintForestGround`, `paintSkyGround`, `paintRoom`,
   and the rest). Blit it each frame. Never repaint the ground per frame.
4. Place objects with the biome generator (`generateObjects`,
   `generateForestObjects`, `generateSkyObjects`, and the rest) or your own
   placement that obeys `docs/rules.md`. Draw objects sorted by `y` so depth
   reads correctly.
5. Run the matching validator (`validateWorld`, `validateForest`,
   `validateSky`, and the rest) on the result. If any check fails, fix the
   placement or regenerate with the next seed. Never ship a failing map.
6. Verify on at least three seeds, not one. Seed variation is part of the
   design; a recipe that only looks right on one seed is broken.
7. Visual check: when composing existing recipes only, the validator and
   seed tests are enough. When adding or changing a recipe or biome, open
   `catalog.html` and look at the result if your tools allow it, and compare
   it against neighbouring cards for palette and light. If you cannot view
   images, say so plainly and ask the human for a screenshot instead of
   claiming the result looks right.

## Hard rules

- No tiles, no spritesheets, no image files. Everything is drawn from recipes.
- No outline. Separation comes from value difference and soft contact shadow.
- Muted palette only, exactly the hex values in the style bible.
- Light comes from the top-left. Shadows fall to the lower right.
- No proof text in the product: no implementation justifications, source
  labels, or explanatory captions in the UI. Names only. Explanations belong
  in chat, docs, or the README.
- English diction in all project files, UI, labels, and comments.
- Map transitions happen by walking off the road at the map edge, with a
  signpost. Portals are only for places that truly need a portal, such
  as a dungeon entrance.
- Arrival spawn sits on the continuing road, facing along it. Never spawn
  the player in open grass facing a random direction.

## Adding a recipe

1. Copy the closest existing recipe and modify it. Keep the palette, light
   direction, and soft shadow.
2. Make it seed-aware: accept `o.seed` and derive variation from
   `mulberry(o.seed)`. Fall back to a position hash when no seed is given.
3. Add it to `DRAW` if it is a placeable object.
4. Add it to `catalog.html`, including a seed variation row.
5. Document it in `docs/recipes.md` with its exact signature.
