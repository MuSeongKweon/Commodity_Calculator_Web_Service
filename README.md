# Commodity Manager Web

SwiftUI Commodity Manager를 React + TypeScript + Vite 기반 웹앱으로 옮기는 작업본입니다.

## Current scope

- Material list
- Add material
- Detail/edit/delete material
- Color groups
- Color-filtered list
- Calculator view
- Search overlay
- Scroll-to-top button
- IndexedDB storage for materials, colors, and image blobs

## Run in VSCode

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Build

```bash
npm run build
```

## Notes

- This project uses IndexedDB, not localStorage.
- Images are stored as Blob/File-compatible data inside IndexedDB.
- Camera capture uses the browser file input API: `accept="image/*" capture="environment"`.
- Browser camera/file behavior can differ by device and browser.


## Step 8 note

Direct `crypto.randomUUID()` calls were replaced with `createId()`. This prevents blank screens when the dev server is opened through a LAN IP over plain HTTP and `crypto.randomUUID` is unavailable.


## Step 9 changes

- Removed color from the main screen filter list because color grouping already covers that workflow.
- Removed the duplicate main search button and added a cancel button to the inline search bar.
- Added custom color rename, palette editing, preview, and delete controls.
- Propagates renamed saved colors to existing materials and color group names.
- Added persistent field labels to add/edit forms.
- Moved the create button to the bottom action bar.
- Fixed color-group card tap navigation to open material detail directly.
- Added search and scroll-to-top controls inside color-filtered screens.
- Restored original material-card ratio in calculator screens and added scroll-to-top controls.
- Verified `npm install` and `npm run build` successfully in this environment.
# Commodity_Calculator_Web_Service
