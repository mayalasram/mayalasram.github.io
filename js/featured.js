(function () {
  var nodes = document.querySelectorAll("[data-featured-root]");
  if (!nodes.length) return;

  var data = null;
  var journalFeature = null;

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

  function updateJournalLabels() {
    if (!journalFeature) return;
    var fr = lang() === "fr";
    var kicker = journalFeature.querySelector("[data-journal-feature-kicker]");
    var link = journalFeature.querySelector("[data-journal-feature-link]");
    if (kicker) kicker.textContent = fr ? "Journal" : "Journal";
    if (link) link.textContent = fr ? "Découvrir le Journal" : "Explore the Journal";
  }

  function loadJournalFeature() {
    var practiceTitle = document.querySelector('[data-i18n="disciplines-title"]');
    var practiceSection = practiceTitle && practiceTitle.closest("section");
    if (!practiceSection) return;

    journalFeature = document.createElement("section");
    journalFeature.className = "arcades-slot journal-feature";
    journalFeature.setAttribute("aria-label", "Journal feature");
    var kicker = document.createElement("p");
    kicker.className = "kicker";
    kicker.setAttribute("data-journal-feature-kicker", "");
    journalFeature.appendChild(kicker);
    var content = document.createElement("div");
    content.setAttribute("data-journal-feature-content", "");
    journalFeature.appendChild(content);
    var link = document.createElement("a");
    link.className = "btn btn-ghost";
    link.href = "journal.html";
    link.setAttribute("data-journal-feature-link", "");
    journalFeature.appendChild(link);
    practiceSection.insertAdjacentElement("afterend", journalFeature);
    updateJournalLabels();

    fetch("journal.html", { cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error("journal");
        return response.text();
      })
      .then(function (html) {
        var journal = new DOMParser().parseFromString(html, "text/html");
        var source = journal.querySelector(".arcades-slot");
        var sourceContainer = source && source.querySelector(":scope > .container");
        if (!sourceContainer) throw new Error("journal feature not found");

        var sourceStyles = journal.querySelector("style");
        if (sourceStyles && !document.getElementById("journal-feature-styles")) {
          var style = document.createElement("style");
          style.id = "journal-feature-styles";
          style.textContent = sourceStyles.textContent;
          document.head.appendChild(style);
        }

        var target = journalFeature.querySelector("[data-journal-feature-content]");
        target.innerHTML = sourceContainer.innerHTML;
      })
      .catch(function () {
        var target = journalFeature && journalFeature.querySelector("[data-journal-feature-content]");
        if (target) {
          var fallback = document.createElement("p");
          fallback.textContent = lang() === "fr"
            ? "Le contenu du Journal n’a pas pu être chargé. Ouvrez la page Journal pour le découvrir."
            : "The Journal feature could not be loaded. Visit the Journal page to explore it.";
          target.appendChild(fallback);
        }
      });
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
    updateJournalLabels();
    fill();
  });

  loadJournalFeature();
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
