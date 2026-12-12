const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const { seasonFixtures, headlineStats, seasonYears } = require("../lib/seasonFixtures");

const root = path.join(__dirname, "..");
const schedule = require(path.join(root, "src/_data/smWestVarsitySchedule.json"));
const log = require(path.join(root, "src/_data/smWestVarsity202627.json"));

test("seasonYears reads both calendar years of a season label", function() {
  assert.deepEqual(seasonYears("2026-27"), { start: 2026, end: 2027 });
  assert.deepEqual(seasonYears("2026-2027"), { start: 2026, end: 2027 });
  assert.deepEqual(seasonYears("1999-00"), { start: 1999, end: 2000 });
  assert.equal(seasonYears(""), null);
});

test("headlineStats keeps PTS, REB, AST in order and drops unrecorded values", function() {
  const game = {
    stats: [
      { label: "AST", value: 5 },
      { label: "PTS", value: 8 },
      { label: "STL", value: "—" },
      { label: "REB", value: "—" }
    ]
  };
  assert.deepEqual(headlineStats(game), [
    { label: "PTS", value: "8" },
    { label: "AST", value: "5" }
  ]);
  assert.deepEqual(headlineStats({}), []);
});

test("the real season joins to one row per game, none repeated", function() {
  const rows = seasonFixtures(schedule, log);
  assert.equal(rows.length, schedule.games.length);
  assert.equal(rows.filter(function(r) { return r.played; }).length, log.games.length);

  const seen = new Set();
  rows.forEach(function(row) {
    const key = row.iso + "|" + row.opponent.toLowerCase();
    assert.ok(!seen.has(key), "repeated fixture: " + key);
    seen.add(key);
  });
});

test("every recorded result, stat line and graphic lands on its fixture", function() {
  const rows = seasonFixtures(schedule, log);
  log.games.forEach(function(game) {
    const row = rows.find(function(r) { return r.result === game.result; });
    assert.ok(row, "no row carries result " + game.result);
    assert.equal(row.shortDate, game.date);
    assert.equal(row.stats, game.stats);
    assert.equal(row.image, game.image || null);
  });
  assert.equal(rows.filter(function(r) { return r.image; }).length, 3);
});

test("rows run oldest first and cross into the second calendar year", function() {
  const rows = seasonFixtures(schedule, log);
  const isos = rows.map(function(r) { return r.iso; });
  assert.deepEqual(isos.slice().sort(), isos);
  assert.ok(isos[0].startsWith("2026-"));
  assert.ok(isos[isos.length - 1].startsWith("2027-"));
});

test("a played game missing from the schedule still gets a row", function() {
  const rows = seasonFixtures(
    { season: "2026-27", games: [] },
    { season: "2026-27", games: [{ date: "Jan 9", opp: "Somebody", loc: "Home", result: "W 1-0", stats: [] }] }
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].iso, "2027-01-09");
  assert.equal(rows[0].played, true);
  assert.equal(rows[0].scheduled, false);
  assert.equal(rows[0].outcome, "W");
});

test("a log game only matches a schedule row on the same date", function() {
  const rows = seasonFixtures(
    { season: "2026-27", games: [{ date: "2026-12-04", opponent: "Wichita North", time: "7:00 PM" }] },
    { season: "2026-27", games: [{ date: "Dec 5", opp: "Wichita North", result: "W 59-52", stats: [] }] }
  );
  assert.equal(rows.length, 2);
  assert.equal(rows[0].played, false);
  assert.equal(rows[1].played, true);
});

test("two games on one date are told apart by opponent", function() {
  const rows = seasonFixtures(
    {
      season: "2026-27",
      games: [
        { date: "2027-01-21", opponent: "Team B" },
        { date: "2027-01-21", opponent: "Team A" }
      ]
    },
    {
      season: "2026-27",
      games: [{ date: "Jan 21", opp: "Team A", result: "W 2-1", stats: [] }]
    }
  );
  const played = rows.filter(function(r) { return r.played; });
  assert.equal(played.length, 1);
  assert.equal(played[0].opponent, "Team A");
});

test("missing or malformed data returns an empty list rather than throwing", function() {
  assert.deepEqual(seasonFixtures(null, null), []);
  assert.deepEqual(seasonFixtures({}, {}), []);
  assert.deepEqual(seasonFixtures({ games: "nope" }, { games: 3 }), []);
});
