export const SITE_NAME = 'Wean Nicotine';
export const SITE_URL = 'https://weannicotine.iamjarl.com';
export const SITE_DESCRIPTION =
  'Reduce snus and nicotine pouches gradually with a calm, private app.';

// The store link in the form the design system's fragments use (#393), for the
// few hand-written links (the footer and blog prose). Everything else renders
// the fragments through StoreButton.astro. The campaign (#366): pt is the
// account's provider token, ct=site one campaign for the whole site, mt=8 an
// iPhone app. Placement is measured by the store-click event.
export const APP_STORE_URL = 'https://apps.apple.com/app/id6758867485?pt=128512007&ct=site&mt=8';

// Google Play (#482). The design system's registry has one store per app, so
// the link and the prices are written here until it knows Google Play too
// (iamjarl-design#127). Then these go, and the badge takes the text line's place.
// The referrer tells Play that a visit came from the site, as ct=site does for
// the App Store.
export const GOOGLE_PLAY_LISTING =
  'https://play.google.com/store/apps/details?id=com.iamjarl.weannicotine';
export const GOOGLE_PLAY_URL = `${GOOGLE_PLAY_LISTING}&referrer=${encodeURIComponent('utm_source=site&utm_medium=web')}`;

// For the JSON-LD only, never the page's text. Read on the listing for each
// language's country on 2026-12-23. Google Play has its own prices, so read
// them again when a price changes there (docs/development.md).
export const GOOGLE_PLAY_PRICES = {
  en: { price: '2.99', priceCurrency: 'USD' },
  da: { price: '29.00', priceCurrency: 'DKK' },
  sv: { price: '39.00', priceCurrency: 'SEK' },
  no: { price: '39.00', priceCurrency: 'NOK' },
} as const;

export const SUPPORT_EMAIL = 'support@iamjarl.com';
export const COMPANY_NAME = 'IAMJARL';
