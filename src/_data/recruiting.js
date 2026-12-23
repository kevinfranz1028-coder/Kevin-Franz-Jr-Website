// Facts for /coach/ and /resume/ that do not already live in player.json or
// the season files. Everything here is copied from pages already on the site.
const player = require("./player.json");

module.exports = {
  // Bump this when the résumé facts change (GPA, profiles, academics). The
  // pages show this date or the last logged game, whichever is newer, so
  // adding a box score moves the date by itself.
  updated: "2026-12-23",

  siteUrl: "https://kevinfranzjr.com",

  // To swap the film, change the id, url and poster together.
  film: {
    id: "yZ7ytWYEiOg",
    url: "https://youtu.be/yZ7ytWYEiOg",
    title: "Highlight video by Momentiv Media",
    poster: "/images/film/hsaa-showcase-2026-10-04.jpg"
  },

  // Same facts as /academics/.
  academics: [
    "JCCC dual degree program: will graduate with an associate degree and a high school diploma",
    "Registered for 15 JCCC credit hours for spring 2027",
    "Interested in meteorology or media"
  ],

  honors: [
    "Team Captain, BVSW Freshman A, 2024-25"
  ],

  // Shared by /basketball/, /coach/ and /resume/. An empty url is a TODO slot:
  // it is skipped when rendering, so nothing broken shows. Paste the public
  // URL in to publish it.
  profiles: [
    { name: "YOUTUBE", label: "YouTube", dek: "Game highlights, @kfranzjr2028", url: player.youtubeUrl },
    { name: "PREPHOOPS", label: "Prep Hoops", dek: "Player profile and rankings", url: "https://prephoops.com/player/kevin-franz/" },
    { name: "PREP HOOPS RANKINGS", label: "Prep Hoops rankings", dek: "Featured in the updated 2028 Kansas rankings, Oct 9 2026", url: "https://prephoops.com/2026/10/updated-2028-kansas-rankings/" },
    { name: "NCSA SPORTS", label: "NCSA Sports", dek: "Complete recruiting profile", url: "https://www.ncsasports.org/mens-basketball-recruiting/kansas/overland-park/blue-valley-southwest-high-school/kevin-franz3" },
    { name: "INSTAGRAM", label: "Instagram", dek: "@kfranzjr2028", url: "https://instagram.com/kfranzjr2028" },
    { name: "X", label: "X", dek: "@kfranzjr2028", url: "https://x.com/kfranzjr2028" },
    { name: "HUDL", label: "Hudl", dek: "Athlete profile", url: player.hudlUrl },
    { name: "FIELDLEVEL", label: "FieldLevel", dek: "Coach-to-coach recruiting network", url: "https://www.fieldlevel.com/app/profile/kevin.franzjr/basketballmen?m=3" },
    { name: "RECRUITLOOK", label: "RecruitLook", dek: "Verified athlete profile", url: "https://recruitlook.com/profile/20035511-74e5-481c-b21a-0e259f3a772e" },
    { name: "SCORABILITY", label: "Scorability", dek: "Recruiting profile", url: "" },
    { name: "SPORTS PASSPORTS", label: "Sports Passports", dek: "Tournament history and stats", url: "" }
  ]
};
