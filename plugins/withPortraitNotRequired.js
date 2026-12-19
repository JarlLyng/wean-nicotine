/**
 * Expo config plugin: portrait is not a required hardware feature (#456).
 *
 * `orientation: 'portrait'` makes the activity request a screen orientation,
 * and Android then treats `android.hardware.screen.portrait` as required, so
 * Google Play filters out devices that don't report it and warns at each
 * production release. Android's <uses-feature> reference says to keep the
 * orientation and declare the feature with required="false" when the app
 * doesn't truly need it. Every phone supports portrait, so this only widens
 * availability; the app still runs in portrait.
 */
const { withAndroidManifest } = require('expo/config-plugins');

const FEATURE = 'android.hardware.screen.portrait';

function withPortraitNotRequired(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    const features = (manifest['uses-feature'] ?? []).filter(
      (feature) => feature.$?.['android:name'] !== FEATURE,
    );
    features.push({ $: { 'android:name': FEATURE, 'android:required': 'false' } });
    manifest['uses-feature'] = features;
    return config;
  });
}

module.exports = withPortraitNotRequired;
