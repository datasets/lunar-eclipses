// Builds data/*.csv from NASA's Five Millennium Catalog of Lunar Eclipses.
// Source: https://eclipse.gsfc.nasa.gov/5MCLE/5MKLEcatalog.txt
// Retrieved: 2026-12-26 (the file is dated 2011 May 23, last changed 2013-06-25)
// Terms: "Permission is freely granted to reproduce this data when accompanied by an acknowledgment:
//   'Eclipse Predictions by Fred Espenak and Jean Meeus (NASA's GSFC)'"
//   https://eclipse.gsfc.nasa.gov/LEcat5/LEcatkey.html (copy in archive/LEcatkey-terms.html)
//
//   node scripts/build.mjs            fetch the file again, then build
//   node scripts/build.mjs --offline  build from archive/
import { readFileSync, writeFileSync } from "node:fs";

const SRC = "https://eclipse.gsfc.nasa.gov/5MCLE/5MKLEcatalog.txt";
const root = new URL("..", import.meta.url);
const ARCHIVE = new URL("archive/5MKLEcatalog.txt", root);
const die = (msg) => { throw new Error(msg); };
const check = (ok, msg) => { if (!ok) die(msg); };

let raw;
if (process.argv.includes("--offline")) raw = readFileSync(ARCHIVE, "latin1");
else {
  const res = await fetch(SRC, { headers: { "user-agent": "DataHub (datahub.io)" }, signal: AbortSignal.timeout(60000) });
  check(res.ok, `fetch failed: ${res.status}`);
  raw = Buffer.from(await res.arrayBuffer()).toString("latin1");
}

const lines = raw.split(/\r?\n/);

// The columns are fixed-width, so the header must be exactly the one this parser was written for.
const HEADER = " Num        Date      Eclipse    DT     Num  Num  Type QSE  Gamma    Mag.    Mag.    Pen.   Par.  Total   Lat.  Lng.";
const at = lines.indexOf(HEADER);
check(at > 0, "column header not found or changed: check the layout before building");

const ROW = /^(\d{5}) +(-?\d{4}) ([A-Z][a-z]{2}) (\d\d)  (\d\d):(\d\d):(\d\d) +(-?\d+) +(-?\d+) +(-?\d{3}) +([NPT][-+xbem]?) +([-apth]{2}) +(-?\d+\.\d{4}) +(-?\d+\.\d{4}) +(-?\d+\.\d{4}) +(\d+\.\d) +(\d+\.\d|-) +(\d+\.\d|-) +(\d+)([NS]) +(\d+)([EW]) *$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TYPE = { N: "Penumbral", P: "Partial", T: "Total" };
const DETAIL = {
  "+": "Central, Moon north of shadow axis", "-": "Central, Moon south of shadow axis",
  x: "Whole Moon in outer shadow", b: "First of its Saros series", e: "Last of its Saros series",
};

const p2 = (n) => String(n).padStart(2, "0");
const isoDate = (y, m, d) => `${y < 0 ? "-" : ""}${String(Math.abs(y)).padStart(4, "0")}-${p2(m)}-${p2(d)}`;
const era = (y) => (y <= 0 ? `${1 - y} BCE` : `${y} CE`);
const isGregorian = (y, m, d) => y > 1582 || (y === 1582 && (m > 10 || (m === 10 && d >= 15)));

// Day number (Julian Day at noon) from a date in the catalogue's calendar, and back.
function toDay(y, m, d) {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  const base = d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4);
  return isGregorian(y, m, d) ? base - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045 : base - 32083;
}
function fromDay(j) {
  let c = j + 32082, b = 0;
  if (j >= 2299161) { const a = j + 32044; b = Math.floor((4 * a + 3) / 146097); c = a - Math.floor((146097 * b) / 4); }
  const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor((1461 * d) / 4), m = Math.floor((5 * e + 2) / 153);
  return [100 * b + d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1];
}

const rows = [];
for (const line of lines.slice(at + 2)) {
  if (!line.trim()) continue;
  const m = ROW.exec(line) ?? die(`cannot read this line: ${line}`);
  const [year, month, day] = [Number(m[2]), MONTHS.indexOf(m[3]) + 1, Number(m[4])];
  check(month > 0, `unknown month in: ${line}`);
  const type = TYPE[m[11][0]], mark = m[11][1] ?? "";
  check(!mark || DETAIL[mark], `unknown type code ${m[11]} in: ${line}`);
  const opt = (s) => (s === "-" ? "" : s);
  const [pen, par, tot] = [m[16], opt(m[17]), opt(m[18])];

  // The three lengths must fit the type, nest inside one another and stay physically possible.
  const [gamma, penMag, umbMag] = [m[13], m[14], m[15]].map(Number);
  check((par !== "") === (type !== "Penumbral") && (tot !== "") === (type === "Total"), `phase lengths do not fit the type: ${line}`);
  check((type === "Total") === umbMag >= 1 && (type === "Penumbral") === umbMag < 0, `umbral magnitude does not fit the type: ${line}`);
  check(+pen > +par && +pen < 400 && (par === "" || +par < 240) && (tot === "" || (+tot < +par && +tot > 0 && +tot < 108)), `impossible phase length: ${line}`);
  check(Math.abs(gamma) < 1.6 && penMag > umbMag && penMag > 0 && penMag < 3, `impossible magnitude or gamma: ${line}`);
  check(+m[19] <= 30 && +m[21] <= 180, `impossible position: ${line}`);

  const day0 = toDay(year, month, day);
  check(fromDay(day0).join() === [year, month, day].join(), `not a real date: ${line}`);
  // Universal Time = Dynamical Time minus delta T, to the nearest minute; this can move the date.
  const minutes = Math.round((+m[5] * 3600 + +m[6] * 60 + +m[7] - +m[8]) / 60);
  const shift = Math.floor(minutes / 1440), mins = minutes - shift * 1440;
  rows.push({
    date: isoDate(year, month, day), year, year_name: era(year), type, totality_minutes: tot,
    partial_minutes: par, penumbral_minutes: pen,
    date_ut: isoDate(...fromDay(day0 + shift)), time_ut: `${p2(Math.floor(mins / 60))}:${p2(mins % 60)}`,
    time_td: `${m[5]}:${m[6]}:${m[7]}`, delta_t_seconds: m[8],
    umbral_magnitude: m[15], penumbral_magnitude: m[14], gamma: m[13], detail: DETAIL[mark] ?? "",
    saros_series: Number(m[10]), zenith_latitude: m[20] === "S" ? -m[19] || 0 : +m[19], zenith_longitude: m[22] === "W" ? -m[21] || 0 : +m[21],
    catalog_number: Number(m[1]), _day: day0, _dmy: `${day} ${LONG[month - 1]} ${year}`,
  });
}

// Totals published on the catalogue's own page, and literals read off the file by hand.
const count = (t) => rows.filter((r) => r.type === t).length;
check(rows.length === 12064 && count("Penumbral") === 4378 && count("Partial") === 4207 && count("Total") === 3479, "counts differ from the ones NASA states");
rows.forEach((r, i) => {
  check(r.catalog_number === i + 1, `catalogue number out of order at ${r.date}`);
  check(i === 0 || r._day > rows[i - 1]._day, `dates out of order at ${r.date}`);
  // Eclipses fall on full moons: whole numbers of lunar months apart.
  if (i) { const gap = r._day - rows[i - 1]._day; check(Math.abs(gap - Math.round(gap / 29.530589) * 29.530589) < 2, `not a full moon apart: ${r.date}`); }
});
const anchor = (date, want) => { const r = rows.find((x) => x.date === date); for (const k in want) check(String(r?.[k]) === want[k], `${date} ${k}: ${r?.[k]}, expected ${want[k]}`); };
anchor("-1999-06-26", { type: "Penumbral", penumbral_minutes: "268.8", partial_minutes: "", totality_minutes: "", zenith_latitude: "-24", zenith_longitude: "-22", saros_series: "17" });
anchor("0318-05-31", { type: "Total", totality_minutes: "106.6", partial_minutes: "236.0", penumbral_minutes: "374.1", umbral_magnitude: "1.7951", gamma: "0.0160" });
anchor("2000-07-16", { type: "Total", totality_minutes: "106.4", saros_series: "129" });
anchor("2028-12-31", { type: "Total", totality_minutes: "71.3", delta_t_seconds: "77", time_ut: "16:52", zenith_latitude: "23", zenith_longitude: "108" });
anchor("2029-06-26", { type: "Total", totality_minutes: "101.9", delta_t_seconds: "77" });
anchor("2669-02-08", { type: "Partial", partial_minutes: "210.0", totality_minutes: "" });
anchor("3000-11-04", { type: "Penumbral", penumbral_minutes: "214.8", zenith_longitude: "-72" });

const byCentury = [];
for (let start = -1999; start <= 2901; start += 100) {
  const c = rows.filter((r) => r.year >= start && r.year <= start + 99);
  const tot = c.filter((r) => r.type === "Total").map((r) => +r.totality_minutes);
  const n = (t) => c.filter((r) => r.type === t).length;
  const end = start + 99;
  byCentury.push({
    century: end <= 0 ? `${1 - start} to ${1 - end} BCE` : `${start} to ${end} CE`, start_year: start,
    total_eclipses: tot.length, partial_eclipses: n("Partial"), penumbral_eclipses: n("Penumbral"), all_eclipses: c.length,
    longest_totality_minutes: Math.max(...tot).toFixed(1), mean_totality_minutes: (tot.reduce((a, b) => a + b, 0) / tot.length).toFixed(1),
  });
}
check(byCentury.length === 50 && byCentury.reduce((a, c) => a + c.all_eclipses, 0) === rows.length, "centuries do not add up");

const near = rows.filter((r) => r.type === "Total" && r.year >= 2025 && r.year <= 2033)
  .map((r) => ({ eclipse: r._dmy, date: r.date, totality_minutes: r.totality_minutes, totality_minutes_rounded: Math.round(r.totality_minutes), time_ut: r.time_ut, date_ut: r.date_ut }));
check(near.every((r) => r.date === r.date_ut), "Universal Time date differs in the short list");

const toCsv = (list, cols) => [cols.join(","), ...list.map((r) => cols.map((c) => (/[",\n]/.test(String(r[c])) ? `"${String(r[c]).replaceAll('"', '""')}"` : String(r[c]))).join(","))].join("\n") + "\n";
const out = {
  "eclipses-by-century": [byCentury, Object.keys(byCentury[0])],
  "total-eclipses-2025-2033": [near, ["eclipse", "date", "time_ut", "totality_minutes", "totality_minutes_rounded"]],
  "all-lunar-eclipses": [rows, Object.keys(rows[0]).filter((k) => !k.startsWith("_"))],
};
for (const [name, [list, cols]] of Object.entries(out)) writeFileSync(new URL(`data/${name}.csv`, root), toCsv(list, cols));
if (!process.argv.includes("--offline")) writeFileSync(ARCHIVE, raw, "latin1");
console.log(Object.entries(out).map(([n, [l]]) => `${n}: ${l.length} rows`).join("\n"));
