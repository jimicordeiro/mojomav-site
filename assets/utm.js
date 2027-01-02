/* Method & Mastery attribution: keeps utm_* for the browser session, tags Stripe Payment Link URLs with
   client_reference_id, and sends a de-duplicated GA4 purchase event on the Stripe success return.
   Works alongside the existing GA4 tag (G-30BYKY39JC) in each page head; it only calls window.gtag. */
(function () {
  var KEY = "mm_utm", PENDING = "mm_checkout", SENT = "mm_purchases_sent";
  var FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var store = { get: function (s, k) { try { return JSON.parse(s.getItem(k) || "null"); } catch (e) { return null; } },
                set: function (s, k, v) { try { s.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var ss = window.sessionStorage, ls = window.localStorage;

  // 1. Capture: a landing with any utm_* replaces the session's values (last campaign wins within a session).
  var q = new URLSearchParams(location.search), found = {}, any = false;
  FIELDS.forEach(function (f) { var v = q.get(f); if (v) { found[f] = v.slice(0, 100); any = true; } });
  if (any) { found.landing = location.pathname; store.set(ss, KEY, found); }
  else if (!store.get(ss, KEY)) {
    try {
      var rh = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./i, "").toLowerCase() : "";
      var AI = { "chatgpt.com": 1, "chat.openai.com": 1, "claude.ai": 1, "gemini.google.com": 1, "perplexity.ai": 1, "copilot.microsoft.com": 1, "grok.com": 1 };
      if (AI[rh]) store.set(ss, KEY, { utm_source: rh, utm_medium: "ai-assistant", landing: location.pathname });
    } catch (e) {}
  }
  function utm() { return store.get(ss, KEY) || {}; }

  // 2. client_reference_id: Stripe allows up to 200 chars of letters, digits, "-" and "_".
  //    Format: mm1_<source>_<medium>_<campaign>_<content>, each part lowercased, other chars -> "-", max 40.
  function part(v) { return String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "x"; }
  function refId() {
    var u = utm();
    if (!u.utm_source && !u.utm_campaign) return "";
    return ("mm1_" + [u.utm_source, u.utm_medium, u.utm_campaign, u.utm_content].map(part).join("_")).slice(0, 200);
  }
  function decorate(url) {
    try {
      var x = new URL(url, location.href);
      if (x.hostname !== "buy.stripe.com") return url;
      var id = refId();
      if (id && !x.searchParams.has("client_reference_id")) x.searchParams.set("client_reference_id", id);
      return x.toString();
    } catch (e) { return url; }
  }
  // Remember what was started, so the success return can report it (the chocolate redirects carry no session id).
  function rememberCheckout(item) {
    var t = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    store.set(ls, PENDING, { id: t, at: Date.now(), item: item || {}, ref: refId() });
  }

  // Plain Stripe links (pickup, design packages): tag them just before navigation.
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="https://buy.stripe.com/"]') : null;
    if (!a) return;
    a.href = decorate(a.href);
    var card = a.closest("article, .cta-row");
    var h = card && (card.querySelector("h3") || (card.previousElementSibling && card.previousElementSibling.closest("h3")));
    rememberCheckout({ item_name: (a.getAttribute("data-item") || (h && h.textContent) || a.textContent || "").trim(),
                       price: parseFloat(a.getAttribute("data-price") || "0") || undefined, pickup: /pickup/i.test(a.className) });
  }, true);

  // 3. GA4 purchase on the Stripe success return, once per order.
  function sentList() { return store.get(ls, SENT) || []; }
  function markSent(id) { var l = sentList(); l.push(id); store.set(ls, SENT, l.slice(-50)); }
  function purchase(txid, item, value) {
    if (!txid || sentList().indexOf(txid) !== -1) return;
    markSent(txid);
    var u = utm(), p = { transaction_id: txid, currency: "USD", transport_type: "beacon" };
    if (value) p.value = value;
    if (item && item.item_name) p.items = [{ item_name: item.item_name, price: item.price, quantity: item.quantity || 1 }];
    if (u.utm_campaign) p.campaign_ref = refId();
    if (window.gtag) window.gtag("event", "purchase", p);
  }
  var path = location.pathname;
  if (q.get("ordered") === "1" && /^\/chocolate\/?$/.test(path)) {
    var pend = store.get(ls, PENDING);
    var fresh = pend && Date.now() - pend.at < 6 * 3600 * 1000;    // a checkout started in the last 6 hours
    var txid = q.get("session") || (fresh ? "mmc_" + pend.id : "");  // Stripe session id if the redirect ever adds it
    if (txid) {
      var item = fresh ? pend.item : {};
      purchase(txid, item, item.price ? item.price * (item.quantity || 1) + (item.shipping || 0) : undefined);
    }
    try { ls.removeItem(PENDING); } catch (e) {}
    // Drop the order params so a reload or a shared URL cannot fire it again (the banner is already shown by then).
    if (history.replaceState) history.replaceState(null, "", path + location.hash);
  }
  var pkg = { starter: 3500, signature: 7200, launch: 9800 };
  if (/\/design\/brief\.html$/.test(path) && q.get("session") && pkg[q.get("pkg")]) {
    purchase(q.get("session"), { item_name: "Design " + q.get("pkg"), price: pkg[q.get("pkg")] }, pkg[q.get("pkg")]);
  }

  window.MMUTM = { decorate: decorate, refId: refId, rememberCheckout: rememberCheckout, utm: utm };
})();
