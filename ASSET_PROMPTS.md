# 3D Asset Prompts for Tripo Studio (`ASSET_PROMPTS.md`)

Generate these models in **Tripo Studio** (`https://studio.tripo3d.ai`), export as **GLB**, optimize with `gltf-transform`, and place the final files in `public/models/`.

### Global Style Notes (append to every prompt)
> *single object, centered, no background, clean surfaces, PBR materials, low-poly-friendly topology, dark charcoal and warm gold/chrome luxury barber aesthetic*

---

## Models to Generate

### 1. Vintage Barber Chair (`public/models/barber-chair.glb`)
```text
Vintage barber chair, red leather and polished chrome, stylized realistic, single object, centered, no background, clean surfaces, PBR materials, low-poly-friendly topology
```

### 2. Barber Scissors (`public/models/scissors.glb`)
```text
Barber scissors, polished gold metal, stylized realistic, single object, centered, no background, clean surfaces, PBR materials, low-poly-friendly topology
```

### 3. Straight Razor (`public/models/straight-razor.glb`)
```text
Straight razor, polished chrome blade with warm walnut wooden handle, stylized realistic, single object, centered, no background, clean surfaces, PBR materials, low-poly-friendly topology
```

### 4. Hair Clipper (`public/models/hair-clipper.glb`)
```text
Cordless hair clipper, matte black body with brushed gold accents, stylized realistic, single object, centered, no background, clean surfaces, PBR materials, low-poly-friendly topology
```

### 5. Barber Pole (`public/models/barber-pole.glb`)
```text
Classic barber pole, red-white-blue spiral inside glass cylinder with polished chrome caps, stylized realistic, single object, centered, no background, clean surfaces, PBR materials, low-poly-friendly topology
```

---

## Mandatory Optimization Command

Before committing any `.glb` into `public/models/`, compress geometry (Draco) and textures (WebP, max 1024px):

```bash
npx @gltf-transform/cli optimize input.glb public/models/output.glb --compress draco --texture-compress webp --texture-size 1024
```

### Performance Targets
- Each `.glb` file: **≤ 2 MB**
- Total 3D payload across app: **≤ 8 MB**
- Textures: **≤ 1024px**
- Poster fallback image (`.webp` / `.png`) provided for every model so first paint never blocks on 3D.
