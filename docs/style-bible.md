# Style Bible

HD, soft, painterly, muted. No outline. Not too bright.

## Palette

Use these exact values. Do not substitute brighter equivalents.

| Name | Hex | Use |
| --- | --- | --- |
| grass | `#6f8f57` | ground base |
| grassL | `#93ac72` | grass highlight |
| grassD | `#55703f` | grass shade |
| dirt | `#b49a72` | road and tilled soil |
| dirtL | `#c4ac84` | worn road centre |
| dirtD | `#967c58` | road edge, wet sand |
| water | `#5e8a96` | pond and sea |
| waterD | `#476e7c` | deep water |
| waterL | `#7fa8b0` | shallow water |
| sand | `#c9b794` | beach and pond bank |
| leaf | `#5e7f4a` | canopy mid |
| leafL | `#7d9c5f` | canopy highlight |
| leafD | `#48663a` | canopy shade |
| pine | `#4a6848` | pine mid |
| pineD | `#3a563c` | pine shade |
| pineL | `#608858` | pine highlight |
| trunk | `#7a5c44` | trunks, posts |
| trunkD | `#624836` | trunk shade |
| wall | `#d8c6a8` | house plaster |
| wallD | `#c4b092` | wall shade |
| roof | `#a96a54` | muted terracotta roof |
| roofD | `#8c5544` | roof shade |
| roofL | `#bc8066` | roof ridge highlight |
| wood | `#8a6a4e` | planks, crates, fences |
| woodD | `#6e5340` | wood shade |
| stone | `#8d8d84` | rock mid |
| stoneL | `#a4a498` | rock highlight |
| stoneD | `#74746c` | rock shade |
| accent | `#b85c4e` | gameplay accents only |

Gameplay objects (player, enemies, items) may be slightly more saturated than
the environment so they stay readable. The environment itself stays muted.

## Light and shadow

- Light comes from the top-left, always.
- Highlights sit on the upper-left of canopies, roofs, and rocks.
- Every prop has a soft elliptical contact shadow offset to the lower right.
  Use the `shadow()` helper, never a hard black ellipse.
- No outline anywhere. Separate shapes with value difference, gradient, and
  the contact shadow.

## Ground painting

- The ground is one continuous painting, never tiles.
- Base gradient first, then large soft blotches, then fine strokes and detail.
- Transitions between materials are feathered, never hard cut. Roads and
  shorelines get a wide, blurred, transparent under-stroke.
- Paint the ground once into an offscreen canvas and blit it each frame.

## Roads

- A road is a thick brush stroke along a smooth curve through control points.
- Three layers: wide dark edge with blur, main dirt, narrow light centre.
- All segments are stroked per layer so no seam crosses an intersection.
- Intersections share one exact junction point.

## Scale

- World units are pixels at zoom 1. A house is about 640 wide, a leaf tree
  canopy about 200 across, a character about 120 tall.
- A comfortable gameplay zoom is 0.4 to 0.6 on a phone in landscape.
