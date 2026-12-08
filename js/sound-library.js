(function () {
  var libraryRoot = document.querySelector("[data-sound-library]");
  var mapRoot = document.querySelector("[data-sound-map]");
  if (!libraryRoot && !mapRoot) return;

  var records = [];

  function lang() {
    return document.documentElement.lang === "fr" ? "fr" : "en";
  }

  function t(key, fallback) {
    var pack = window.MAJA_COPY && window.MAJA_COPY[lang()];
    if (pack && pack[key]) return pack[key];
    return fallback;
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

  function safeSrc(src) {
    if (typeof src !== "string" || !src) return "";
    if (src.indexOf("..") !== -1) return "";
    if (src.indexOf("//") === 0) return "";
    if (/^[a-z][a-z0-9+.-]*:/i.test(src)) return "";
    return src;
  }

  function addFact(list, label, value) {
    if (value == null || value === "") return;
    var li = document.createElement("li");
    li.textContent = label + ": " + value;
    list.appendChild(li);
  }

  function player(src) {
    var audio = document.createElement("audio");
    audio.setAttribute("controls", "");
    audio.setAttribute("controlslist", "nodownload");
    audio.preload = "none";
    audio.src = src;
    var fallback = document.createElement("span");
    fallback.textContent = t("audio-fallback", "Your browser does not support the audio element.");
    audio.appendChild(fallback);
    return audio;
  }

  function card(item) {
    var article = document.createElement("article");
    article.className = "card card-solo";
    if (item.id) article.id = "sound-" + item.id;

    var title = document.createElement("h3");
    title.className = "title";
    title.textContent = pick(item.title) || item.id || "";
    article.appendChild(title);

    var facts = document.createElement("ul");
    facts.className = "prose-list";
    addFact(facts, t("fact-location", "Location"), item.location);
    addFact(facts, t("fact-country", "Country"), item.country);
    addFact(facts, t("fact-date", "Date tag in the file"), item.recordingDate);
    addFact(facts, t("fact-equipment", "Equipment"), item.equipment);
    addFact(facts, t("fact-mic", "Microphone"), item.microphone);
    addFact(facts, t("fact-original", "Original file"), item.originalFormat);
    addFact(facts, t("fact-rate", "Sample rate"), item.sampleRate);
    addFact(facts, t("fact-depth", "Bit depth"), item.bitDepth);
    addFact(facts, t("fact-channels", "Channels"), item.channels);
    addFact(facts, t("fact-duration", "Duration"), clock(item.durationSeconds));
    addFact(facts, t("fact-preview", "Preview"), item.previewFormat);
    addFact(facts, t("fact-copyright", "Copyright"), item.copyright);
    if (facts.childNodes.length) article.appendChild(facts);

    var description = pick(item.description);
    if (description) {
      var p = document.createElement("p");
      p.textContent = description;
      article.appendChild(p);
    }

    if (Array.isArray(item.tags) && item.tags.length) {
      var tags = document.createElement("div");
      tags.className = "tags";
      item.tags.forEach(function (tag) {
        if (!tag) return;
        var span = document.createElement("span");
        span.className = "tag";
        span.textContent = tag;
        tags.appendChild(span);
      });
      article.appendChild(tags);
    }

    var image = safeSrc(item.image);
    if (image) {
      var fig = document.createElement("figure");
      fig.className = "project-shot";
      var img = document.createElement("img");
      img.src = image;
      img.alt = pick(item.title) || "";
      img.loading = "lazy";
      fig.appendChild(img);
      article.appendChild(fig);
    }

    var src = safeSrc(item.preview);
    if (src) {
      var slot = document.createElement("div");
      slot.className = "audio-slot";
      slot.appendChild(player(src));
      article.appendChild(slot);
    }

    return article;
  }

  function renderLibrary() {
    if (!libraryRoot) return;
    libraryRoot.textContent = "";
    if (!records.length) {
      var empty = document.createElement("p");
      empty.textContent = t("library-empty", "No recording is published here yet.");
      libraryRoot.appendChild(empty);
      return;
    }
    var groups = [];
    var index = {};
    records.forEach(function (item) {
      var name = pick(item.collection) || t("library-uncategorized", "Recordings");
      if (!index[name]) {
        index[name] = [];
        groups.push(name);
      }
      index[name].push(item);
    });
    groups.forEach(function (name) {
      var heading = document.createElement("p");
      heading.className = "kicker";
      heading.textContent = name;
      libraryRoot.appendChild(heading);
      index[name].forEach(function (item) {
        libraryRoot.appendChild(card(item));
      });
    });
  }

  function renderMap() {
    if (!mapRoot) return;
    mapRoot.textContent = "";
    var listed = records.filter(function (item) {
      return item.location && safeSrc(item.preview);
    });
    if (!listed.length) {
      var empty = document.createElement("p");
      empty.textContent = t("map-empty", "No recording with a verified location is published here yet.");
      mapRoot.appendChild(empty);
      return;
    }
    var list = document.createElement("ul");
    list.className = "project-list";
    listed.forEach(function (item) {
      var li = document.createElement("li");
      var title = document.createElement("p");
      title.className = "title";
      title.textContent = pick(item.title) || "";
      li.appendChild(title);

      var place = document.createElement("p");
      place.className = "desc";
      place.textContent = [item.location, item.country, item.recordingDate].filter(Boolean).join(" · ");
      li.appendChild(place);

      var description = pick(item.description);
      if (description) {
        var body = document.createElement("p");
        body.className = "desc";
        body.textContent = description;
        li.appendChild(body);
      }

      if (item.relatedResearch) {
        var related = document.createElement("p");
        related.className = "desc";
        related.textContent = t("map-related", "Related research") + ": " + item.relatedResearch;
        li.appendChild(related);
      }

      var src = safeSrc(item.preview);
      var slot = document.createElement("div");
      slot.className = "audio-slot project-sound";
      slot.appendChild(player(src));
      li.appendChild(slot);

      if (item.id) {
        var link = document.createElement("a");
        link.className = "btn btn-ghost";
        link.href = "shop.html#sound-" + encodeURIComponent(item.id);
        link.textContent = t("map-library-link", "Open in the Sound Library");
        li.appendChild(link);
      }
      list.appendChild(li);
    });
    mapRoot.appendChild(list);
  }

  function render() {
    renderLibrary();
    renderMap();
    document.dispatchEvent(new CustomEvent("maja-sounds-rendered"));
  }

  function fail(message) {
    if (libraryRoot) {
      libraryRoot.textContent = "";
      var p = document.createElement("p");
      p.textContent = message;
      libraryRoot.appendChild(p);
    }
    if (mapRoot) {
      mapRoot.textContent = "";
      var note = document.createElement("p");
      note.textContent = message;
      mapRoot.appendChild(note);
    }
  }

  document.addEventListener("maja-lang", function () {
    if (records.length) render();
  });

  fetch("data/sounds.json")
    .then(function (response) {
      if (!response.ok) throw new Error("sounds");
      return response.json();
    })
    .then(function (json) {
      records = Array.isArray(json) ? json : [];
      render();
    })
    .catch(function () {
      fail(t("library-error", "The listening list could not be loaded. The homepage player still has the featured preview."));
    });
})();
