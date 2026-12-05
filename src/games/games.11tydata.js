const { DateTime } = require("luxon");
const { formatStatLine } = require("../../lib/jvPlayerLine");

function text(value) {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

// Game dates are quoted ISO strings. readableDate only accepts a JS Date.
function playedOn(value) {
  if (!value) return "";
  let dt = null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    dt = DateTime.fromJSDate(value, { zone: "utc" });
  } else if (typeof value === "string") {
    dt = DateTime.fromISO(value, { zone: "utc" });
  } else if (typeof value.toUTC === "function" && typeof value.toFormat === "function") {
    dt = value.toUTC();
  }
  if (!dt || !dt.isValid) return "";
  return dt.toFormat("MMMM dd, yyyy");
}

// Game files are front matter only. Use the site layout and show the
// fields already recorded on each file. Blank stat categories stay omitted.
module.exports = {
  layout: "game.njk",
  eleventyComputed: {
    title: function(data) {
      const opponent = text(data.opponent) || "Game";
      const result = text(data.result);
      return result ? opponent + ", " + result : opponent;
    },
    description: function(data) {
      return [data.team, data.season, data.opponent, data.result]
        .map(text)
        .filter(Boolean)
        .join(" · ");
    },
    playerLine: function(data) {
      return formatStatLine(data);
    },
    metaLine: function(data) {
      return [playedOn(data.date), text(data.time), text(data.location), text(data.homeAway)]
        .filter(Boolean)
        .join(" · ");
    }
  }
};
