/* Florida-only checkout gate for chocolate Order buttons.
   Buttons carry data-ship-gate (product name) and data-checkout (the Stripe Payment Link).
   Florida continues to the link. Any other state sees "Out-of-state shipping coming soon" and a waitlist form.
   Pickup links ("Local pickup, St. Augustine") are not gated. */
(function () {
  var STATES = ["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","District of Columbia","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming","Outside the United States"];
  var backdrop, panel, trigger, current = { product: "", url: "" }, lastState = "";

  function track(name, extra) {
    try { if (window.gtag) { var p = { transport_type: "beacon", item_name: current.product }; for (var k in extra) p[k] = extra[k]; window.gtag("event", name, p); } } catch (e) {}
  }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function build() {
    if (backdrop) return;
    var opts = '<option value="" selected>Select your state</option>' + STATES.map(function (s) { return '<option>' + s + '</option>'; }).join("");
    backdrop = el("div", "gate-backdrop");
    backdrop.hidden = true;
    backdrop.innerHTML =
      '<div class="gate-panel" role="dialog" aria-modal="true" aria-labelledby="gate-title">' +
      '<button type="button" class="gate-close" aria-label="Close">&times;</button>' +

      '<div class="gate-step" data-step="pick">' +
        '<div class="gate-eyebrow">Shipping</div>' +
        '<h2 id="gate-title">Where are we shipping?</h2>' +
        '<p class="gate-product"></p>' +
        '<div class="gate-field"><label for="gate-state">State</label><select id="gate-state" class="is-empty">' + opts + '</select></div>' +
        '<p class="gate-fine">We make and ship chocolate within Florida. Choose your state to continue.</p>' +
      '</div>' +

      '<div class="gate-step" data-step="florida" hidden>' +
        '<div class="gate-eyebrow">Florida</div>' +
        '<h2>Shipping to Florida.</h2>' +
        '<p class="gate-lead">Your order ships from St. Augustine. You will enter your delivery address at checkout, and it must be in Florida.</p>' +
        '<p class="gate-product"></p>' +
        '<button type="button" class="gate-btn" data-go>Continue to checkout</button>' +
        '<button type="button" class="gate-back" data-back>Change state</button>' +
      '</div>' +

      '<div class="gate-step" data-step="out" hidden>' +
        '<div class="gate-eyebrow">Out-of-state</div>' +
        '<h2>Out-of-state shipping coming soon</h2>' +
        '<p class="gate-lead">For now we ship chocolate within Florida only. Leave your details and we will write to you first when we ship to your state. You will not be charged.</p>' +
        '<form novalidate>' +
          '<div class="gate-field"><label for="gate-name">Name</label><input id="gate-name" name="name" autocomplete="name" required></div>' +
          '<div class="gate-field"><label for="gate-email">Email</label><input id="gate-email" name="email" type="email" autocomplete="email" spellcheck="false" required></div>' +
          '<div class="gate-field"><label for="gate-state2">State</label><select id="gate-state2" name="state" required>' + opts + '</select></div>' +
          '<div class="gate-field"><label for="gate-product">Product you want</label><input id="gate-product" name="product" readonly></div>' +
          '<div class="gate-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
          '<p class="gate-error" role="alert" hidden></p>' +
          '<button type="submit" class="gate-btn">Join the waitlist</button>' +
        '</form>' +
        '<p class="gate-fine">We use your details only to tell you when chocolate ships to your state.</p>' +
        '<button type="button" class="gate-back" data-back>Change state</button>' +
      '</div>' +

      '<div class="gate-step" data-step="done" hidden>' +
        '<div class="gate-eyebrow">Thank you</div>' +
        '<h2>You are on the list.</h2>' +
        '<p class="gate-ok"></p>' +
        '<p class="gate-fine done-note"></p>' +
        '<button type="button" class="gate-btn" data-close>Back to the chocolate</button>' +
      '</div>' +
      '</div>';
    document.body.appendChild(backdrop);
    panel = backdrop.querySelector(".gate-panel");

    var sel = panel.querySelector("#gate-state");
    var sel2 = panel.querySelector("#gate-state2");
    sel.addEventListener("change", function () { sel.classList.toggle("is-empty", !sel.value); choose(sel.value); });
    sel2.addEventListener("change", function () { if (sel2.value === "Florida") choose("Florida"); else lastState = sel2.value; });
    panel.querySelector(".gate-close").addEventListener("click", close);
    panel.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", close); });
    panel.querySelectorAll("[data-back]").forEach(function (b) { b.addEventListener("click", function () { sel.value = ""; sel.classList.add("is-empty"); show("pick"); sel.focus(); }); });
    panel.querySelector("[data-go]").addEventListener("click", go);
    panel.querySelector("form").addEventListener("submit", submitWaitlist);
    backdrop.addEventListener("mousedown", function (e) { if (e.target === backdrop) close(); });
    document.addEventListener("keydown", function (e) {
      if (backdrop.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        var f = Array.prototype.filter.call(panel.querySelectorAll("button,select,input,a[href]"), function (n) { return !n.disabled && n.offsetParent !== null && n.tabIndex !== -1; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
      }
    });
  }

  function show(step) {
    panel.querySelectorAll(".gate-step").forEach(function (s) { s.hidden = s.getAttribute("data-step") !== step; });
  }

  function open(link) {
    build();
    trigger = link;
    current.product = link.getAttribute("data-ship-gate") || "";
    current.url = link.getAttribute("data-checkout") || "";
    current.item = { item_name: current.product, price: parseFloat(link.getAttribute("data-price") || "0") || undefined,
                     quantity: parseInt(link.getAttribute("data-min-qty") || "1", 10), shipping: parseFloat(link.getAttribute("data-shipping") || "0") };
    panel.querySelectorAll(".gate-product").forEach(function (p) { p.textContent = current.product; });
    panel.querySelector("#gate-product").value = current.product;
    var sel = panel.querySelector("#gate-state");
    sel.value = ""; sel.classList.add("is-empty");
    panel.querySelector("#gate-state2").value = "";
    panel.querySelector(".gate-error").hidden = true;
    show("pick");
    backdrop.hidden = false;
    document.documentElement.classList.add("gate-open");
    requestAnimationFrame(function () { backdrop.classList.add("is-in"); sel.focus(); });
    track("ship_gate_open");
  }

  function close() {
    backdrop.classList.remove("is-in");
    backdrop.hidden = true;
    document.documentElement.classList.remove("gate-open");
    if (trigger && trigger.focus) trigger.focus();
  }

  function choose(state) {
    if (!state) return;
    lastState = state;
    if (state === "Florida") {
      show("florida");
      track("ship_gate_florida");
      panel.querySelector("[data-go]").focus();
    } else {
      panel.querySelector("#gate-state2").value = state;
      show("out");
      track("ship_gate_out_of_state", { state: state });
      panel.querySelector("#gate-name").focus();
    }
  }

  function go() {
    if (!current.url) return;
    var url = window.MMUTM ? window.MMUTM.decorate(current.url) : current.url;
    if (window.MMUTM) window.MMUTM.rememberCheckout(current.item);
    track("begin_checkout", { link_url: url });
    window.location.href = url;
  }

  function submitWaitlist(e) {
    e.preventDefault();
    var f = e.target, err = panel.querySelector(".gate-error");
    var name = f.name.value.trim(), email = f.email.value.trim(), state = f.state.value, product = f.product.value;
    err.hidden = true;
    if (f.website.value) { finish(name, state, product, true); return; }   // honeypot: pretend success
    if (!name) { err.textContent = "Please add your name."; err.hidden = false; f.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = "Please add a valid email address."; err.hidden = false; f.email.focus(); return; }
    if (!state) { err.textContent = "Please choose your state."; err.hidden = false; f.state.focus(); return; }
    if (state === "Florida") { choose("Florida"); return; }

    var cfg = window.MOJOMAV_WAITLIST || {};
    if (cfg.endpoint && cfg.fields && cfg.fields.email) {
      var body = new URLSearchParams();
      body.append(cfg.fields.name, name); body.append(cfg.fields.email, email);
      body.append(cfg.fields.state, state); body.append(cfg.fields.product, product);
      fetch(cfg.endpoint, { method: "POST", mode: "no-cors", body: body })
        .then(function () { finish(name, state, product, false); })
        .catch(function () { err.textContent = "That did not go through. Please try again, or write to " + (cfg.mailto || "chocolate@mojomav.com") + "."; err.hidden = false; });
    } else {
      var to = cfg.mailto || "chocolate@mojomav.com";
      var subject = "Waitlist: " + product + " (" + state + ")";
      var text = "Please add me to the out-of-state waitlist.\n\nName: " + name + "\nEmail: " + email + "\nState: " + state + "\nProduct: " + product + "\n";
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
      finish(name, state, product, false, true);
    }
  }

  function finish(name, state, product, silent, viaMail) {
    panel.querySelector(".gate-ok").textContent = product + (state ? " \u00b7 " + state : "");
    panel.querySelector(".done-note").textContent = viaMail
      ? "Your email app should have opened with your details. Press send to finish, and we will write when we ship to your state."
      : "We will write to you first when we ship to your state. You have not been charged.";
    show("done");
    if (!silent) track("generate_lead", { state: state, lead_type: "out_of_state_waitlist" });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[data-ship-gate]") : null;
    if (!a) return;
    e.preventDefault();
    open(a);
  });
})();
