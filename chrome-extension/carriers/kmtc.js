// KMTC (Korea Marine Transport Co.)
// eKMTC is a Vue SPA with hash routing; the tracking page has a B/L / Booking selector
// (default "B/L No.") and one #blNo box. The B/L is searched whole, prefix included
// (e.g. KMTCSHKB118484). Container numbers are not searchable there, so no
// containerPrefixes — KMTC containers go to the manual picker.
CARRIER_CONFIGS['KMTC'] = {
  scac:        'KMTC',
  prefixes:    ['KMTC'],
  stripPrefix: false,
  hostname:    'www.ekmtc.com',
  url:         'https://www.ekmtc.com/index.html#/cargo-tracking',
  inputSelectors: [
    'input#blNo',
    'input[name="cargoSearchKey_BL"]'
  ],
  submitSelectors: [
    'button.button.blue.sh[type="submit"]',
    'button[type="submit"].sh'
  ],
  submitMethod: 'click',
  noFormSubmit: true,     // SPA: a native form submit would reload the page

  scrape() {
    // TODO: extract tracking results from eKMTC page
  }
};
