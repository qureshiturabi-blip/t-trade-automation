# T- Trade- Automation

Bilingual (English/Hindi) **paper-trading simulator** for MIS and CNC workflows. Prices are randomly simulated. No real market feed or broker order routing is connected.

## Files
- `index.html` – app layout
- `styles.css` – responsive styling
- `app.js` – paper-trading logic, risk preview, local storage, CSV, alerts, live adapter safety stub
- `manifest.json`, `sw.js`, `icon.svg` – installable PWA support

## Run locally
1. Download and unzip the project.
2. Open the folder in a code editor, or upload the files to a GitHub repository.
3. For local testing, use a static server (VS Code Live Server, or `python -m http.server 8000`) and open `http://localhost:8000`.
4. Do not expect the PWA service worker to work from a `file://` URL.

## Publish with GitHub Pages (free)
1. Sign in at https://github.com and create a **Public** repository named `t-trade-automation` (Free accounts can publish public repositories with Pages).
2. Choose **Add file → Upload files** and upload the contents of this folder (not the outer folder itself). Commit to the `main` branch.
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main`, folder `/(root)`, then click **Save**.
6. Wait for the Pages deployment. The URL will look like `https://YOUR-USERNAME.github.io/t-trade-automation/`.
7. Open that URL. No Enterprise trial is needed; do not click any paid-trial prompts. If Pages is unavailable, check that the repository is public and the account/repository policy permits Pages.

## Verify in Incognito
1. Copy the published Pages URL.
2. Open a new Incognito/Private tab and paste the URL.
3. Confirm the watchlist updates every few seconds, switch EN/हिन्दी, place a paper order, close it, and export CSV.
4. Check the browser address bar for HTTPS and use the browser's install/add-to-home-screen option if offered.
5. Incognito storage is temporary; data may disappear when the private session closes.

## Build an Android APK
1. First publish the PWA and verify its HTTPS URL.
2. Open https://www.pwabuilder.com/ and enter the GitHub Pages URL.
3. Run the PWA analysis. Fix any manifest/icon/service-worker warnings it reports.
4. Choose **Package for Stores → Android** (labels may change), review the generated package settings, and download the Android package.
5. Follow PWABuilder's current signing instructions. Keep signing keys private and backed up.
6. Install the APK on a test device only after reviewing permissions and verifying the package source. Google Play distribution may require an AAB and developer account.
7. WebIntoApp is an alternative wrapper service; use its current official instructions and review its pricing/privacy terms before proceeding.

## Navia / F&O live integration — important
This repository deliberately has **no live order adapter**. The LIVE button only opens a warning; it cannot send orders. Before implementing live trading:
- Obtain Navia's current official API documentation, eligibility, supported endpoints, rate limits, and written permission.
- Build a server-side adapter (never expose API keys, client secrets, passwords, TOTP seeds, or access tokens in JavaScript or GitHub).
- Add server-side authentication, authorization, order validation, idempotency, audit logs, rate limits, kill switch, market-hours checks, and broker-side risk limits.
- Test against an official sandbox/paper environment first. F&O involves leverage and can lose more than the premium/margin assumptions shown here.
- Do not treat this demo's daily loss lock, synthetic prices, SL/target preview, or trailing-stop simulation as exchange/broker safeguards.

This is educational software, not investment advice. It does not provide real-time quotes, exchange execution, taxes, brokerage, slippage, or guaranteed stop-loss fills.
