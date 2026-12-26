# The 3D model file

`public/media/twin/sol-marina/building.glb` is made from the architect's Rhino file (kept out of the
repo, 121 MB). To rebuild after a new version of the model:

```
pip install rhino3dm trimesh numpy scipy embreex mapbox_earcut
python scripts/twin/extract.py "CAVO-SOL MODEL.3dm" parts.pkl
python scripts/twin/build.py parts.pkl sol.glb
npx @gltf-transform/cli meshopt sol.glb public/media/twin/sol-marina/building.glb --level high --quantize-normal 12
```

`build.py` keeps the Rhino building as drawn, merges it by material, rebuilds the 810 pierced wall blocks
with far fewer faces, turns z-up into y-up and bakes soft ambient light into the vertices.

It also adds what the two renders show and the Rhino file does not hold: roof pools, solar pergola,
loungers, water tanks, slatted screens, planting, balcony furniture, gates, curtains, and simple
furniture placed from the floor plan. If a new Rhino file holds any of these, remove them there.
`BARK`, `LEAVES` and `GROUND` are object numbers in the file: check them after a new export.

Materials live in `src/components/twin/sol.ts`. Walls are stucco nanocement (owner, 27 Dec 2026: not
stone). `stucco.webp` (4.2 m square) and `deck.webp` (1.12 by 2.24 m) are tileable pictures: replace the file
to change the finish. `still.webp` is a 1600 by 1100 picture of the opening view, shown while it loads.
