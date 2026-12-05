/**
 * Compact per-game line for the 2025-26 BVSW JV log.
 * Uses only stats already recorded on a matching game file.
 * Blank fields are omitted. A game with no recorded stats returns "".
 * jvGameUrl uses the same date, opponent, and result match and returns
 * that page's URL, including when the stat line is blank.
 */

const CATEGORIES = [
  ["points", "PTS"],
  ["rebounds", "REB"],
  ["assists", "AST"],
  ["steals", "STL"],
  ["blocks", "BLK"]
];

const MONTHS = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12
};

function recordedValue(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    return String(value);
  }
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text === "" ? null : text;
}

function formatStatLine(data) {
  if (!data || typeof data !== "object") return "";
  const parts = [];
  CATEGORIES.forEach(function(pair) {
    const text = recordedValue(data[pair[0]]);
    if (text !== null) parts.push(text + " " + pair[1]);
  });
  return parts.join(", ");
}

function normalizeName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normalizeResult(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, "");
}

function monthDayFromLabel(label) {
  const match = String(label || "").trim().match(/^([A-Za-z]+)\s+(\d{1,2})$/);
  if (!match) return null;
  const month = MONTHS[match[1].slice(0, 3).toLowerCase()];
  const day = Number(match[2]);
  if (!month || day < 1 || day > 31) return null;
  return { month: month, day: day };
}

function monthDayFromValue(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return { month: value.getUTCMonth() + 1, day: value.getUTCDate() };
  }
  const iso = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!iso) return null;
  return { month: Number(iso[2]), day: Number(iso[3]) };
}

function gameData(entry) {
  if (!entry || typeof entry !== "object") return null;
  if (entry.data && typeof entry.data === "object") return entry.data;
  return entry;
}

function isJvSeason(data) {
  const season = String(data.season || "").replace(/\s+/g, "");
  const team = String(data.team || "").trim().toUpperCase();
  if (team !== "JV") return false;
  return season === "2025-2026" || season === "2025-26";
}

function recordedPageUrl(entry) {
  if (!entry || typeof entry !== "object") return "";
  if (typeof entry.url === "string" && entry.url) return entry.url;
  const page = entry.data && entry.data.page;
  if (page && typeof page.url === "string" && page.url) return page.url;
  return "";
}

function findJvGame(scheduleGame, gamePages) {
  if (!scheduleGame || typeof scheduleGame !== "object") return null;
  const pages = Array.isArray(gamePages) ? gamePages : [];
  const when = monthDayFromLabel(scheduleGame.date);
  const opponent = normalizeName(scheduleGame.opp || scheduleGame.opponent);
  const result = normalizeResult(scheduleGame.result);
  if (!when || !opponent || !result) return null;

  const matches = pages.filter(function(page) {
    const data = gameData(page);
    if (!data || !isJvSeason(data)) return false;
    const logged = monthDayFromValue(data.date);
    if (!logged || logged.month !== when.month || logged.day !== when.day) return false;
    if (normalizeName(data.opponent) !== opponent) return false;
    return normalizeResult(data.result) === result;
  });

  if (matches.length !== 1) return null;
  return matches[0];
}

function jvPlayerLine(scheduleGame, gamePages) {
  const match = findJvGame(scheduleGame, gamePages);
  if (!match) return "";
  return formatStatLine(gameData(match));
}

function jvGameUrl(scheduleGame, gamePages) {
  const match = findJvGame(scheduleGame, gamePages);
  if (!match) return "";
  return recordedPageUrl(match);
}

module.exports = {
  formatStatLine: formatStatLine,
  jvPlayerLine: jvPlayerLine,
  jvGameUrl: jvGameUrl
};
