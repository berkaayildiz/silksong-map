<div align="center">
<img src="public/map/images/favicon.svg" alt="repository icon" width="128">
<h1>Silksong Map</h1>
</div>

An interactive map of Pharloom for **Hollow Knight: Silksong**, with a built-in progress tracker.

I was using MapGenie to track my progress, but the free version's limitations and the ads kept bugging me. So I wondered whether Claude could rebuild it as a local app. Turns out it can. This is the result: the same map, no ads, no limits, and progress saved to a JSON file on my own machine.

> Fan project, not affiliated with Team Cherry or MapGenie. Location data and icons are based on MapGenie's Silksong map. Game artwork belongs to Team Cherry.

## Getting started

Requires Node.js 24 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

`npm run check` runs lint, typecheck and build.

### Map tiles

The background map is drawn from image tiles at `public/map/tiles/{z}/{y}/{x}.jpg` (zoom 8 to 14). If they're missing, the map still works but shows the markers on a black background. You can also serve tiles from somewhere else:

```bash
NEXT_PUBLIC_TILE_URL="https://example.com/tiles/{z}/{y}/{x}.jpg" npm run build
```

## Using the map

- **Categories:** click a category in the left sidebar to show or hide it, or click a group title to toggle the whole group. Use **Show All** and **Hide All** to reset.
- **Locations:** click a marker to see its description, images and category info. Click the link icon next to the title to copy a shareable link (`/?locationIds=…`).
- **Marking found:** right-click a marker, tick **Found** in its popup, or turn on **Touch Find** (hand button, bottom right) and click markers. Found markers fade out. **Found Locations** in the right sidebar hides or shows them.
- **Tracking categories:** **+ Track Category** adds a progress bar for that category.
- **Notes:** click **Add Note** (or the pencil button), drag the pin into place, then click it to write the note. Notes support markdown. Right-click a note to edit or delete it. **Notes (n)** shows or hides them.

## How it works

- **Next.js 16 (App Router) + React 19.** The page at `/` renders the map app.
- **MapLibre GL** draws the tiles and the markers. Marker icons come from a sprite atlas in `public/map/sprite/`.
- **Location data** (about 1,900 locations) is a static file at `public/map/data/pharloom.json`. Categories and groups are in `src/lib/map/groups.ts`.
- **Progress** is stored in `data/tracker.json`. The browser loads it from `GET /api/tracker` and saves changes with `PUT /api/tracker` shortly after each change. The file and the `data/` folder are created on the first save. Set `TRACKER_DATA_DIR` to keep the file somewhere else. Progress is saved to the server's disk.

### Project structure

```
src/
  app/                  page, layout, and the /api/tracker route
  components/map/       UI: sidebars, category list, search, tracker panel, note dialog
  hooks/                map setup and interaction, search, category visibility, data loading
  lib/map/              map layers, popups, markdown, constants, types, category data
  lib/tracker/          progress store (browser) and data validation (shared with the API)
public/map/             location data, sprites, note pins, fonts, images, tiles
data/tracker.json       your saved progress (created automatically)
```

## Screenshots

| **Map overview** | **All locations** |
| :---: | :---: |
| ![Map overview](docs/screenshots/map-overview.jpg) | ![All locations](docs/screenshots/all-locations.jpg) |
| **Zoomed in** | **Zoomed in with locations** |
| ![Zoomed in](docs/screenshots/zoomed-in.jpg) | ![Zoomed in with locations](docs/screenshots/zoomed-in-locations.jpg) |
| **Location details** | **Found locations faded out** |
| ![Location details](docs/screenshots/location-details.jpg) | ![Found locations faded out](docs/screenshots/found-locations.jpg) |
