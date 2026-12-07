# 3D Models Inventory (`MODELS.md`)

| Model | File Path | Status | File Size | Polycount | License & Attribution | Where Used |
|---|---|---|---|---|---|---|
| Barber Scissors | `public/models/scissors.glb` | **Active (Live)** | **15.8 KB** | 324 tris | CC-BY 3.0 — *Scissors by Zsky via Poly Pizza* (`https://poly.pizza/m/RRyFBBtM2K`) | Home Hero (`BarberTools3D.jsx`) |
| Styling Comb | `public/models/comb.glb` | **Active (Live)** | **108.0 KB** | 679 tris | CC-BY 3.0 — *Comb by Poly by Google via Poly Pizza* (`https://poly.pizza/m/35DXCGSBkOo`) | Home Hero (`BarberTools3D.jsx`) |
| Vintage Barber Chair | `public/models/barber-chair.glb` | Optional `TODO(user)` | ≤ 2 MB target | ≤ 25k tris | Drop into `public/models/` to add to switcher | Home Hero |

**Total current 3D payload:** **123.8 KB** (well under the 8 MB budget).

## Performance Guardrails Implemented
- `BarberTools3D.jsx` is 100% lazy-loaded via `React.lazy` + `<Suspense fallback={<BarberToolsPoster />}>`.
- `<Bounds fit clip observe>` + `<Center>` auto-frame any `.glb` model cleanly.
- `<Canvas dpr={[1, 1.5]}>` caps mobile pixel ratio; `IntersectionObserver` pauses rendering when scrolled offscreen.
- `prefers-reduced-motion: reduce` and non-WebGL devices automatically show `BarberToolsPoster`.
