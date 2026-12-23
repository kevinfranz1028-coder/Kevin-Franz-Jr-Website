/* Coach View and résumé helpers. Both pages work without this file: the film
   poster is a plain YouTube link and the games are listed at build time. */
(function () {
  document.querySelectorAll('[data-print]').forEach(function (button) {
    button.addEventListener('click', function () { window.print(); });
  });

  // Play the film in place. YouTube is only contacted after the click.
  document.querySelectorAll('[data-video]').forEach(function (box) {
    var link = box.querySelector('a');
    if (!link) return;
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(box.dataset.video) + '?autoplay=1&rel=0';
      frame.title = box.dataset.title || 'Highlight video';
      frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      frame.allowFullscreen = true;
      box.classList.add('is-playing');
      box.appendChild(frame);
      frame.focus();
    });
  });

  // The site is static, so drop games that have passed since the last build
  // and bring the next ones up. Dates are compared in Kansas time.
  document.querySelectorAll('[data-upcoming]').forEach(function (card) {
    var parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var today = parts.year + '-' + parts.month + '-' + parts.day;
    var limit = Number(card.dataset.show) || 4;
    var shown = 0;
    card.querySelectorAll('[data-date]').forEach(function (row) {
      var show = row.dataset.date >= today && shown < limit;
      row.hidden = !show;
      if (show) shown += 1;
    });
    card.hidden = shown === 0;
  });
})();
