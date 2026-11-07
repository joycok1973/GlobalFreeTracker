// Offscreen document: copies text to the clipboard on request from the background.
// navigator.clipboard needs a focused page, so use the textarea + execCommand('copy')
// route, which works in an offscreen document with the clipboardWrite permission.
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.target !== 'offscreen' || message.action !== 'COPY_TO_CLIPBOARD') return;

  const ta = document.getElementById('clip');
  ta.value = message.text ?? '';
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  sendResponse({ ok });
});
