// Interasia Lines
// Tracking page: one "B/L or Container No" box serves both search types. The page
// (Nuxt/Vue) holds several forms (vessel tracking, telex release, e-commerce login…),
// so the selectors are scoped to the Cargo Tracking form. Results land on
// /Service/ContainerList?query=<encrypted>, so a URL template isn't possible.
CARRIER_CONFIGS['IAAU'] = {
  scac:        'IAAU',
  // B/L numbers are searched whole, e.g. A98GX07222 (prefix A98G). Add other
  // 4-char B/L prefixes here as they turn up; unknown ones go to the manual picker.
  prefixes:          ['A98G', 'IAAU'],
  containerPrefixes: ['IAAU'],      // e.g. IAAU2070613
  stripPrefix: false,
  hostname:    'www.interasia.cc',
  url:         'https://www.interasia.cc/Service/Form?servicetype=0',
  inputSelectors: [
    'form[data-fetch-key^="formContainerSearch"] input[name="query"]',
    'input[name="query"]'
  ],
  submitSelectors: [
    '#containerSumbit',   // (sic) the site's own id spelling
    'form[data-fetch-key^="formContainerSearch"] input[type="submit"]'
  ],
  submitMethod: 'click',
  noFormSubmit: true,     // the Vue handler does the search; a native GET submit just reloads the form

  scrape() {
    // TODO: extract tracking results from Interasia page
  }
};
