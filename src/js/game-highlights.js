/* Basketball game-log highlights. Without this file the thumbnail is a
   plain YouTube link. YouTube is only contacted after a click. */
(function () {
  document.querySelectorAll(".sf-film[data-video]").forEach(function (box) {
    var link = box.querySelector("a");
    if (!link) return;
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (box.classList.contains("is-playing") || box.querySelector("iframe")) return;
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(box.dataset.video) + "?autoplay=1&rel=0";
      frame.title = box.dataset.title || "Game highlights";
      frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.setAttribute("width", "640");
      frame.setAttribute("height", "360");
      box.classList.add("is-playing");
      box.appendChild(frame);
      frame.focus();
    });
  });
})();
