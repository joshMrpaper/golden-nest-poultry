# Golden Nest Poultry Home — Installable web app

## Files
- index.html — app interface
- app.js — records and calculations
- manifest.json — installable app metadata
- sw.js — offline cache
- icon.svg — app icon

## Publish using GitHub from Android
1. Open your GitHub repository in Chrome.
2. Create a new repository for the app, or open the repository where you want to place it.
3. Upload all five files from this folder to the repository root (not inside another nested folder).
4. In the repository, open Settings → Pages.
5. Under Build and deployment, choose Deploy from a branch; choose `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Open the Pages URL in Chrome on Android.
7. While online, open the app once. In Chrome's ⋮ menu choose Install app or Add to Home screen.
8. Launch the Golden Nest icon. Test offline by turning on airplane mode.

## Data and safety
Records are stored locally in the browser on that device. Export a JSON backup regularly from Backup & help. Restoring replaces the current local records. This starter version does not sync across devices or provide user accounts. Do not clear browser site data unless you have exported a backup.

## Notes
Enter Batch 1 and Batch 2 actual arrival dates on the Batches page. Batch 2 is planned for 21 days after Batch 1. All financial amounts are UGX.

## Google Drive backup
From Backup & help, tap Prepare Google Drive backup. The app downloads a dated JSON backup and opens Google Drive. In Drive, use + New → Upload and select the downloaded JSON file. This is a user-initiated manual upload; direct automatic Drive synchronization is not included in this starter build.

## Direct Google Drive backup (OAuth setup required)
The app now includes direct Google Drive upload/update. It uses Google Identity Services in the browser and the narrow `drive.file` scope. No Google password is stored by the app. You must create your own OAuth Web client ID:
1. In Google Cloud Console create/select a project.
2. Enable Google Drive API.
3. Configure OAuth consent screen; add yourself as a test user if needed.
4. Create OAuth client ID → Web application.
5. Add the exact deployed HTTPS GitHub Pages origin to Authorized JavaScript origins.
6. Paste the client ID into Backup & help, save, connect, and approve.
7. Tap Back up to Drive now. The app creates/updates `Golden_Nest_Poultry_Backup.json` in Drive.
OAuth access tokens are temporary; reconnect when required. Backup upload is user-triggered, not automatic background sync. Records continue to save locally while offline.
