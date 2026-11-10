// Yang Ming Marine Transport
CARRIER_CONFIGS['YMLU'] = {
  scac:     'YMLU',
  prefixes:    ['YMLU', 'YMJA'],
  containerPrefixes: ['YMLU', 'YMMU'],
  stripPrefix: false,
  hostname: 'www.yangming.com',
  url:      'https://www.yangming.com/en/esolution/cargo_tracking',
  inputSelectors: [
    // Redesigned (Next.js/HeroUI) page: a multi-number <textarea>. Enter adds a line
    // break there instead of searching, so we click the "Search" button below.
    'textarea[data-slot="input"]',
    'textarea',
    'input[id*="blNo" i]',
    'input[name*="blNo" i]',
    'input[id*="bl_no" i]',
    'input[name*="bl_no" i]',
    'input[id*="trackNo" i]',
    'input[name*="trackNo" i]',
    'input[id*="ref" i]',
    'input[name*="ref" i]',
    'input[placeholder*="B/L" i]',
    'input[placeholder*="booking" i]',
    'input[placeholder*="tracking" i]',
    'input[type="search"]',
    'input[type="text"]:not([type="hidden"])'
  ],
  submitSelectors: [],
  submitButtonText: 'Search',
  submitMethod: 'click',
  noFormSubmit: true,
  // Yang Ming's cookie banner ("…Agree") only appears once results render, after the
  // fill — so poll for it post-submit and dismiss it (the "Agree" text is matched
  // generically; no stable selector needed).
  consentPoll: true,

  scrape() {
    // TODO: extract tracking results from Yang Ming page
  }
};
