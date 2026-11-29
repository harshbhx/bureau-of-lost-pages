// The service worker's address, as a Trusted Types value. The site's CSP requires Trusted Types
// for script URLs, and this one policy only ever lets '/sw.js' through.

let policy = null;
export function swUrl() {
  try {
    policy ||= window.trustedTypes?.createPolicy('bolp', { createScriptURL: (u) => (u === '/sw.js' ? u : '') });
  } catch {
    /* already created in this document, or Trusted Types missing: fall back to the plain string */
  }
  return policy ? policy.createScriptURL('/sw.js') : '/sw.js';
}
