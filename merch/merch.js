/* Merch catalog, Quince-style cards, bag, and Stripe payment-link checkout. */
(function () {
  var BAG_KEY = "mm_merch_bag";
  var PENDING_KEY = "mm_merch_pending";
  var CATALOG = [
    {
      slug: "design-tee", sku: "MMD-TEE", line: "design",
      title: "MoJoMav Design Tee", price: 36,
      stripe_price_id: "price_1UnK7s3Dnw7CtjD8FkyM9rIK",
      checkout: "https://buy.stripe.com/8x2fZa7Oh47R9KR4R5eME0Q",
      external_id_template: "MMD-TEE-{color}-{size}",
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: [
        { label: "Cacao Bean", token: "PEPPER", hex: "#5a4336", src: "assets/pf_mock_tee-1-cacao_main.jpg" },
        { label: "Cacao Butter", token: "IVORY", hex: "#efe6d4", src: "assets/pf_mock_tee-2-cacao_main.jpg" }
      ]
    },
    {
      slug: "design-tee-womens", sku: "MMD-TEE-WOMENS", line: "design",
      title: "MoJoMav Design Tee – Women's", price: 36,
      stripe_price_id: "price_1UnK853Dnw7CtjD8gcmvuCWi",
      checkout: "https://buy.stripe.com/9B69AMd8B9sbg9f6ZdeME0R",
      external_id_template: "MMD-TEE-W-{color}-{size}",
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: [
        { label: "Cacao Bean", token: "VBROWN", hex: "#5a4336", src: "assets/pf_mock_tee-womens-1-cacao_main.jpg" },
        { label: "Cacao Butter", token: "NATURAL", hex: "#efe6d4", src: "assets/pf_mock_tee-womens-2-cacao_main.jpg" }
      ]
    },
    {
      slug: "design-hat", sku: "MMD-HAT", line: "design",
      title: "MoJoMav Design Hat", price: 36,
      stripe_price_id: "price_1UnK8f3Dnw7CtjD8Y0n9xkDT",
      checkout: "https://buy.stripe.com/14AaEQfgJbAjf5b6ZdeME0V",
      external_id_template: "MMD-HAT-{color}-OS",
      sizes: ["OS"],
      colors: [
        { label: "Cacao Bean", token: "DKGREY", hex: "#5a4336", src: "assets/merch-mmd-hat-1-cacao-web-v4.jpg" },
        { label: "Cacao Butter", token: "KHAKI", hex: "#cbb892", src: "assets/merch-mmd-hat-2-cacao-web-v6.jpg" }
      ]
    },
    {
      slug: "design-dieline-tote", sku: "MMD-TOTE-DIELINE", line: "design",
      title: "MoJoMav Design Dieline Tote", price: 45,
      stripe_price_id: "price_1UnK8M3Dnw7CtjD8NLDcSrto",
      checkout: "https://buy.stripe.com/4gMeV6d8B47RcX30APeME0T",
      external_id_template: "MMD-TOTE-DIELINE-{color}-OS",
      sizes: ["OS"],
      colors: [
        { label: "Cacao Bean", token: "BLACK", hex: "#2b2a28", src: "assets/pf_mock_tote-dieline-1-cacao_main.jpg" },
        { label: "Cacao Butter", token: "CREAM", hex: "#efe6d4", src: "assets/pf_mock_tote-dieline-2-cacao_main.jpg" }
      ]
    },
    {
      slug: "design-spiral-dotted-notebook", sku: "MMD-NOTEBOOK", line: "design",
      title: "MoJoMav Design Spiral Dotted Notebook", price: 27,
      stripe_price_id: "price_1UnK8w3Dnw7CtjD8sjnWaOTZ",
      checkout: "https://buy.stripe.com/7sY6oA7Oh5bV0ah1ETeME0X",
      external_id_template: "MMD-NOTEBOOK-WHITE-OS",
      sizes: ["OS"],
      colors: [
        { label: "Cacao Bean", token: "WHITE", hex: "#5a4336", src: "assets/merch-mmd-notebook-dotted-1-cacao-web-v2.jpg" }
      ]
    },
    {
      slug: "chocolate-bean-to-bar-tee", sku: "MM-TEE-BEAN-TO-BAR", line: "chocolate",
      title: "Bean to Bar Tee", price: 36,
      stripe_price_id: "price_1UocyP3Dnw7CtjD8VkWhNz49",
      checkout: "https://buy.stripe.com/5kQ5kwc4xdIr4qx0APeME1k",
      external_id_template: "MM-TEE-BEAN-TO-BAR-{color}-{size}",
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: [
        { label: "Cacao Bean", token: "ESPRESSO", hex: "#5a4336", src: "assets/merch-mm-tee-bean-to-bar-1-cacao-bean-web-v12.jpg" },
        { label: "Cacao Butter", token: "IVORY", hex: "#efe6d4", src: "assets/merch-mm-tee-bean-to-bar-1-cacao-butter-web-v12.jpg" }
      ]
    },
    {
      slug: "chocolate-bean-to-bar-tee-womens", sku: "MM-TEE-W-BEAN-TO-BAR", line: "chocolate",
      title: "Bean to Bar Tee – Women's", price: 36,
      stripe_price_id: "price_1UocyQ3Dnw7CtjD8YmBOevj0",
      checkout: "https://buy.stripe.com/7sYfZa2tXdIrf5b97leME1l",
      external_id_template: "MM-TEE-W-BEAN-TO-BAR-{color}-{size}",
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: [
        { label: "Cacao Bean", token: "VBROWN", hex: "#5a4336", src: "assets/merch-mm-tee-bean-to-bar-womens-1-cacao-bean-web-v12.jpg" },
        { label: "Cacao Butter", token: "NATURAL", hex: "#efe6d4", src: "assets/merch-mm-tee-bean-to-bar-womens-1-cacao-butter-web-v12.jpg" }
      ]
    },
    {
      slug: "chocolate-map-tee", sku: "MM-TEE-ORIGIN", line: "chocolate",
      title: "Map Tee", price: 36,
      stripe_price_id: "price_1UnK7c3Dnw7CtjD8h2Q9qJhl",
      checkout: "https://buy.stripe.com/4gM4gs3y10VF2ip2IXeME1m",
      external_id_template: "MM-TEE-ORIGIN-{color}-{size}",
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: [
        { label: "Cacao Bean", token: "ESPRESSO", hex: "#5a4336", src: "assets/merch-mm-tee-origin-1-cacao-bean-web-v12.jpg" },
        { label: "Cacao Butter", token: "IVORY", hex: "#efe6d4", src: "assets/merch-mm-tee-origin-1-cacao-butter-web-v12.jpg" }
      ]
    },
    {
      slug: "chocolate-map-tee-womens", sku: "MM-TEE-ORIGIN-WOMENS", line: "chocolate",
      title: "Map Tee – Women's", price: 36,
      stripe_price_id: "price_1UnK7k3Dnw7CtjD8Ckw0wUvZ",
      checkout: "https://buy.stripe.com/6oU00c5G97k3cX3fvJeME1n",
      external_id_template: "MM-TEE-W-ORIGIN-{color}-{size}",
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: [
        { label: "Cacao Bean", token: "VBROWN", hex: "#5a4336", src: "assets/merch-mm-tee-origin-womens-1-cacao-bean-web-v12.jpg" },
        { label: "Cacao Butter", token: "NATURAL", hex: "#efe6d4", src: "assets/merch-mm-tee-origin-womens-1-cacao-butter-web-v12.jpg" }
      ]
    },
    {
      slug: "chocolate-hoodie", sku: "MM-HOODIE", line: "chocolate",
      title: "Chocolate Hoodie", price: 81,
      stripe_price_id: "price_1UocyR3Dnw7CtjD87ilgLohD",
      checkout: "https://buy.stripe.com/bJe7sE6Kd7k3e175V9eME1r",
      external_id_template: "MM-HOODIE-CHARCOALSOLID-{size}",
      sizes: ["S", "M", "L", "XL", "2XL"],
      colors: [
        { label: "Cacao Butter", token: "CHARCOALSOLID", hex: "#efe6d4", src: "assets/merch-mm-hoodie-1-cacao-web-v4.jpg", srcBack: "assets/merch-mm-hoodie-2-cacao-web-v4.jpg" }
      ]
    }
  ];

  function bySlug(slug) {
    for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].slug === slug) return CATALOG[i];
    return null;
  }
  function colorOf(item, token) {
    for (var i = 0; i < item.colors.length; i++) if (item.colors[i].token === token) return item.colors[i];
    return item.colors[0];
  }
  function externalId(item, color, size) {
    return item.external_id_template.replace("{color}", color.token).replace("{size}", size);
  }
  function money(n) { return "$" + n; }
  function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; } catch (e) { return fallback; }
  }
  function bag() { return load(BAG_KEY, []); }
  function saveBag(items) { store(BAG_KEY, items); renderBagCount(); }

  var addState = { item: null, color: null, size: null };
  var addDrawer, bagDrawer, backdrop;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function renderBagCount() {
    var n = bag().reduce(function (sum, row) { return sum + (row.qty || 1); }, 0);
    $all("[data-bag-count]").forEach(function (el) { el.textContent = String(n); });
    var orderCta = $("[data-merch-order]");
    var bagBtn = $("[data-open-bag]");
    if (orderCta) orderCta.hidden = n > 0;
    if (bagBtn) bagBtn.hidden = n === 0;
  }

  function cardHtml(item) {
    var color = item.colors[0];
    var swatches = item.colors.map(function (c, idx) {
      return '<button type="button" class="swatch" style="--swatch:' + c.hex + '" aria-pressed="' + (idx === 0 ? "true" : "false") + '" aria-label="' + c.label + '" title="' + c.label + '" data-token="' + c.token + '"></button>';
    }).join("");
    return (
      '<article class="card" data-sku="' + item.sku + '" data-slug="' + item.slug + '" data-color="' + color.token + '">' +
        '<button type="button" class="shot" data-open-add aria-label="Add ' + item.title + ' to bag">' +
          '<img src="' + color.src + '" alt="' + item.title + '" width="1000" height="1000">' +
        "</button>" +
        '<div class="body">' +
          '<h3 data-open-add>' + item.title + "</h3>" +
          '<div class="price">' + money(item.price) + "</div>" +
          '<div class="swatches" role="group" aria-label="' + item.title + ' color">' + swatches + "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderCatalog() {
    var design = $("#design-cards");
    var choc = $("#chocolate-cards");
    if (design) design.innerHTML = CATALOG.filter(function (i) { return i.line === "design"; }).map(cardHtml).join("");
    if (choc) choc.innerHTML = CATALOG.filter(function (i) { return i.line === "chocolate"; }).map(cardHtml).join("");
  }

  function setCardColor(card, token) {
    var item = bySlug(card.getAttribute("data-slug"));
    var color = colorOf(item, token);
    card.setAttribute("data-color", color.token);
    var img = $(".shot img", card);
    if (img) { img.src = color.src; img.alt = item.title; }
    $all(".swatch", card).forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-token") === color.token ? "true" : "false");
    });
  }

  function openBackdrop() { if (backdrop) backdrop.hidden = false; document.body.style.overflow = "hidden"; }
  function closeDrawers() {
    if (addDrawer) addDrawer.hidden = true;
    if (bagDrawer) bagDrawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function fillAddDrawer() {
    var item = addState.item, color = addState.color;
    $("#add-title").textContent = item.title;
    $("#add-price").textContent = money(item.price);
    $("#add-shot").src = color.src;
    $("#add-shot").alt = item.title;
    var sw = $("#add-swatches");
    sw.innerHTML = item.colors.map(function (c) {
      return '<button type="button" class="swatch" style="--swatch:' + c.hex + '" aria-pressed="' + (c.token === color.token ? "true" : "false") + '" aria-label="' + c.label + '" title="' + c.label + '" data-token="' + c.token + '"></button>';
    }).join("");
    var sizes = $("#add-sizes");
    var sizeWrap = $("#add-size-wrap");
    if (item.sizes.length === 1 && item.sizes[0] === "OS") {
      sizeWrap.hidden = true;
      addState.size = "OS";
    } else {
      sizeWrap.hidden = false;
      sizes.innerHTML = item.sizes.map(function (sz) {
        return '<button type="button" class="size-opt" data-size="' + sz + '" aria-pressed="' + (addState.size === sz ? "true" : "false") + '">' + sz + "</button>";
      }).join("");
    }
    $("#add-error").hidden = true;
  }

  function openAdd(card) {
    var item = bySlug(card.getAttribute("data-slug"));
    addState.item = item;
    addState.color = colorOf(item, card.getAttribute("data-color"));
    addState.size = item.sizes.length === 1 ? item.sizes[0] : null;
    fillAddDrawer();
    bagDrawer.hidden = true;
    addDrawer.hidden = false;
    openBackdrop();
    $("#add-close").focus();
  }

  function renderBag() {
    var list = $("#bag-list");
    var empty = $("#bag-empty");
    var checkout = $("#bag-checkout");
    var note = $("#bag-note");
    var items = bag();
    if (!items.length) {
      list.innerHTML = "";
      empty.hidden = false;
      checkout.hidden = true;
      note.hidden = true;
      return;
    }
    empty.hidden = true;
    checkout.hidden = false;
    note.hidden = items.length < 2;
    list.innerHTML = items.map(function (row, idx) {
      var item = bySlug(row.slug);
      var color = colorOf(item, row.color);
      var sizeLabel = row.size === "OS" ? "" : " · " + row.size;
      return (
        "<li>" +
          '<img src="' + color.src + '" alt="' + item.title + '">' +
          "<div><h3>" + item.title + "</h3><p>" + money(item.price) + " · " + color.label + sizeLabel + "</p></div>" +
          '<button type="button" class="bag-remove" data-remove="' + idx + '">Remove</button>' +
        "</li>"
      );
    }).join("");
  }

  function openBag() {
    renderBag();
    addDrawer.hidden = true;
    bagDrawer.hidden = false;
    openBackdrop();
    $("#bag-close").focus();
  }

  function addCurrentToBag() {
    var item = addState.item;
    if (!item) return;
    if (!addState.size) {
      $("#add-error").hidden = false;
      return;
    }
    var items = bag();
    var color = addState.color;
    items.push({
      slug: item.slug,
      color: color.token,
      size: addState.size,
      qty: 1,
      stripe_price_id: item.stripe_price_id,
      external_id: externalId(item, color, addState.size),
      checkout: item.checkout
    });
    saveBag(items);
    openBag();
  }

  function checkoutBag() {
    var items = bag();
    if (!items.length) return;
    var row = items[0];
    var item = bySlug(row.slug);
    try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ slug: row.slug, color: row.color, size: row.size })); } catch (e) {}
    if (window.gtag) window.gtag("event", "begin_checkout", { item_name: item.title, transport_type: "beacon" });
    var url = item.checkout;
    if (window.MMUTM && window.MMUTM.decorate) url = window.MMUTM.decorate(url);
    window.location.href = url;
  }

  function consumePending() {
    var params = new URLSearchParams(location.search);
    if (params.get("ordered") !== "1") return;
    var banner = $("#ordered");
    if (banner) banner.hidden = false;
    var pending = null;
    try { pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null"); } catch (e) {}
    if (pending) {
      var items = bag();
      var idx = -1;
      for (var i = 0; i < items.length; i++) {
        if (items[i].slug === pending.slug && items[i].color === pending.color && items[i].size === pending.size) { idx = i; break; }
      }
      if (idx !== -1) { items.splice(idx, 1); saveBag(items); }
      try { sessionStorage.removeItem(PENDING_KEY); } catch (e) {}
    }
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.hash);
  }

  function bind() {
    document.addEventListener("click", function (event) {
      var sw = event.target.closest(".card .swatch");
      if (sw) {
        event.preventDefault();
        setCardColor(sw.closest(".card"), sw.getAttribute("data-token"));
        return;
      }
      var open = event.target.closest("[data-open-add]");
      if (open) {
        openAdd(open.closest(".card"));
        return;
      }
      if (event.target.closest("[data-open-bag]")) { openBag(); return; }
      if (event.target === backdrop || event.target.closest("[data-close-drawer]")) { closeDrawers(); return; }
      var addSw = event.target.closest("#add-swatches .swatch");
      if (addSw) {
        addState.color = colorOf(addState.item, addSw.getAttribute("data-token"));
        fillAddDrawer();
        var card = document.querySelector('.card[data-slug="' + addState.item.slug + '"]');
        if (card) setCardColor(card, addState.color.token);
        return;
      }
      var sizeBtn = event.target.closest("#add-sizes .size-opt");
      if (sizeBtn) {
        addState.size = sizeBtn.getAttribute("data-size");
        fillAddDrawer();
        return;
      }
      var remove = event.target.closest("[data-remove]");
      if (remove) {
        var items = bag();
        items.splice(parseInt(remove.getAttribute("data-remove"), 10), 1);
        saveBag(items);
        renderBag();
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeDrawers();
    });
    $("#add-submit").addEventListener("click", addCurrentToBag);
    $("#bag-checkout").addEventListener("click", checkoutBag);
  }

  addDrawer = $("#add-drawer");
  bagDrawer = $("#bag-drawer");
  backdrop = $("#drawer-backdrop");
  bind();
  renderBagCount();
  consumePending();
})();
