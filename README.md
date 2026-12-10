# CampusVista 3D

Interactive campus explorer for Sacred Heart College of Lucena. The map uses procedural Three.js geometry and approximate placement based on the project brief.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run build` for a production bundle in `dist/`.

## Edit the campus

`src/data/buildings.js` contains the building directory, model sizes, colors, positions, and overview camera. Positions use `[x, y, z]` and sizes use `[width, height, depth]`. The ground is at approximately `y = 0`, and Merchan Street runs along the positive Z side. Landmark geometry lives in `src/components/CampusBuilding.jsx`. Paving, planting, and the street live in `src/components/Ground.jsx`.

Dimensions, placeholder locations, and directory details should be updated as campus references become available.

