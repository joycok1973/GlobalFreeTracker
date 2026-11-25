// Hapag-Lloyd
CARRIER_CONFIGS['HLCU'] = {
  scac:     'HLCU',
  prefixes:    ['HLCU', 'HLXU'],
  containerPrefixes: ['HLBU', 'HLXU', 'HPLU', 'HLCU', 'UACU'], // UACU = legacy UASC
  stripPrefix: false,
  hostname: 'www.hapag-lloyd.com',
  url:      'https://www.hapag-lloyd.com/en/home.html',
  inputSelectors: [
    'input[placeholder*="B/L" i]',
    'input[placeholder*="booking" i]',
    'input[placeholder*="container" i]',
    'input[placeholder*="reference" i]',
    'input[placeholder*="tracking" i]',
    'input[id*="search" i]',
    'input[name*="search" i]',
    'input[id*="track" i]',
    'input[name*="track" i]',
    'input[type="search"]',
    'input[type="text"]:not([type="hidden"])'
  ],
  submitSelectors: [
    'button[type="submit"]',
    'button[id*="search" i]',
    'button[id*="track" i]'
  ],
  submitMethod: 'enter',

  // The home-page search redirects to the new Tracking app
  // (https://www.hapag-lloyd.com/solutions/tracking/#/), which asks for the number
  // again. When the tab lands there, the fill runs a second time with these overrides.
  followUp: {
    urlIncludes: '/solutions/tracking',
    inputSelectors: [
      'input[placeholder*="B/L" i]',            // "Container, Booking or B/L No."
      'input[placeholder*="Booking" i]',
      'input[placeholder*="Container" i]',
      'input[type="search"]',
      'input[type="text"]:not([type="hidden"])'
    ],
    submitSelectors: [
      'button[type="submit"]',
      'button[aria-label*="search" i]',
      'button[class*="search" i]',
      'button[id*="search" i]'
    ],
    // Wait for the page's Cloudflare check to show "Success!" before entering the number.
    waitForVerification: {
      tokenSelector:   'input[name="cf-turnstile-response"]',
      appearTimeoutMs: 8000,      // widget not shown within 8 s → fill right away
      timeoutMs:       90000      // give the check up to 90 s to pass
    },
    // The Tracking app opens a "Welcome to Tracking Beta!" tour dialog (1 of 3) over
    // the results — close it with its X button whenever it shows up.
    closePopup: {
      textMatch: 'Welcome to Tracking Beta|Tracking Beta',
      pollMs:    120000   // covers the Cloudflare wait + search + results render
    },
    submitMethod: 'click',
    submitNearInput: true,        // Search is a magnifier icon inside the input box, not a submit button
    noFormSubmit: true,           // never native-submit: it reloads the page and loses the number
    submitEnableWaitMs: 15000     // Search stays disabled until the Cloudflare check passes
  },

  scrape() {
    // TODO: extract tracking results from Hapag-Lloyd page
  }
};
