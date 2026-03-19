import fs from "fs";
import path from "path";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slug(first: string, last: string): string {
  return `${first}-${last}`.toLowerCase().replace(/[^a-z0-9-]/g, "");
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min: number, max: number, decimals: number): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function makeHeight(): string {
  const feet = pick([5, 6]);
  const inches = feet === 5 ? randInt(9, 11) : randInt(0, 5);
  return `${feet}-${inches}`;
}

function makeWeight(): string {
  return `${randInt(170, 235)}`;
}

// ─── Name pools ───────────────────────────────────────────────────────────────

const firstNames = [
  "Austin", "Blake", "Braden", "Brady", "Brandon", "Brayden", "Brett", "Brody",
  "Cade", "Caleb", "Cameron", "Carson", "Carter", "Chase", "Christian", "Clay",
  "Cole", "Collin", "Connor", "Cooper", "Dalton", "Daniel", "Davis", "Drew",
  "Dylan", "Easton", "Eli", "Ethan", "Evan", "Garrett", "Grant", "Grayson",
  "Griffin", "Harrison", "Hayden", "Hunter", "Isaac", "Jack", "Jackson", "Jake",
  "Jalen", "James", "Jared", "Jaxon", "John", "Jordan", "Justin", "Kade",
  "Kaleb", "Keaton", "Kyle", "Landon", "Logan", "Luke", "Mason", "Matthew",
  "Michael", "Nathan", "Nolan", "Owen", "Parker", "Peyton", "Reed", "Reid",
  "Riley", "Ryan", "Samuel", "Seth", "Spencer", "Tanner", "Thomas", "Trey",
  "Tristan", "Tucker", "Tyler", "Wade", "Walker", "Wesley", "Will", "Wyatt",
  "Zach", "Zane", "Andrew", "Ben", "Brock", "Cody", "Colton", "Devin",
  "Dustin", "Eric", "Gavin", "Graham", "Hudson", "Ian", "Jayden", "Josh",
  "Liam", "Marcus", "Noah", "Patrick", "Reese", "Scott",
];

const lastNames = [
  "Adams", "Allen", "Anderson", "Bailey", "Baker", "Barnes", "Bell", "Bennett",
  "Brooks", "Brown", "Bryant", "Butler", "Campbell", "Carter", "Clark", "Cole",
  "Coleman", "Collins", "Cook", "Cooper", "Cox", "Crawford", "Cruz", "Davis",
  "Dixon", "Edwards", "Ellis", "Evans", "Fisher", "Fletcher", "Ford", "Foster",
  "Freeman", "Garcia", "Gibson", "Gordon", "Graham", "Gray", "Green", "Griffin",
  "Hall", "Hamilton", "Harper", "Harris", "Hayes", "Henderson", "Henry", "Hill",
  "Howard", "Hudson", "Hughes", "Hunt", "Jackson", "James", "Jenkins", "Johnson",
  "Jones", "Jordan", "Kelly", "Kennedy", "King", "Lambert", "Lane", "Lee",
  "Lewis", "Long", "Martin", "Mason", "Matthews", "McBride", "McCoy", "McDonald",
  "Miller", "Mitchell", "Moore", "Morgan", "Morris", "Murphy", "Nelson", "Owens",
  "Palmer", "Parker", "Patterson", "Perry", "Phillips", "Pierce", "Porter",
  "Powell", "Price", "Reed", "Reynolds", "Richardson", "Riley", "Roberts",
  "Robinson", "Rogers", "Ross", "Russell", "Sanders", "Scott", "Shaw", "Simmons",
  "Smith", "Spencer", "Stevens", "Stewart", "Sullivan", "Taylor", "Thomas",
  "Thompson", "Turner", "Walker", "Wallace", "Ward", "Warren", "Watson", "Wells",
  "West", "White", "Williams", "Wilson", "Wood", "Wright", "Young",
];

const southernCities: { city: string; state: string }[] = [
  { city: "Birmingham", state: "AL" }, { city: "Huntsville", state: "AL" },
  { city: "Mobile", state: "AL" }, { city: "Montgomery", state: "AL" },
  { city: "Tuscaloosa", state: "AL" }, { city: "Auburn", state: "AL" },
  { city: "Hoover", state: "AL" }, { city: "Dothan", state: "AL" },
  { city: "Baton Rouge", state: "LA" }, { city: "New Orleans", state: "LA" },
  { city: "Shreveport", state: "LA" }, { city: "Lafayette", state: "LA" },
  { city: "Lake Charles", state: "LA" }, { city: "Monroe", state: "LA" },
  { city: "Metairie", state: "LA" }, { city: "Mandeville", state: "LA" },
  { city: "Jackson", state: "MS" }, { city: "Oxford", state: "MS" },
  { city: "Tupelo", state: "MS" }, { city: "Hattiesburg", state: "MS" },
  { city: "Biloxi", state: "MS" }, { city: "Meridian", state: "MS" },
  { city: "Madison", state: "MS" }, { city: "Brandon", state: "MS" },
  { city: "Memphis", state: "TN" }, { city: "Nashville", state: "TN" },
  { city: "Knoxville", state: "TN" }, { city: "Chattanooga", state: "TN" },
  { city: "Atlanta", state: "GA" }, { city: "Savannah", state: "GA" },
  { city: "Augusta", state: "GA" }, { city: "Marietta", state: "GA" },
  { city: "Dallas", state: "TX" }, { city: "Houston", state: "TX" },
  { city: "San Antonio", state: "TX" }, { city: "Austin", state: "TX" },
  { city: "Fort Worth", state: "TX" }, { city: "Katy", state: "TX" },
  { city: "Southlake", state: "TX" }, { city: "The Woodlands", state: "TX" },
  { city: "Little Rock", state: "AR" }, { city: "Fayetteville", state: "AR" },
  { city: "Charlotte", state: "NC" }, { city: "Raleigh", state: "NC" },
  { city: "Jacksonville", state: "FL" }, { city: "Tampa", state: "FL" },
  { city: "Orlando", state: "FL" }, { city: "Pensacola", state: "FL" },
  { city: "Tallahassee", state: "FL" }, { city: "Destin", state: "FL" },
];

const highSchools = [
  "Central High School", "Heritage Academy", "Parkview High School",
  "Prep Academy", "Catholic High School", "Christian Academy",
  "Memorial High School", "Jesuit High School", "Trinity High School",
  "Brother Martin High School", "St. Paul's School", "McGill-Toolen Catholic",
  "Mountain Brook High School", "Vestavia Hills High School",
  "Hoover High School", "Spain Park High School", "Oak Mountain High School",
  "Thompson High School", "Hewitt-Trussville High School",
  "James Clemens High School", "Hartselle High School", "Decatur High School",
  "Bob Jones High School", "Sparkman High School", "Austin High School",
  "Southside High School", "Barbe High School", "Byrd High School",
  "Calvary Baptist Academy", "Airline High School", "Haughton High School",
  "Denham Springs High School", "Live Oak High School",
  "Dutchtown High School", "St. Amant High School",
  "Lafayette High School", "Teurlings Catholic", "Acadiana High School",
  "Madison Central High School", "Northwest Rankin High School",
  "Pearl High School", "Clinton High School", "Germantown High School",
  "DeSoto Central High School", "Lewisburg High School",
  "Collierville High School", "Houston High School",
  "Briarcrest Christian School", "Christian Brothers High School",
  "MUS School", "Arlington High School", "Keller High School",
  "Southlake Carroll High School", "Allen High School", "Prosper High School",
  "The Woodlands High School", "Cypress Ranch High School",
  "Lassiter High School", "Walton High School", "Parkview High School",
  "Providence Day School", "Charlotte Latin School",
];

const positions = ["C", "1B", "2B", "3B", "SS", "LF", "CF", "RF", "DH", "RHP", "LHP"];
const positionPlayerPositions = ["C", "1B", "2B", "3B", "SS", "LF", "CF", "RF", "DH"];
const pitcherPositions = ["RHP", "LHP"];
const years = ["Fr", "So", "Jr", "Sr"];
const batsOptions = ["R", "L", "S"];
const throwsOptions = ["R", "L"];

// ─── Team definitions ─────────────────────────────────────────────────────────

const teamDefs = [
  {
    name: "Alabama",
    mascot: "Crimson Tide",
    abbreviation: "ALA",
    conference: "SEC",
    division: "West",
    head_coach: "Rob Vaughn",
    stadium: "Sewell-Thomas Stadium",
    city: "Tuscaloosa",
    state: "AL",
    primary_color: "#9E1B32",
    secondary_color: "#FFFFFF",
    wins: 22,
    losses: 9,
    conference_wins: 8,
    conference_losses: 4,
    ranking: 18,
    slug: "alabama-crimson-tide",
  },
  {
    name: "LSU",
    mascot: "Tigers",
    abbreviation: "LSU",
    conference: "SEC",
    division: "West",
    head_coach: "Jay Johnson",
    stadium: "Alex Box Stadium",
    city: "Baton Rouge",
    state: "LA",
    primary_color: "#461D7C",
    secondary_color: "#FDD023",
    wins: 25,
    losses: 6,
    conference_wins: 10,
    conference_losses: 2,
    ranking: 5,
    slug: "lsu-tigers",
  },
  {
    name: "Ole Miss",
    mascot: "Rebels",
    abbreviation: "MISS",
    conference: "SEC",
    division: "West",
    head_coach: "Mike Bianco",
    stadium: "Swayze Field",
    city: "Oxford",
    state: "MS",
    primary_color: "#CE1126",
    secondary_color: "#14213D",
    wins: 20,
    losses: 11,
    conference_wins: 6,
    conference_losses: 6,
    ranking: null,
    slug: "ole-miss-rebels",
  },
];

// ─── Build teams ──────────────────────────────────────────────────────────────

const teams = teamDefs.map((t, i) => ({
  team_id: `team-${i + 1}`,
  ...t,
  logo_url: null,
  roster_url: null,
  schedule_url: null,
}));

// We'll use team_id as a local reference; the JSON output drops it and uses positional IDs.
// For referential integrity we create stable IDs.

const teamsJson = teams.map(({ team_id: _tid, ...rest }) => rest);

// ─── Build players ────────────────────────────────────────────────────────────

const usedNames = new Set<string>();

function uniqueName(): { first: string; last: string } {
  let first: string;
  let last: string;
  let key: string;
  do {
    first = pick(firstNames);
    last = pick(lastNames);
    key = `${first} ${last}`;
  } while (usedNames.has(key));
  usedNames.add(key);
  return { first, last };
}

interface PlayerRecord {
  player_id: string;
  team_id: string;
  first_name: string;
  last_name: string;
  jersey_number: string | null;
  position: string;
  year: string;
  bats: string | null;
  throws: string | null;
  height: string | null;
  weight: string | null;
  hometown: string | null;
  home_state: string | null;
  high_school: string | null;
  previous_college: string | null;
  headshot_url: string | null;
  bio_text: string | null;
  pronunciation_guide: string | null;
  slug: string;
}

const allPlayers: PlayerRecord[] = [];
let playerIndex = 0;

for (const team of teams) {
  const usedNumbers = new Set<number>();
  // Each team: ~17 position players, ~13 pitchers = 30
  const rosterSlots: string[] = [];

  // Position players: 2 C, 2 1B, 2 2B, 2 3B, 2 SS, 2 LF, 2 CF, 2 RF, 1 DH = 17
  rosterSlots.push("C", "C", "1B", "1B", "2B", "2B", "3B", "3B", "SS", "SS");
  rosterSlots.push("LF", "LF", "CF", "CF", "RF", "RF", "DH");
  // Pitchers: 9 RHP, 4 LHP = 13
  rosterSlots.push("RHP", "RHP", "RHP", "RHP", "RHP", "RHP", "RHP", "RHP", "RHP");
  rosterSlots.push("LHP", "LHP", "LHP", "LHP");

  for (const pos of rosterSlots) {
    playerIndex++;
    const { first, last } = uniqueName();
    let num: number;
    do {
      num = randInt(1, 55);
    } while (usedNumbers.has(num));
    usedNumbers.add(num);

    const ht = pick(southernCities);
    const isPitcher = pitcherPositions.includes(pos);
    const yr = pick(years);

    const bioOptions = [
      `${yr === "Fr" ? "True freshman" : yr === "So" ? "Sophomore" : yr === "Jr" ? "Junior" : "Senior"} ${isPitcher ? "arm" : "bat"} from ${ht.city}, ${ht.state}. ${isPitcher ? `Features a mid-${randInt(88, 96)} mph fastball with a sharp breaking ball.` : `A consistent ${pos === "C" ? "defender behind the plate" : "contributor in the lineup"} with a solid approach at the plate.`}`,
      `Transfer from ${pick(["Chipola College", "Shelton State CC", "Pearl River CC", "Northwest Florida State", "Hinds CC", "Mississippi Gulf Coast CC", "Jones College", "Delgado CC", "San Jacinto College", "McLennan CC"])} who has made an immediate impact. ${isPitcher ? "Throws with excellent command and poise." : "Brings speed and power to the middle of the order."}`,
      `Hometown product from ${ht.city} who was a multi-sport athlete in high school. ${isPitcher ? "Known for his competitive fire on the mound." : "Excels with his bat speed and defensive range."}`,
      `${pick(["Three-star", "Four-star", "Highly-rated"])} recruit out of ${ht.state}. ${isPitcher ? `Works off a ${pick(["fastball-slider", "fastball-curveball", "fastball-changeup"])} combination.` : `Projects as a ${pick(["middle-of-the-order bat", "top-of-the-lineup catalyst", "versatile two-way threat"])}.`}`,
    ];

    allPlayers.push({
      player_id: `player-${playerIndex}`,
      team_id: team.team_id,
      first_name: first,
      last_name: last,
      jersey_number: `${num}`,
      position: pos,
      year: yr,
      bats: isPitcher ? pick(["R", "L"]) : pick(batsOptions),
      throws: pos === "LHP" ? "L" : pos === "RHP" ? "R" : pick(throwsOptions),
      height: makeHeight(),
      weight: makeWeight(),
      hometown: ht.city,
      home_state: ht.state,
      high_school: pick(highSchools),
      previous_college: yr === "Jr" || yr === "Sr" ? (Math.random() < 0.25 ? pick(["Chipola College", "Shelton State CC", "Pearl River CC", "Northwest Florida State", "Hinds CC", "San Jacinto College"]) : null) : null,
      headshot_url: null,
      bio_text: pick(bioOptions),
      pronunciation_guide: null,
      slug: slug(first, last),
    });
  }
}

// JSON output: replace team_id with the stable team reference, drop player_id (DB generates id)
const playersJson = allPlayers.map(({ player_id: _pid, ...rest }) => rest);

// ─── Build player stats ───────────────────────────────────────────────────────

interface StatsRecord {
  player_id: string;
  season: number;
  stat_type: "batting" | "pitching";
  games_played: number | null;
  at_bats: number | null;
  runs: number | null;
  hits: number | null;
  doubles: number | null;
  triples: number | null;
  home_runs: number | null;
  rbi: number | null;
  walks: number | null;
  strikeouts: number | null;
  stolen_bases: number | null;
  batting_avg: number | null;
  on_base_pct: number | null;
  slugging_pct: number | null;
  ops: number | null;
  wins: number | null;
  losses: number | null;
  era: number | null;
  appearances: number | null;
  starts: number | null;
  complete_games: number | null;
  saves: number | null;
  innings_pitched: number | null;
  hits_allowed: number | null;
  earned_runs: number | null;
  walks_allowed: number | null;
  strikeouts_pitched: number | null;
  whip: number | null;
}

const allStats: StatsRecord[] = [];

for (const p of allPlayers) {
  const isPitcher = pitcherPositions.includes(p.position);

  if (isPitcher) {
    const gp = randInt(6, 18);
    const starts = p.position === "RHP" && Math.random() < 0.5 ? randInt(4, 10) : randInt(0, 3);
    const ip = randFloat(starts > 3 ? 30 : 8, starts > 3 ? 75 : 40, 1);
    const era = randFloat(1.5, 6.0, 2);
    const er = Math.round((era * ip) / 9);
    const ha = Math.round(ip * randFloat(0.7, 1.3, 2));
    const bb = randInt(Math.round(ip * 0.1), Math.round(ip * 0.45));
    const so = randInt(Math.round(ip * 0.6), Math.round(ip * 1.4));
    const whip = parseFloat(((ha + bb) / ip).toFixed(2));
    const w = randInt(0, Math.min(starts > 0 ? 6 : 2, gp));
    const l = randInt(0, Math.min(3, gp - w));
    const sv = starts < 2 ? randInt(0, 5) : 0;
    const cg = starts > 5 ? (Math.random() < 0.15 ? 1 : 0) : 0;

    allStats.push({
      player_id: p.player_id,
      season: 2025,
      stat_type: "pitching",
      games_played: gp,
      at_bats: null,
      runs: null,
      hits: null,
      doubles: null,
      triples: null,
      home_runs: null,
      rbi: null,
      walks: null,
      strikeouts: null,
      stolen_bases: null,
      batting_avg: null,
      on_base_pct: null,
      slugging_pct: null,
      ops: null,
      wins: w,
      losses: l,
      era,
      appearances: gp,
      starts,
      complete_games: cg,
      saves: sv,
      innings_pitched: ip,
      hits_allowed: ha,
      earned_runs: er,
      walks_allowed: bb,
      strikeouts_pitched: so,
      whip,
    });
  } else {
    const gp = randInt(18, 31);
    const ab = randInt(60, 120);
    const avg = randFloat(0.2, 0.38, 3);
    const h = Math.round(ab * avg);
    const doubles = randInt(2, Math.round(h * 0.35));
    const triples = randInt(0, 3);
    const hr = randInt(0, 12);
    const rbi = randInt(hr, hr + randInt(8, 30));
    const runs = randInt(8, 35);
    const bb = randInt(4, 25);
    const so = randInt(8, 35);
    const sb = randInt(0, 15);
    const obp = parseFloat(((h + bb) / (ab + bb)).toFixed(3));
    const totalBases = h + doubles + triples * 2 + hr * 3;
    const slg = parseFloat((totalBases / ab).toFixed(3));
    const ops = parseFloat((obp + slg).toFixed(3));
    const battingAvg = parseFloat((h / ab).toFixed(3));

    allStats.push({
      player_id: p.player_id,
      season: 2025,
      stat_type: "batting",
      games_played: gp,
      at_bats: ab,
      runs,
      hits: h,
      doubles,
      triples,
      home_runs: hr,
      rbi,
      walks: bb,
      strikeouts: so,
      stolen_bases: sb,
      batting_avg: battingAvg,
      on_base_pct: obp,
      slugging_pct: slg,
      ops,
      wins: null,
      losses: null,
      era: null,
      appearances: null,
      starts: null,
      complete_games: null,
      saves: null,
      innings_pitched: null,
      hits_allowed: null,
      earned_runs: null,
      walks_allowed: null,
      strikeouts_pitched: null,
      whip: null,
    });
  }
}

const statsJson = allStats.map(({ player_id, ...rest }) => ({
  player_id,
  ...rest,
}));

// ─── Build games ──────────────────────────────────────────────────────────────

interface GameRecord {
  home_team_id: string;
  away_team_id: string;
  date: string;
  time: string | null;
  location: string | null;
  status: string;
  home_score: number | null;
  away_score: number | null;
  inning: string | null;
  series_game: number | null;
  conference_game: boolean;
  tv_network: string | null;
  notes: string | null;
}

const allGames: GameRecord[] = [];

// ALA vs LSU — 3-game series (completed)
allGames.push({
  home_team_id: teams[0].team_id,
  away_team_id: teams[1].team_id,
  date: "2025-03-07",
  time: "19:00",
  location: "Sewell-Thomas Stadium, Tuscaloosa, AL",
  status: "final",
  home_score: 5,
  away_score: 3,
  inning: "F",
  series_game: 1,
  conference_game: true,
  tv_network: "SEC Network",
  notes: null,
});
allGames.push({
  home_team_id: teams[0].team_id,
  away_team_id: teams[1].team_id,
  date: "2025-03-08",
  time: "14:00",
  location: "Sewell-Thomas Stadium, Tuscaloosa, AL",
  status: "final",
  home_score: 2,
  away_score: 7,
  inning: "F",
  series_game: 2,
  conference_game: true,
  tv_network: "ESPN+",
  notes: null,
});
allGames.push({
  home_team_id: teams[0].team_id,
  away_team_id: teams[1].team_id,
  date: "2025-03-09",
  time: "13:00",
  location: "Sewell-Thomas Stadium, Tuscaloosa, AL",
  status: "final",
  home_score: 4,
  away_score: 4,
  inning: "F/10",
  series_game: 3,
  conference_game: true,
  tv_network: "SEC Network+",
  notes: "Extra innings thriller — Alabama walks off in the 10th",
});

// ALA vs Ole Miss — 3-game series (2 completed, 1 upcoming)
allGames.push({
  home_team_id: teams[2].team_id,
  away_team_id: teams[0].team_id,
  date: "2025-03-14",
  time: "18:30",
  location: "Swayze Field, Oxford, MS",
  status: "final",
  home_score: 6,
  away_score: 1,
  inning: "F",
  series_game: 1,
  conference_game: true,
  tv_network: "SEC Network",
  notes: null,
});
allGames.push({
  home_team_id: teams[2].team_id,
  away_team_id: teams[0].team_id,
  date: "2025-03-15",
  time: "14:00",
  location: "Swayze Field, Oxford, MS",
  status: "final",
  home_score: 3,
  away_score: 5,
  inning: "F",
  series_game: 2,
  conference_game: true,
  tv_network: "ESPN+",
  notes: null,
});
allGames.push({
  home_team_id: teams[2].team_id,
  away_team_id: teams[0].team_id,
  date: "2025-03-16",
  time: "13:00",
  location: "Swayze Field, Oxford, MS",
  status: "scheduled",
  home_score: null,
  away_score: null,
  inning: null,
  series_game: 3,
  conference_game: true,
  tv_network: "SEC Network+",
  notes: "Series rubber match",
});

// LSU vs Ole Miss — 3-game series (upcoming)
allGames.push({
  home_team_id: teams[1].team_id,
  away_team_id: teams[2].team_id,
  date: "2025-03-21",
  time: "19:00",
  location: "Alex Box Stadium, Baton Rouge, LA",
  status: "scheduled",
  home_score: null,
  away_score: null,
  inning: null,
  series_game: 1,
  conference_game: true,
  tv_network: "ESPN2",
  notes: "Friday night showdown at The Box",
});
allGames.push({
  home_team_id: teams[1].team_id,
  away_team_id: teams[2].team_id,
  date: "2025-03-22",
  time: "15:00",
  location: "Alex Box Stadium, Baton Rouge, LA",
  status: "scheduled",
  home_score: null,
  away_score: null,
  inning: null,
  series_game: 2,
  conference_game: true,
  tv_network: "SEC Network",
  notes: null,
});
allGames.push({
  home_team_id: teams[1].team_id,
  away_team_id: teams[2].team_id,
  date: "2025-03-23",
  time: "13:00",
  location: "Alex Box Stadium, Baton Rouge, LA",
  status: "scheduled",
  home_score: null,
  away_score: null,
  inning: null,
  series_game: 3,
  conference_game: true,
  tv_network: "ESPN+",
  notes: null,
});

// Non-conference midweek games (completed)
allGames.push({
  home_team_id: teams[0].team_id,
  away_team_id: "team-ext-1",
  date: "2025-03-04",
  time: "18:00",
  location: "Sewell-Thomas Stadium, Tuscaloosa, AL",
  status: "final",
  home_score: 9,
  away_score: 2,
  inning: "F",
  series_game: null,
  conference_game: false,
  tv_network: "SEC Network+",
  notes: "Midweek vs Samford",
});
allGames.push({
  home_team_id: teams[1].team_id,
  away_team_id: "team-ext-2",
  date: "2025-03-04",
  time: "18:30",
  location: "Alex Box Stadium, Baton Rouge, LA",
  status: "final",
  home_score: 12,
  away_score: 1,
  inning: "F/7",
  series_game: null,
  conference_game: false,
  tv_network: "SEC Network+",
  notes: "Midweek vs Nicholls — run rule",
});
allGames.push({
  home_team_id: teams[2].team_id,
  away_team_id: "team-ext-3",
  date: "2025-03-11",
  time: "18:00",
  location: "Swayze Field, Oxford, MS",
  status: "final",
  home_score: 7,
  away_score: 3,
  inning: "F",
  series_game: null,
  conference_game: false,
  tv_network: null,
  notes: "Midweek vs Memphis",
});

// Upcoming midweek
allGames.push({
  home_team_id: teams[0].team_id,
  away_team_id: "team-ext-4",
  date: "2025-03-18",
  time: "18:00",
  location: "Sewell-Thomas Stadium, Tuscaloosa, AL",
  status: "scheduled",
  home_score: null,
  away_score: null,
  inning: null,
  series_game: null,
  conference_game: false,
  tv_network: null,
  notes: "Midweek vs Troy",
});
allGames.push({
  home_team_id: teams[1].team_id,
  away_team_id: "team-ext-5",
  date: "2025-03-18",
  time: "18:30",
  location: "Alex Box Stadium, Baton Rouge, LA",
  status: "scheduled",
  home_score: null,
  away_score: null,
  inning: null,
  series_game: null,
  conference_game: false,
  tv_network: "SEC Network+",
  notes: "Midweek vs UNO",
});
allGames.push({
  home_team_id: teams[2].team_id,
  away_team_id: "team-ext-6",
  date: "2025-03-19",
  time: "18:00",
  location: "Swayze Field, Oxford, MS",
  status: "scheduled",
  home_score: null,
  away_score: null,
  inning: null,
  series_game: null,
  conference_game: false,
  tv_network: null,
  notes: "Midweek vs Arkansas State",
});

// ─── Write JSON files ─────────────────────────────────────────────────────────

const dataDir = path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });

function writeJson(filename: string, data: unknown): void {
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
  console.log(`Wrote ${filePath}`);
}

writeJson("teams.json", teamsJson);
writeJson("players.json", playersJson);
writeJson("player_stats.json", statsJson);
writeJson("games.json", allGames);

console.log(`\nDone! Generated:`);
console.log(`  ${teamsJson.length} teams`);
console.log(`  ${playersJson.length} players`);
console.log(`  ${statsJson.length} player stat lines`);
console.log(`  ${allGames.length} games`);
