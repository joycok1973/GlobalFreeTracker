// Emu Lines
// The General Tracking page (Blazor) has Department (Export/Import) + Document
// (S/Bill / B/L / Container) selects; Search opens the results in a new tab at
// generaltracking/trackingdetail?dept=..&doctype=..&docvalue=.. — so we open that
// results URL directly (no form filling). Export ("SE") is where B/Ls like
// CA26S0000272 are found; Import ("SI") returns "DETAIL NOT FOUND" for them.
CARRIER_CONFIGS['EMUL'] = {
  scac:        'EMUL',
  // B/L numbers are searched whole, e.g. CA26S0000272 (prefix CA26). The prefix
  // looks year-based, so add new ones (CA27, …) here as they turn up; unknown ones
  // go to the manual picker.
  prefixes:          ['CA26'],
  containerPrefixes: [],
  stripPrefix: false,
  hostname:    'emulines.cloud',
  url:         'https://emulines.cloud/web-app-qa/generaltracking/landing',
  urlTemplateByType: {
    bl:        'https://emulines.cloud/web-app-qa/generaltracking/trackingdetail?dept=SE&doctype=BlNo&docvalue={bookingNo}',
    container: 'https://emulines.cloud/web-app-qa/generaltracking/trackingdetail?dept=SE&doctype=CntrNo&docvalue={bookingNo}'
  },
  inputSelectors: [],
  submitSelectors: [],
  submitMethod: 'none',

  scrape() {
    // TODO: extract tracking results from Emu Lines page
  }
};
