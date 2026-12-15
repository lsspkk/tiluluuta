# Genre art: the five lab colour schemes

Status: built (Task 90, 2026-12-12/13). Decides each style group's colours, the picture recipe and
the banner lettering. The pictures are made by `tools/collage-art/collage.py` from
`scripts/art/styles.json` into `app/public/art/<id>.webp`. A family's colours live in three
places, kept in step: the spec's preset, `GRADIENT` in `app/src/components/tyyli/StyleTiles.tsx`
(shown while a picture is missing) and `LETTERING` in `app/src/components/tyyli/LabSwitcher.tsx`.

Rule: every family owns its hue. No two families share a base colour (the user, 2026-12-13: Pop's
cream was "too similar" to Folk's; purple belongs to Tanssi, blue to Jazz).

| Group (lab) | Spec preset | Base | Accents | Ink / lines | Look |
| --- | --- | --- | --- | --- | --- |
| Tanssi (dancelab) | `neon` | deep space violet #0c0a24 → #3b1670, nebula glows #ec4899 #22d3ee #a855f7 | ringed planet #f9a8d4 → #6366f1 with ring #a5f3fc, pastel mirror ball, sparkles #f0abfc #a5f3fc #ffffff | items #a5f3fc, outline #1e0b3a | 2020s space disco |
| Pop (hitstudio) | `riso` | turquoise #5fd0c3 → #2bb3a6 | mustard sun #f2c14e, coral #e76f51, cream boomerangs and starbursts #fbf1d6 | dark teal ink #18393c, cream outline, coral offset shadow | 1950s–60s mid-century print |
| Jazz (vintage) | `jazz` | blue #1d4ed8 → #3f7fe0, rays #2563eb #60a5fa | one disc per style (#f59e0b, #e85d90, #10b981, #a78bfa, #fde68a), rule line #fde68a | navy #0f172a silhouettes | Blue Note cover |
| Folk (etno) | `linocut` | cream cloth #f7efdc, rug bands in pale tints #ecc4bb #c4dccb #ddd2bd | medallion red #c1272d and green #2e7d4f | black ink #1c1a17 | woven raanu rug in cross-stitch |
| Chill (indie) | `lofi` | golden hour #7c2d12 → #c2410c → #f97316 → #fdba74 → #fde7c8 | cream sun #fff7ed, amber windows #fbbf24 | dark brown skyline and outline #3b2417 | lofi city dusk |

## Picture recipe

- One big instrument per picture over its family's scene; no scattered notes or stars (rejected
  2026-12-12).
- Style tiles (2026-12-13): the background and the instrument are treated apart, then melded
  (`bg_effects`, `item_effects`, `item_pixel`, `meld` in the spec; `layered()` in the tool).
  - Both layers are pulled to the app's UI colours: a gradient map onto slate #1e293b → primary
    #3f7fe0 → light grey #e2e8f0 → white (70 % on the background, 55 % on the instrument), so a
    tile keeps a hint of its family's colour (Shopify Polaris: whites, greys and two or three
    colours per illustration, [ux-polaris-illustrations](../web/ux-polaris-illustrations.txt);
    Lenovo: base illustration colours on the brand palette, [ux-lenovo-illustration](../web/ux-lenovo-illustration.txt)).
  - The background: a heavy pixel mesh, 28 px cells with white seams. The instrument: only 5 px
    cells, so it stays readable (the user: with one heavy mesh over all "I can not see what is
    the instrument").
  - Meld: four soft patches, placed on the instrument by the picture's seed, each with its own
    blend (multiply, screen, overlay, soft light, lighten), strength and, half of the time, a fade
    into the background, acting only in an 11 px band along the instrument's edges (8 % inside):
    the body keeps its contrast and the outline melts differently in different places, as an
    artist would choose. (A meld over the whole figure washed out the dark folk instruments on the
    light rug, 2026-12-13.) No speckle (random dots read as noise).
- Lab banners: `cartoon` (flat colour bands, dark outlines) → `glow` → `fade` → `lattice` with
  10 px cells, white and light grey seams and a Bayer-ordered dissolve into white, grey and
  primary blue at the top middle (Tanssi's banner has no dissolve). Folk's banner uses the
  `stitch` lattice (cross-stitch over cloth).

## Banner lettering (LETTERING)

The lab name in Baloo 2 (`font-display-fun`), fill / 6 px outline / 3 px hard shadow:

| Group | Fill | Outline | Shadow |
| --- | --- | --- | --- |
| Tanssi | #22d3ee | #2e1065 | #f472b6 |
| Pop | #18393c | #fbf1d6 | #e76f51 |
| Jazz | #fde68a | #0f172a | #0f172a |
| Folk | #c1272d | #f7efdc | #1c1a17 |
| Chill | #fff7ed | #3b2417 | #f97316 |

## Icon credits

Lucide (ISC) and Tabler (MIT) need no per-icon credit. game-icons.net icons are CC BY 3.0: each
author is credited in the app (Tietoa) and here. To do: the per-picture list of `gi:` icons.
