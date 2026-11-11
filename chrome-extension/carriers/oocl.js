// OOCL (Orient Overseas Container Line)
// Tracking runs on OOCL's signed-in Control Tower (My OOCL Center) cargo-tracking
// page. The public www.oocl.com tracker sits behind a Cloudflare bot check that
// blocked automated filling, so we use the MOC page instead.
//
// Sign-in: the page requires a My OOCL Center session. If the user isn't signed in,
// OOCL redirects to moc.oocl.com's sign-in page — the extension never types
// credentials; the user signs in themselves (once per browser session) and re-runs
// the search. We hold no host permission for moc.oocl.com, so nothing is ever
// injected into the sign-in page.
CARRIER_CONFIGS['OOLU'] = {
  scac: 'OOLU',
  prefixes: ['OOLU', 'OOCL'],
  containerPrefixes: ['OOLU', 'OOCU'],
  stripPrefix: false,
  hostname: 'controltower.digital.oocl.com',
  url: 'https://controltower.digital.oocl.com/scct/moc/ct/cargoTrackingSearch',

  // React + Ant Design SPA: the form renders after 'complete', so no
  // injectOnComplete here — the engine's SPA observer waits for the input.
  inputSelectors: ['input.search-input'],
  submitSelectors: ['button.search-btn'],
  submitMethod: 'click',
  typeMethod: 'instant',

  // Ant Design select (.search-type-select): "Booking No." (default) ·
  // "B/L No." · "Container No.". Options are .ant-select-item-option divs rendered
  // into a popup after the selector is pressed. Selected before typing.
  searchType: {
    triggerSelector: '.search-type-select .ant-select-selector',
    optionSelector: '.ant-select-dropdown .ant-select-item-option',
    labels: {
      container: 'Container No.',
      bl: 'B/L No.'
    }
  },

  scrape() {
    // TODO: extract tracking results from the Control Tower page
  }
};
