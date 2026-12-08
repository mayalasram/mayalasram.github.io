(function () {
  function harden(audio) {
    audio.autoplay = false;
    audio.removeAttribute("autoplay");
    if (!audio.hasAttribute("controls")) audio.setAttribute("controls", "");
    audio.setAttribute("controlslist", "nodownload");
  }

  document.querySelectorAll("audio").forEach(harden);

  document.addEventListener("play", function (event) {
    var current = event.target;
    if (!current || current.tagName !== "AUDIO") return;
    document.querySelectorAll("audio").forEach(function (audio) {
      if (audio !== current) audio.pause();
    });
  }, true);

  document.addEventListener("maja-sounds-rendered", function () {
    document.querySelectorAll("audio").forEach(harden);
  });
})();
