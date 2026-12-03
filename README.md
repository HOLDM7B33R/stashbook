# Stashbook

Personal companion log for your game save: garages, registered vehicles and saved outfits, each with photos taken on your phone.

- **Garages**: name, location, number of spaces, photo. Shows spaces used/free and which cars are parked there.
- **Vehicles**: nickname, make, model, class, colour, plate, garage, mods/notes, favourite, several photos (first is the cover). Filter by garage, search, sort.
- **Outfits**: the name you saved it as, character, tags, pieces/notes, photos.
- **Camera**: "Take photo" opens the phone's rear camera; "From gallery" picks existing screenshots. After a single photo, a crop screen lets you drag a frame onto the vehicle or outfit; tap any thumbnail later to re-frame it. Photos are shrunk to about 1800px so hundreds fit.
- **Library**: every known GTA VI vehicle (231 models) and garage/safehouse (26), from `catalog.json`. Browse by class, see what you own vs. what's missing, tap to add. Garages has **Quick add**: tick every garage you own and add them in one go. Each garage links to its GTABase page (photos, info) and the GTABase map. The forms also have a "Pick from library" button that fills in make, model and class (or location, spaces and price for garages). To update the list, edit `catalog.json`; installed copies pick up the new file next time they open online.
- **Photo-first add**: on Vehicles, + opens the camera, then the crop screen, then the library picker. "Add without photo" opens the plain form. The form remembers your last garage, class and outfit character.
- **Garages**: one-tap move or swap from a vehicle's page; a "Where can I park?" card lists free spaces.
- **Chapter filter**: the "Ch" button at the top sets how far you are in the story; garages you can't get yet are hidden from the library, Quick add and pickers. Garage lists are grouped by chapter, then A to Z.
- **Garage map**: every garage on a map of Leonida, with your own garages in pink; zoom, "Mine only", and a small map on each garage's page. Pins are exact for 8 garages, street-level for 6 and a rough area (dashed ring) for 12. Each garage also has a "Good to know" list. Map image: GTA VI Map Tiles, [gtadb.org and all contributors](https://github.com/rolux/gtadb.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), joined into `map/leonida.jpg`.
- **Wishlist**: star library vehicles you want, with a note on where to find them; it ticks off when you add one.
- **Value**: price paid and mods cost per vehicle, with a collection total.
- **Outfit pieces**: hat, glasses, top, legs, shoes, accessories, each with a shop; filter outfits by character.
- **Share in**: once installed, share a screenshot from your gallery to Stashbook to add it as a vehicle, outfit or garage.
- **Backup reminder**: a banner if you haven't exported in two weeks.
- **Offline, private**: everything is stored on the device (IndexedDB). Nothing is uploaded.
- **Backup**: Settings → Export gives one `.json` file (with photos) to keep in Drive or send to a new phone; Import merges it back.
- Android back button closes the open panel.

No build step, no dependencies: plain HTML, CSS and JavaScript.

## Run it on your PC

```powershell
node serve.mjs
```

Then open http://localhost:5173. Resize the browser narrow, or use dev tools phone mode.

## Get it on your phone

### Option A: install as a web app (quickest)

1. Host the folder on any HTTPS static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages). The camera needs HTTPS.
2. Open the URL in Chrome on Android, then menu → **Add to Home screen / Install app**.

It then opens full screen, works offline and behaves like an app.

### Option B: real APK with Capacitor

Needs Android Studio (it brings the Android SDK and Java).

```powershell
npm init -y
npm i @capacitor/core @capacitor/android
npm i -D @capacitor/cli
npx cap init Stashbook com.stashbook.app --web-dir www
```

Copy the app files into `www` (Capacitor serves from there):

```powershell
New-Item -ItemType Directory -Force www; Copy-Item index.html,styles.css,app.js,db.js,sw.js,manifest.webmanifest,catalog.json www; Copy-Item -Recurse -Force icons www
```

```powershell
npx cap add android
npx cap open android
```

In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**. The APK lands in `android/app/build/outputs/apk/debug/`. Copy it to your phone and install it (allow "install unknown apps" for your file manager).

After changing the web files, copy them into `www` again and run `npx cap sync android`.

Camera note: the file input with `capture` works inside Capacitor's WebView. If the camera button only offers the gallery on your phone, add the `@capacitor/camera` plugin later.

### Option C: APK from a hosted PWA (no Android Studio)

Host it (Option A), then paste the URL into https://www.pwabuilder.com and download the Android package.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page shell and bottom tabs |
| `styles.css` | Dark sunset theme, mobile first |
| `app.js` | Screens, forms, camera/photo handling, backup |
| `db.js` | Small IndexedDB wrapper (on-device storage) |
| `catalog.json` | Library of known vehicles and garages (community-sourced) |
| `sw.js` | Offline cache |
| `manifest.webmanifest`, `icons/` | Install as app |
| `serve.mjs` | Local test server |

Fan-made personal tool; not affiliated with any game publisher. Keep publisher logos and art out of the app if you ever share it.
