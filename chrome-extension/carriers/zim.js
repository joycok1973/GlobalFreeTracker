// ZIM Integrated Shipping Services
CARRIER_CONFIGS['ZIMU'] = {
  scac:     'ZIMU',
  prefixes:    ['ZIMU'],
  containerPrefixes: ['ZIMU', 'ZCSU', 'ZCLU', 'JXLU'],
  stripPrefix: false,
  hostname: 'www.zim.com',
  url:      'https://www.zim.com/tools/track-a-shipment',
  // The tracking form is rendered inside the <tracing-v1> web component's open
  // shadow root, so the fill engine must query there instead of the document.
  shadowHost: 'tracing-v1',
  inputSelectors: [
    'input[id^="shipment-main-search" i]',
    'input[id*="track" i]',
    'input[name*="track" i]',
    'input[id*="search" i]',
    'input[name*="search" i]',
    'input[placeholder*="B/L" i]',
    'input[placeholder*="booking" i]',
    'input[placeholder*="tracking" i]',
    'input[placeholder*="shipment" i]',
    'input[placeholder*="reference" i]',
    'input[type="search"]',
    'input[type="text"]:not([type="hidden"])'
  ],
  submitSelectors: [
    'input[class*="chipsSearchButton" i][type="submit"]',   // CSS-module class, e.g. _chipsSearchButton_1wbs6_132
    'input.chips-search-button[type="submit"]',
    'input[type="submit"][value="Search"]'
  ],
  submitMethod: 'click',

  scrape() {
    // TODO: extract tracking results from ZIM page
  }
};
