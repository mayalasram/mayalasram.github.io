(function () {
  var nodes = document.querySelectorAll("[data-featured-root]");
  if (!nodes.length) return;

  var data = null;

  function lang() {
    return document.documentElement.lang === "fr" ? "fr" : "en";
  }

  function pick(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value[lang()] || value.en || "";
  }

  function clock(seconds) {
    if (typeof seconds !== "number" || !isFinite(seconds)) return "";
    var total = Math.round(seconds);
    var minutes = Math.floor(total / 60);
    var secs = total % 60;
    return minutes + ":" + (secs < 10 ? "0" : "") + secs;
  }

  function fillLibraryFeature() {
    var section = document.querySelector('[data-i18n="kicker-library"]');
    if (!section) return;
    section = section.closest("section");
    if (!section) return;

    var kicker = section.querySelector('[data-i18n="kicker-library"]');
    var heading = section.querySelector('[data-i18n="library-title"]');
    var description = section.querySelector('[data-i18n="library-preview"]');
    var link = section.querySelector('[data-i18n="library-link"]');
    if (!kicker || !heading || !description || !link) return;

    var fr = lang() === "fr";
    kicker.textContent = fr ? "À découvrir" : "Featured";
    heading.textContent = fr ? "Ma bibliothèque sonore" : "My library";
    description.textContent = fr
      ? "Découvrez des extraits de mes prises de son. La bibliothèque propose actuellement A Walk in La Marsa ; pour toute demande de licence ou d’accès à la collection complète, contactez-moi par e-mail."
      : "Explore listening previews from my field recordings. The library currently features A Walk in La Marsa; licensing and access to the full collection are available by email.";
    link.textContent = fr ? "Découvrir la bibliothèque" : "Explore the library";

    var panel = description.parentElement;
    if (panel && !panel.classList.contains("panel")) panel.classList.add("panel");
    link.classList.add("btn");
    link.classList.add("btn-ghost");
  }

  function fill() {
    if (!data) return;
    var fr = lang() === "fr";
    var duration = clock(data.durationSeconds);
    var specs = [data.location, duration].filter(Boolean).join(" · ");
    var preview = data.previewFormat ? ((fr ? "Aperçu : " : "Preview: ") + data.previewFormat) : "";
    if (preview) specs = specs ? specs + " · " + preview : preview;

    var dateLabel = fr ? "Date dans le fichier" : "Date tag in the file";
    var master = data.originalFormat
      ? (fr ? "Fichier original : " : "Original file: ") + data.originalFormat
      : (fr ? "Le format du fichier maître n’est pas publié ici." : "The master file format is not published here.");
    var detail = [];
    if (data.recordingDate) detail.push(dateLabel + ": " + data.recordingDate + ".");
    if (data.dateNote) detail.push(pick(data.dateNote));
    detail.push(master);
    if (data.copyright) detail.push("© " + data.copyright);

    nodes.forEach(function (root) {
      var title = root.querySelector("[data-featured-title]");
      var spec = root.querySelector("[data-featured-specs]");
      var note = root.querySelector("[data-featured-note]");
      var desc = root.querySelector("[data-featured-desc]");
      if (title) title.textContent = pick(data.title);
      if (spec) spec.textContent = specs;
      if (note) note.textContent = detail.join(" ");
      if (desc) desc.textContent = pick(data.description);
      var audio = root.querySelector("audio");
      if (audio && data.src && audio.getAttribute("src") !== data.src) {
        audio.setAttribute("src", data.src);
      }
    });
  }

  document.addEventListener("maja-lang", function () {
    fillLibraryFeature();
    fill();
  });

  fillLibraryFeature();
  fetch("data/featured.json")
    .then(function (response) {
      if (!response.ok) throw new Error("featured");
      return response.json();
    })
    .then(function (json) {
      data = json;
      fill();
    })
    .catch(function () {
      data = null;
    });
})();
