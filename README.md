# Stashbook

Personal companion log for your game save: garages, registered vehicles and saved outfits, each with photos taken on your phone.

- **Garages**: name, location, number of spaces, photo. Shows spaces used/free and which cars are parked there.
- **Vehicles**: nickname, make, model, class, colour, plate, garage, mods/notes, favourite, several photos (first is the cover). Filter by garage, search, sort (newest or A to Z). Favourites are always pinned to the top.
- **Outfits**: the name you saved it as, character, tags, pieces/notes, photos.
- **Camera**: "Take photo" opens the phone's rear camera; "From gallery" picks existing screenshots. After a single photo, a crop screen lets you drag a frame onto the vehicle or outfit; tap any thumbnail later to re-frame it. Photos are shrunk to about 1800px so hundreds fit.
- **Library**: every known GTA VI vehicle (231 models) and garage/safehouse (26), from `catalog.json`. Browse by class, see which models you own, tap to add. The vehicle summary counts garage spaces used, since you can only keep as many vehicles as you have spaces. Garages has **Quick add**: tick every garage you own and add them in one go. Each garage links to its GTABase page (photos, info) and the GTABase map. The forms also have a "Pick from library" button that fills in make, model and class (or location, spaces and price for garages). To update the list, edit `catalog.json`; installed copies pick up the new file next time they open online.
- **Photo-first add**: on Vehicles, + opens the camera, then the crop screen, then the library picker. "Add without photo" opens the plain form. The form remembers your last garage, class and outfit character.
- **Garages**: one-tap move or swap from a vehicle's page; a "Where can I park?" card lists free spaces.
- **Chapter filter**: the "Ch" button at the top sets how far you are in the story; garages you can't get yet are hidden from the library, Quick add and pickers. Garage lists are grouped by chapter, then A to Z.
- **Garage map**: every garage on a map of Leonida, with your own garages in pink; zoom, "Mine only", and a small map on each garage's page. Pins are exact for 8 garages, street-level for 6 and a rough area (dashed ring) for 12. Each garage also has a "Good to know" list. Map image: GTA VI Map Tiles, [gtadb.org and all contributors](https://github.com/rolux/gtadb.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), joined into `map/leonida.jpg`.
- **Wishlist**: star library vehicles you want, with a note on where to find them; it ticks off when you add one.
- **Value**: price paid and mods cost per vehicle, with a collection total.
- **Sold it**: mark a vehicle as sold (with an optional sale price). It frees its garage space, leaves the collection counts, and moves to a **Sold** list with total takings and profit, plus an optional note of where or who it went to. The Library marks models you have sold before. Undo sale puts it back.
- **Outfits**: like the game, Jason and Lucia each have 5 outfit slots. Each slot holds a photo and the outfit's name; tap an empty slot to fill it. Older outfits without a slot are shown under "Other saved outfits".
- **Share in**: once installed, share a screenshot from your gallery to Stashbook to add it as a vehicle, outfit or garage.
- **Backup reminder**: a banner if you haven't exported in two weeks.
- **Offline, private**: everything is stored on the device (IndexedDB). Nothing is uploaded.
- **Backup**: Settings → Export gives one `.json` file (with photos) to keep in Drive or send to a new phone; Import merges it back. Export can add a password: the file is then encrypted (AES-256-GCM, key from PBKDF2-SHA256 with 600,000 rounds) and Import asks for the password. A forgotten password can't be recovered.
- Android back button closes the open panel.

No build step, no dependencies: plain HTML, CSS and JavaScript.

## Run it on your PC

```powershell
node serve.mjs
```

Then open http://localhost:5173. Resize the browser narrow, or use dev tools phone mode.

## Get it on your phone

### Android app (APK)

Download the latest `.apk` from **[Releases](https://github.com/HOLDM7B33R/stashbook/releases/latest)** on your phone and open it. The first time, Android asks you to allow installs from your browser or files app. For automatic update alerts, add this repo's URL to [Obtainium](https://github.com/ImranR98/Obtainium).

The app is a Trusted Web Activity: it opens https://holdm7b33r.github.io/stashbook/ full screen, so changes pushed to `main` reach it straight away; a new APK is only needed when the Android wrapper itself changes (name, icon, share settings). Data in the app is separate from data in Chrome: Export in one, Import in the other.

### Web app

Open https://holdm7b33r.github.io/stashbook/ in Chrome on Android, then menu → **Add to Home screen / Install app**.

### iPhone and iPad

There's no iOS app; use the web app. Open https://holdm7b33r.github.io/stashbook/ in **Safari**, tap **Share**, then **Add to Home Screen**. It then opens full screen from its own icon and works offline. Settings shows these steps on iPhone. Notes:

- The home screen app has its own storage, separate from Safari: Export in one, Import in the other.
- Backups save through **Save to Files** (iCloud Drive, Google Drive and so on).
- Sharing screenshots into Stashbook from Photos isn't possible on iOS; use From gallery in the app instead.
- Use the home screen app rather than a Safari tab: Safari can clear a website's stored data after weeks without a visit, while home screen apps are kept. Export now and then all the same.

### Releasing a new APK (maintainer)

- Push a tag: `git tag v1.1.0` then `git push origin v1.1.0`. The **Android APK** GitHub Action (`.github/workflows/android.yml`) builds the APK with [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) from `twa/twa-manifest.json`, signs it and publishes a Release. Run the action by hand from the Actions tab for a test build (downloadable as an artifact).
- Signing key: kept locally in `signing/` (git-ignored) and as the repo secrets `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`. **Back up `signing/`.** If the key is lost, installed apps can't be updated.
- Full-screen mode (no browser bar) relies on https://holdm7b33r.github.io/.well-known/assetlinks.json, served from the `HOLDM7B33R/HOLDM7B33R.github.io` repo. It holds the key's SHA-256 fingerprint; keep it in step if the key ever changes.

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
