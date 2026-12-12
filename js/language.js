(function () {
  var copy = window.MAJA_COPY;
  if (!copy) return;

  function apply(lang, initial) {
    if (!copy[lang]) lang = "en";
    var pack = copy[lang];
    document.documentElement.lang = lang === "fr" ? "fr" : "en";

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = pack[el.getAttribute("data-i18n")];
      if (value == null) return;
      el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var value = pack[el.getAttribute("data-i18n-html")];
      if (value == null) return;
      el.innerHTML = value;
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      var value = pack[el.getAttribute("data-i18n-alt")];
      if (value) el.alt = value;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var value = pack[el.getAttribute("data-i18n-aria")];
      if (value) el.setAttribute("aria-label", value);
    });

    var titleKey = document.body.getAttribute("data-doc-title");
    if (titleKey && pack[titleKey]) document.title = pack[titleKey];
    var descKey = document.body.getAttribute("data-doc-desc");
    var desc = document.querySelector('meta[name="description"]');
    if (desc && descKey && pack[descKey]) desc.setAttribute("content", pack[descKey]);

    var ogTitle = document.querySelector('meta[property="og:title"]');
    var ogDesc = document.querySelector('meta[property="og:description"]');
    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogTitle && titleKey && pack[titleKey]) ogTitle.setAttribute("content", pack[titleKey]);
    if (ogDesc && descKey && pack[descKey]) ogDesc.setAttribute("content", pack[descKey]);
    if (ogLocale) ogLocale.setAttribute("content", lang === "fr" ? "fr_FR" : "en_US");

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      var on = btn.getAttribute("data-set-lang") === lang;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    if (!initial) {
      try {
        localStorage.setItem("maja-lang", lang);
        localStorage.setItem("maja-lang-selected", "1");
      } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent("maja-lang", { detail: { lang: lang } }));
  }

  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      apply(btn.getAttribute("data-set-lang"));
    });
  });

  var preferred = document.documentElement.getAttribute("data-default-lang");
  var start = preferred || "en";
  try {
    // Older pages saved English even when nobody touched the selector.
    var saved = localStorage.getItem("maja-lang");
    if (saved === "fr" || (saved === "en" && (!preferred || localStorage.getItem("maja-lang-selected")))) start = saved;
  } catch (e) {}
  apply(start, true);

  window.majaApplyLang = apply;
})();
