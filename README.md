# VEXORA EXCHANGE

A React + Vite calculation workspace for currency conversion, cryptocurrency market information, scientific calculations and engineering tools. This is **not** a trading platform: it has no wallets, deposits, withdrawals, order execution or investment features.

## Requirements

- Node.js 20.19+ or 22.12+ (recommended: current LTS)
- npm
- A modern browser

## Run locally

1. Extract the ZIP file.
2. Open the `vexora-exchange` folder in VS Code.
3. Open the terminal in that folder.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL printed by Vite (normally `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

The production output is created in `dist/`.

## API integrations

### Currency data — Frankfurter v2

- Base URL: `https://api.frankfurter.dev/v2`
- Currency list: `GET /currencies`
- Latest pair rate: `GET /rate/{base}/{quote}`
- Time series: `GET /rates?from=YYYY-MM-DD&to=YYYY-MM-DD&base=USD&quotes=NGN`
- Documentation: https://frankfurter.dev/

Frankfurter does not require an API key and permits commercial use of its blended rates under its published terms. These are reference rates, not guaranteed bank, cash, card or parallel-market quotes. The app checks provider availability and reports unsupported pairs rather than inventing a rate.

### Cryptocurrency data — CoinPaprika

- Base URL: `https://api.coinpaprika.com/v1`
- Coin list: `GET /coins`
- Tickers: `GET /tickers?quotes=USD`
- Search: `GET /search/?q=bitcoin`
- Historical data: `GET /tickers/{coin_id}/historical?start=YYYY-MM-DD&interval=1d&quote=USD`
- Documentation: https://coinpaprika.com/developers

The public keyless API has usage and licensing restrictions. Its current free access is for personal use, has a monthly request limit and limited historical coverage. Check the provider's current commercial licence and pricing before using this app commercially. Do not bypass limits. If the provider blocks requests, the app displays an error rather than generating market data.

## API configuration and secrets

The initial integrations use public endpoints and do not require private API keys. Public API URLs are in `src/services/apiConfig.js`; the provider logic is separated into `currencyAPI.js` and `cryptoAPI.js`.

`.env.example` is included for future server-only secrets. No secret is needed for the initial build. Never put private API keys in React components or variables prefixed with `VITE_`, because frontend environment variables are included in the browser bundle. If a future provider requires a private key, use a Vercel serverless function and store the key in Vercel project environment settings.

## Data and calculation notes

- Currency conversions use Frankfurter reference rates and their observation date.
- Crypto conversions use CoinPaprika USD tickers. Fiat conversions other than USD also require a supported USD-to-fiat Frankfurter rate.
- Crypto historical charts use daily observations where available. The free API plan has a limited history window.
- Currency and crypto history are cached in browser LocalStorage to reduce repeat calls.
- Theme, favourites and calculation history are stored locally in the browser.
- Scientific expressions are evaluated with the Math.js expression parser; the app does not use JavaScript `eval()` or `Function()`.
- Engineering calculations are educational/preliminary tools. Verify units, assumptions and standards before using results in real-world designs.

## Deployment to Vercel

1. Push the project to a Git repository.
2. Import the repository into https://vercel.com/.
3. Vercel detects Vite automatically. Use `npm run build` as the build command and `dist` as the output directory.
4. Deploy. The included `vercel.json` rewrites app routes to `index.html` for client-side routing.
5. No environment variables are required for the initial public API setup.

## Main project structure

```text
src/
  components/       Shared layout, charts, status and UI components
  pages/            Dashboard, About, scientific, engineering, currency and crypto pages
  services/         Public API configuration and API clients
  calculators/      Engineering formulas and unit conversion logic
  hooks/            Persistent browser state helper
  utils/            Formatting and cache helpers
  styles/           Theme, layout, components, pages and responsive CSS
```
