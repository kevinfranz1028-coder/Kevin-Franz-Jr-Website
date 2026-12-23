/**
 * One chronological fixture list for a season.
 *
 * The published schedule (src/_data/smWestVarsitySchedule.json, fetched from
 * Bound) and the recorded game log (src/_data/smWestVarsity202627.json) both
 * describe the same games: the schedule carries date, tip time and venue for
 * every game, the log carries the result, Kevin's stat line and the gameday
 * graphic for the ones already played.
 *
 * seasonFixtures() joins them on date so each game is one row. Nothing is
 * invented: every field on a row is copied from one of the two files, and a
 * logged game that has no schedule row is still emitted so a played game can
 * never drop off the page.
 */

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const MONTHS = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12
};

// Headline numbers shown on a collapsed row, in this order. Every one of them
// is read straight off the recorded stat list; unrecorded values are skipped.
const HEADLINE = ["PTS", "REB", "AST"];

// A season spans two calendar years. Games in this month or later belong to
// the first of them, earlier months to the second.
const SEASON_SPLIT_MONTH = 8;

function text(value) {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value !== "string") return "";
  return value.trim();
}

function isRecorded(value) {
  const out = text(value);
  if (out === "") return false;
  return !/^[-–—]+$/.test(out);
}

function normalizeName(value) {
  return text(value).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function parseIso(value) {
  const match = text(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year: Number(match[1]), month: month, day: day };
}

function shortLabel(parts) {
  if (!parts) return "";
  return MONTH_NAMES[parts.month - 1] + " " + parts.day;
}

function parseShortLabel(value) {
  const match = text(value).match(/^([A-Za-z]{3,})\.?\s+(\d{1,2})$/);
  if (!match) return null;
  const month = MONTHS[match[1].slice(0, 3).toLowerCase()];
  const day = Number(match[2]);
  if (!month || day < 1 || day > 31) return null;
  return { month: month, day: day };
}

function seasonYears(season) {
  const match = text(season).match(/(\d{4})\s*[-–—/]\s*(\d{2,4})/);
  if (!match) {
    const single = text(season).match(/(\d{4})/);
    if (!single) return null;
    return { start: Number(single[1]), end: Number(single[1]) };
  }
  const start = Number(match[1]);
  const tail = match[2];
  let end = tail.length === 4
    ? Number(tail)
    : Math.floor(start / 100) * 100 + Number(tail);
  if (end < start) end += 100;
  return { start: start, end: end };
}

function isoFor(parts, years) {
  if (!parts) return "";
  const year = parts.year
    ? parts.year
    : years
      ? (parts.month >= SEASON_SPLIT_MONTH ? years.start : years.end)
      : 0;
  if (!year) return "";
  return year + "-" + String(parts.month).padStart(2, "0") + "-" + String(parts.day).padStart(2, "0");
}

function statList(game) {
  return Array.isArray(game && game.stats) ? game.stats : [];
}

// Shown up front on the home page, in this order. A label the file does not
// record is skipped. FG% is a home highlight only; the ticker stops at APG.
const HOME_HIGHLIGHT = ["PPG", "RPG", "APG", "FG%"];
const HOME_TICKER = ["PPG", "RPG", "APG"];
const HOME_CONTEXT = ["GP", "RECORD"];

function formatSeasonStat(label, value) {
  if (label.toUpperCase() === "RECORD") return "team record " + value;
  return value + " " + label;
}

function pickSeasonStats(byLabel, labels) {
  const out = [];
  labels.forEach(function(label) {
    if (byLabel[label]) out.push(byLabel[label]);
  });
  return out;
}

/**
 * Season identity plus every stat the season file actually records.
 * Untracked values (blank or a dash placeholder) are left out. Nothing is
 * computed from the game log, so a category the file does not total stays out.
 *
 * `context` is the short label (team, season, games, record). `highlight` is
 * PPG, RPG, APG and FG% when those are recorded. `ticker` is the team/season
 * plus PPG, RPG and APG only. `line` is every recorded stat, for the
 * collapsed full line.
 * @param {object} log parsed smWestVarsity202627.json
 * @returns {{ heading: string, parts: string[], context: string, highlight: string, line: string, tape: string, ticker: string, sentence: string }}
 */
function seasonSnapshot(log) {
  const team = text(log && log.team);
  const season = text(log && log.season);
  const byLabel = Object.create(null);
  const parts = [];
  const stats = Array.isArray(log && log.stats) ? log.stats : [];
  stats.forEach(function(stat) {
    if (!stat || !isRecorded(stat.value)) return;
    const label = text(stat.label);
    const value = text(stat.value);
    if (!label) return;
    const formatted = formatSeasonStat(label, value);
    parts.push(formatted);
    const key = label.toUpperCase();
    if (!byLabel[key]) byLabel[key] = formatted;
  });
  const heading = [team, season].filter(Boolean).join(" ");
  const contextBits = [];
  if (heading) contextBits.push(heading);
  pickSeasonStats(byLabel, HOME_CONTEXT).forEach(function(bit) {
    contextBits.push(bit);
  });
  const highlight = pickSeasonStats(byLabel, HOME_HIGHLIGHT).join(" · ");
  const tickerRates = pickSeasonStats(byLabel, HOME_TICKER).join("  ·  ");
  let ticker = heading;
  if (heading && tickerRates) ticker = heading + "  ·  " + tickerRates;
  else if (tickerRates) ticker = tickerRates;
  const line = parts.join(" · ");
  const tape = parts.join("  ·  ");
  let sentence = "";
  if (heading && line) sentence = heading + ": " + line + ".";
  else if (heading) sentence = heading + ".";
  else if (line) sentence = line + ".";
  return {
    heading: heading,
    parts: parts,
    context: contextBits.join(" · "),
    highlight: highlight,
    line: line,
    tape: tape,
    ticker: ticker,
    sentence: sentence
  };
}

function headlineStats(game) {
  const stats = statList(game);
  const out = [];
  HEADLINE.forEach(function(label) {
    stats.forEach(function(stat) {
      if (text(stat && stat.label).toUpperCase() !== label) return;
      if (!isRecorded(stat.value)) return;
      out.push({ label: label, value: text(stat.value) });
    });
  });
  return out;
}

function outcomeOf(result) {
  const match = text(result).match(/^([WL])\b/i);
  return match ? match[1].toUpperCase() : "";
}

function applyLog(row, game) {
  row.played = true;
  row.result = text(game.result);
  row.outcome = outcomeOf(game.result);
  row.stats = statList(game);
  row.headline = headlineStats(game);
  row.image = game.image || null;
  row.video = game.video || null;
  return row;
}

/**
 * @param {object} schedule  parsed smWestVarsitySchedule.json
 * @param {object} log       parsed smWestVarsity202627.json
 * @returns {Array<object>}  one row per game, oldest first
 */
function seasonFixtures(schedule, log) {
  const scheduled = Array.isArray(schedule && schedule.games) ? schedule.games : [];
  const logged = Array.isArray(log && log.games) ? log.games : [];
  const years = seasonYears((log && log.season) || (schedule && schedule.season));
  const used = logged.map(function() { return false; });

  // Claim an unused logged game for one schedule row. byName is the strict
  // pass: same date AND same opponent. Without it, same date is enough.
  function takeLogged(iso, opponent, byName) {
    const label = shortLabel(parseIso(iso));
    if (!label) return null;
    const wanted = normalizeName(opponent);
    for (let i = 0; i < logged.length; i += 1) {
      if (used[i]) continue;
      if (shortLabel(parseShortLabel(logged[i].date)) !== label) continue;
      if (byName && (!wanted || normalizeName(logged[i].opp) !== wanted)) continue;
      used[i] = true;
      return logged[i];
    }
    return null;
  }

  const rows = scheduled.map(function(game) {
    const parts = parseIso(game.date);
    const iso = isoFor(parts, years);
    const row = {
      iso: iso,
      shortDate: shortLabel(parts),
      displayDate: text(game.displayDate) || shortLabel(parts),
      opponent: text(game.opponent),
      homeAway: text(game.homeAway),
      time: text(game.time),
      location: text(game.location),
      note: text(game.note),
      scheduled: true,
      played: false,
      result: "",
      outcome: "",
      stats: [],
      headline: [],
      image: null,
      video: null
    };
    return row;
  });

  // Two passes, so that on a date carrying two games the row naming the
  // opponent wins it rather than whichever row the feed happens to list first.
  rows.forEach(function(row) {
    const match = takeLogged(row.iso, row.opponent, true);
    if (match) applyLog(row, match);
  });
  rows.forEach(function(row) {
    if (row.played) return;
    const match = takeLogged(row.iso, "", false);
    if (match) applyLog(row, match);
  });

  // A played game with no schedule row still gets a line of its own.
  logged.forEach(function(game, index) {
    if (used[index]) return;
    const parts = parseShortLabel(game.date);
    rows.push(applyLog({
      iso: isoFor(parts, years),
      shortDate: shortLabel(parts),
      displayDate: text(game.date),
      opponent: text(game.opp),
      homeAway: text(game.loc),
      time: "",
      location: "",
      note: "",
      scheduled: false,
      played: false,
      result: "",
      outcome: "",
      stats: [],
      headline: [],
      image: null,
      video: null
    }, game));
  });

  rows.sort(function(a, b) {
    if (a.iso && b.iso && a.iso !== b.iso) return a.iso < b.iso ? -1 : 1;
    if (a.iso && !b.iso) return -1;
    if (!a.iso && b.iso) return 1;
    return 0;
  });

  return rows;
}

/**
 * The numbers a coach looks for first, from the season file. Unlike
 * seasonSnapshot(), a value the file does not record stays in the list as a
 * dash, so a missing stat never reads as zero and never silently vanishes.
 * `throughIso` is the date of the last game in the log, which is what the
 * totals cover.
 * @param {object} log parsed smWestVarsity202627.json
 */
function seasonMain(log) {
  const stats = Array.isArray(log && log.stats) ? log.stats : [];
  function valueOf(label) {
    const found = stats.find(function(stat) {
      return text(stat && stat.label).toUpperCase() === label && isRecorded(stat.value);
    });
    return found ? text(found.value) : "\u2014";
  }
  const years = seasonYears(log && log.season);
  const games = Array.isArray(log && log.games) ? log.games : [];
  const throughIso = games
    .map(function(game) { return isoFor(parseShortLabel(game && game.date), years); })
    .filter(Boolean)
    .sort()
    .pop() || "";
  return {
    heading: [text(log && log.team), text(log && log.season)].filter(Boolean).join(" "),
    main: HOME_HIGHLIGHT.map(function(label) {
      return { label: label, value: valueOf(label) };
    }),
    gp: valueOf("GP"),
    record: valueOf("RECORD"),
    all: stats.map(function(stat) {
      const label = text(stat && stat.label);
      return { label: label, value: valueOf(label.toUpperCase()) };
    }).filter(function(stat) { return stat.label; }),
    throughIso: throughIso
  };
}

/**
 * Games still to come on or after `todayIso`. A past game with no result in
 * the log yet is not upcoming, so the date decides, not the missing result.
 * @param {object} schedule parsed smWestVarsitySchedule.json
 * @param {object} log parsed smWestVarsity202627.json
 * @param {string} todayIso YYYY-MM-DD
 */
function upcomingFixtures(schedule, log, todayIso) {
  return seasonFixtures(schedule, log).filter(function(row) {
    return !row.played && row.iso !== "" && row.iso >= todayIso;
  });
}

module.exports = {
  seasonFixtures: seasonFixtures,
  headlineStats: headlineStats,
  seasonYears: seasonYears,
  seasonSnapshot: seasonSnapshot,
  seasonMain: seasonMain,
  upcomingFixtures: upcomingFixtures
};
