// Where Zepto and Swiggy send someone back after they sign in there. With Maligai installed the
// phone opens the app instead of this page; this page is the way back when it doesn't.
//
// The one-time code in the address is useless without the secret Maligai keeps on the phone
// (PKCE). Even so, this page sends it nowhere, stores nothing, and takes it out of the address bar.
(function () {
  var ERRORS = /^[a-z_]{1,64}$/;
  // Printable ASCII without spaces, as OAuth allows (RFC 6749 appendix A).
  var VALUE = /^[\x21-\x7e]{1,2048}$/;

  /** What the shop sent back: {state: 'ok', link}, {state: 'cancelled'|'failed', link} or {state: 'none'}. */
  function read(shop, search) {
    var q = new URLSearchParams(search || '');
    function one(k) { var v = q.getAll(k); return v.length === 1 && VALUE.test(v[0]) ? v[0] : null; }
    var code = one('code'), state = one('state'), error = one('error'), iss = one('iss');
    if (error && ERRORS.test(error)) {
      var back = new URLSearchParams({ error: error });
      if (state) back.set('state', state);
      return { state: error === 'access_denied' ? 'cancelled' : 'failed', link: 'maligai://connect/' + shop + '?' + back };
    }
    if (code && state) {
      var ok = new URLSearchParams({ code: code, state: state });
      if (iss) ok.set('iss', iss);
      return { state: 'ok', link: 'maligai://connect/' + shop + '?' + ok };
    }
    return { state: q.has('code') || q.has('state') || q.has('error') ? 'failed' : 'none' };
  }

  if (typeof module !== 'undefined') { module.exports = { read: read }; return; }
  var r = read(document.documentElement.dataset.shop, location.search);
  // Out of the address bar and history, so it can't be copied or shared by accident.
  if (location.search) history.replaceState(null, '', location.pathname);
  document.getElementById(r.state).hidden = false;
  if (r.link) document.querySelector('#' + r.state + ' a').href = r.link;
})();
