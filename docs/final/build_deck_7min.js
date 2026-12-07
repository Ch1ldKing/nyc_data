// Build the 7-minute oral-defense deck from docs/Top 15 panels.md and docs/panels/.
// Usage (from the project root):
//   NODE_PATH=<dir with pptxgenjs, sharp> node docs/defense/build_deck.js <fig10_map.png> <apply_theme.js>
// Writes docs/defense/NYC_street_flooding_defense_7min.pptx (7-minute cut: title, data sources, slides 3, 9, 10, 12, 13, 17, 18 of the full deck, thank-you). All images are embedded.
const path = require("path");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const { FaPhoneAlt, FaCloudRain, FaMountain, FaUsers } = require("react-icons/fa");
const { MdSensors, MdWaterDrop } = require("react-icons/md");
async function iconData(Comp, hex) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + hex, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

const ROOT = path.resolve(__dirname, "../..");
const P = (n) => path.join(ROOT, "docs/panels", n + ".png");
const FIG10_MAP = process.argv[2];
const { applyTheme } = require(process.argv[3]);
const OUT = path.join(__dirname, "NYC_street_flooding_defense_7min.pptx");

const THEME = {
  name: "Rain to Street",
  headFontFace: "Times New Roman",
  bodyFontFace: "Times New Roman",
  colors: {
    dk1: "172B3B", lt1: "FFFFFF", dk2: "0E1E2B", lt2: "EEF2F5",
    accent1: "0072B2", accent2: "D55E00", accent3: "53616C", accent4: "468051",
    accent5: "E69F00", accent6: "B8C4CE", hlink: "0072B2", folHlink: "53616C",
  },
};

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
  pres.title = "When Does Rain Become a Street Flood?";
  pres.subject = "NYC urban pluvial flooding: oral defense";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const HEX = THEME.colors;

  // ---------------------------------------------------------------- layouts
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: HEX.lt1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.66, w: 12.13, h: 1.0,
          fontFace: "Times New Roman", fontSize: 28, bold: true, color: C.text1, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: 12.25, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent3, align: "right" },
  });
  pres.defineSlideMaster({
    title: "DARK",
    background: { color: HEX.dk2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 1.6,
          fontFace: "Times New Roman", fontSize: 44, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.8, w: 11.0, h: 1.2,
          fontFace: "Times New Roman", fontSize: 20, color: C.accent6, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "DARK_CONTENT",
    background: { color: HEX.dk2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.55, w: 12.13, h: 0.9,
          fontFace: "Times New Roman", fontSize: 32, bold: true, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: 12.25, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
  });

  // ---------------------------------------------------------------- helpers
  const meta = {};
  async function aspect(file) {
    if (!meta[file]) { const m = await sharp(file).metadata(); meta[file] = m.width / m.height; }
    return meta[file];
  }
  // fit an image inside a box, anchored left/center/right; returns placement
  async function img(slide, file, box, anchor = "center", alt = "") {
    const a = await aspect(file);
    let w = box.w, h = w / a;
    if (h > box.h) { h = box.h; w = h * a; }
    const x = anchor === "left" ? box.x : anchor === "right" ? box.x + box.w - w : box.x + (box.w - w) / 2;
    const y = box.y + (box.h - h) / 2;
    slide.addImage({ path: file, x, y, w, h, altText: alt, objectName: "figure" });
    return { x, y, w, h };
  }
  const at = (pl, fx, fy) => ({ x: pl.x + fx * pl.w, y: pl.y + fy * pl.h });

  let section = "";
  function content(title, rq) {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
    s.addText(title, { placeholder: "title" });
    return s;
  }
  function stat(s, big, label, x, y, w, color) {
    s.addText(big, { x, y, w, h: 0.62, fontFace: "Times New Roman", fontSize: 34, bold: true, color: color || C.accent2,
      margin: 0, valign: "bottom", isTextBox: true });
    s.addText(label, { x, y: y + 0.66, w, h: 0.5, fontSize: 14, color: C.accent3, margin: 0, valign: "top",
      isTextBox: true });
  }
  const BODY = { y: 1.9, h: 4.95 }; // content band

  // =========================================================== 1 · title
  section = "Opening";
  pres.addSection({ title: section });
  let s = pres.addSlide({ masterName: "DARK", sectionTitle: section });
  s.addText("When Does Rain Become a Street Flood?", { placeholder: "title" });
  s.addText("Evidence from 16 years of 311 reports, 496 water sensors and New York City's terrain",
    { placeholder: "body" });
  s.addNotes(`Good morning. Our question is simple to say and hard to answer: when rain falls on New York, which streets actually flood, and why those streets? In seven minutes I will walk through where floods are reported, what rain drives them, what the ground adds, whether a model can find them, and who lives with the risk.`);


  // =========================================================== data sources
  section = "Data";
  pres.addSection({ title: section });
  s = content("Six Public Data Sources, Joined on One 500 m Grid", "Data");
  const srcs = [
    [FaPhoneAlt, "NYC 311", "45,874 street-flooding reports", "Who noticed water"],
    [MdSensors, "FloodNet", "496 street-level water-depth sensors", "Measured depth, no human in the loop"],
    [FaCloudRain, "Rain gauges", "5 gauges: Central Park and four airports", "When and how hard it rained"],
    [FaMountain, "Terrain & land cover", "USGS 3DEP elevation (10 m), NYC Land Cover 2017", "Where water collects"],
    [MdWaterDrop, "Catch basins", "About 154,000 NYCDEP curb drains", "Where water can leave"],
    [FaUsers, "People & hazard maps", "CDC Social Vulnerability Index, DEP stormwater flood map", "Who is exposed"],
  ];
  for (let i = 0; i < srcs.length; i++) {
    const [Ico, name, what, role] = srcs[i];
    const x = 0.6 + (i % 3) * 4.15, y = 1.95 + Math.floor(i / 3) * 2.2;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 3.83, h: 1.95, fill: { color: C.background2 },
      line: { color: C.background2 }, rectRadius: 0.1, objectName: "source-card" });
    s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: y + 0.25, w: 0.6, h: 0.6, fill: { color: C.accent1 },
      line: { color: C.accent1 }, objectName: "source-icon-bg" });
    s.addImage({ data: await iconData(Ico, "FFFFFF"), x: x + 0.39, y: y + 0.39, w: 0.32, h: 0.32, altText: name + " icon", objectName: "source-icon" });
    s.addText(name, { x: x + 1.0, y: y + 0.25, w: 2.65, h: 0.6, fontFace: "Times New Roman", fontSize: 18, bold: true,
      color: C.text1, margin: 0, valign: "middle", isTextBox: true });
    s.addText(what, { x: x + 0.25, y: y + 1.05, w: 3.35, h: 0.7, fontSize: 16, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  }
  s.addNotes(`We combine six public sources. 311 tells us where and when people noticed water. FloodNet sensors measure water depth directly, with no human in the loop. Five rain gauges tell us when and how hard it rained. Elevation and land cover show where water collects, and the city's 154,000 catch basins show where it can leave. Finally, the social vulnerability index and the city's own flood simulation tell us who is exposed. Everything is joined on a grid of 500-metre cells across 1,137 storms.`);

  // =========================================================== 3 · RQ1 map
  section = "1 · Where";
  pres.addSection({ title: section });
  s = content("Flood Reports Come From Across the City, Not Only the Waterfront", "Q1 · Where are floods reported?");
  await img(s, P("01_fig1a_report_map"), { x: 0.5, y: BODY.y, w: 7.9, h: BODY.h }, "left", "Fig 1a: map of street-flooding reports per km² per year");
  stat(s, "45,874", "street-flooding reports, 2010–2026", 8.75, 2.4, 4.0);
  stat(s, "Inland", "dark cells run through inland Queens, south Brooklyn and Staten Island's east shore", 8.75, 3.9, 4.0, C.accent1);
  s.addNotes(`New York's flooding is usually pictured as a coastal problem, so we start with where people actually report it.

Each square is a 500-metre cell, coloured by street-flooding reports per square kilometre per year, 2010 to 2026: 45,874 reports in all.

If this were mainly the sea, the dark cells would hug the shoreline. Instead they run through inland Queens, southern Brooklyn and Staten Island's east shore. That points at rainwater that cannot drain away, not the ocean coming in.

One caution: a pale cell means few calls, not a dry street. 311 records people noticing water.

So flooding is a citywide, rain-driven problem. The obvious next question: what kind of rain causes it?`);

  // =========================================================== 9 · RQ3 intensity x duration
  section = "3 · Rain";
  pres.addSection({ title: section });
  s = content("The Worst Storms Are Intense and Long, Not One or the Other", "Q3 · What kind of rain floods streets?");
  const pl9 = await img(s, P("06_fig3c_intensity_duration"), { x: 0.5, y: BODY.y, w: 9.2, h: BODY.h }, "left", "Fig 3c: median reports per storm by peak intensity and duration");
  const c9 = at(pl9, 0.716, 0.122), d9 = at(pl9, 0.87, 0.795);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: c9.x, y: c9.y, w: d9.x - c9.x, h: d9.y - c9.y, fill: { color: "FFFFFF", transparency: 100 },
    line: { color: C.text1, width: 2.5 }, rectRadius: 0.06, objectName: "highlight-column" });
  s.addText("Within the most intense column (≥ 15 mm/h)", { x: 10.0, y: 1.95, w: 2.73, h: 0.7, fontSize: 14, bold: true, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  stat(s, "14", "median reports, storms under 4 h", 10.0, 2.7, 2.73, C.accent1);
  stat(s, "94", "12–18 h", 10.0, 3.95, 2.73);
  stat(s, "178", "24–72 h", 10.0, 5.2, 2.73);
  s.addNotes(`Every storm is placed in this grid by its peak one-hour intensity, left to right, and how long it lasted, bottom to top. The number in each cell is the median count of street-flooding reports for storms of that kind.

Look at the outlined column, the most intense storms. Under four hours: a median of 14 reports. Twelve to eighteen hours: 94. A day or more: 178.

So "short burst or long soak" is a false choice. It is the combination that overwhelms the streets. Those top-right cells hold only four to twelve storms each, so read them as sizes, not precise values.

This tells us which storms are dangerous. It does not tell us where any one storm will flood.`);

  // =========================================================== 10 · RQ3 footprints
  s = content("Each Big Storm Floods Its Own Set of Places", "Q3 · What kind of rain floods streets?");
  await img(s, P("07_fig4e_footprint_similarity"), { x: 0.5, y: BODY.y, w: 6.7, h: BODY.h }, "left", "Fig 4e: rank correlation of cell report counts between the 14 largest storms");
  stat(s, "ρ = 0.08", "median rank correlation between the 14 largest storms (1 = same map, 0 = unrelated)", 7.7, 2.6, 5.0);
  s.addText("Rain tells us when. To know where, we need the ground.", { x: 7.7, y: 4.4, w: 5.0, h: 0.7, fontSize: 18, bold: true,
    color: C.accent1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes(`So we compare where big storms flood. We take the fourteen storms with the most reports and, for every pair, ask: do the cells that reported a lot in one also report a lot in the other? That is a rank correlation. One means the same map, zero means unrelated.

Ignore the diagonal, which is a storm compared with itself. Everything else is pale. The median correlation is 0.08. Each big storm floods mostly its own places.

The likely reason: downpours hit some neighbourhoods and spare others, and five rain gauges cannot resolve that.

So rain tells us when. To know where, we have to look at the ground: the terrain and the drains.`);

  // =========================================================== 12 · RQ4 drains
  section = "4 · Ground";
  pres.addSection({ title: section });
  s = content("Drain Coverage Is Uneven, and Dense Drains Often Mark Past Flooding", "Q4 · What on the ground makes it worse?");
  await img(s, P("09_fig7a_basin_density"), { x: 0.4, y: BODY.y, w: 4.25, h: BODY.h }, "center", "Fig 7a: catch basins per road hectare");
  await img(s, P("10_fig7b_basin_distance"), { x: 4.75, y: BODY.y, w: 4.25, h: BODY.h }, "center", "Fig 7b: mean distance to nearest catch basin");
  stat(s, "16", "basins per road hectare in the median street cell (Queens 19.8, Bronx 12.1)", 9.35, 2.3, 3.4, C.accent1);
  stat(s, "51 m", "median walk to the nearest drain (Staten Island 64 m)", 9.35, 3.9, 3.4);
  stat(s, "ρ = −0.63", "dense drains are usually close drains", 9.35, 5.5, 3.4, C.text1);
  s.addNotes(`The drains. A catch basin is the grated drain at the curb, and the city has about 154,000 of them.

On the left, basins per hectare of road: the median street cell has 16, Queens is densest, the Bronx sparsest. On the right, the average distance to the nearest drain: about 51 metres, highest in Staten Island at 64. The two maps largely agree, with a rank correlation of minus 0.63.

One caution matters. The city adds basins where people complain, so dense drains often mark places that already flooded. Density alone is not proof of protection.

So the next slide asks a sharper question: where do floods keep recurring while drains stay sparse?`);

  // =========================================================== 13 · RQ4 gaps
  s = content("59 Hotspots Have Below-Median Drain Coverage: A List for Site Visits", "Q4 · What on the ground makes it worse?");
  await img(s, P("11_fig7c_coverage_gaps"), { x: 0.5, y: BODY.y, w: 5.6, h: BODY.h }, "center", "Fig 7c: hotspot cells with below-median catch-basin coverage");
  stat(s, "59 of 215", "hotspot cells with fewer basins per road hectare than the median street cell", 6.6, 2.4, 3.4);
  stat(s, "~140,000", "residents in those 59 cells", 10.2, 2.4, 2.5, C.accent1);
  s.addText([{ text: "Staten Island 23", options: { bold: true } }, { text: "   ·   " }, { text: "Brooklyn 14", options: { bold: true } },
    { text: "   ·   " }, { text: "Queens 13", options: { bold: true } }],
    { x: 6.6, y: 4.0, w: 6.1, h: 0.45, fontSize: 18, color: C.text1, margin: 0, isTextBox: true });
  s.addNotes(`We combine two conditions. First, hotspots: cells in the city's top ten percent for reports in at least eight of sixteen years, or in a statistically significant cluster of high report rates. That gives 215 cells. Second, drain coverage below the median street cell.

The dark red cells meet both: 59 of them, mostly in Staten Island, Brooklyn and Queens, home to about 140,000 people.

This is a screening list, not a diagnosis: we have no pipe sizes, blockages or capacity data. Water keeps showing up here and drain count is below the city norm, so this is where an engineer should look first.

Can a model find such places during a storm, before the calls come in?`);

  // =========================================================== 17 · RQ5 storm case
  section = "5 · Model";
  pres.addSection({ title: section });
  s = content("Adding Terrain and Drains Changes Where the Model Looks, and Ranks Cells Better", "Q5 · Can a model point at the right streets?");
  await img(s, FIG10_MAP, { x: 0.5, y: BODY.y, w: 6.9, h: BODY.h }, "left", "Fig 10: priority cells chosen by each model for the 28–29 Sep 2023 storm");
  stat(s, "56", "reports captured, rain only", 7.6, 1.95, 2.4, C.accent1);
  stat(s, "174", "reports captured, rain + physical", 10.2, 1.95, 2.5);
  const leg = [["Added by physical", "fill", HEX.accent2], ["Dropped by physical", "open", HEX.accent1],
    ["Selected by both", "fill", "344A60"], ["Cell with ≥ 1 report", "dot", HEX.dk1]];
  leg.forEach(([t, kind, col], i) => {
    const x = 7.6 + (i % 2) * 2.6, y = 3.35 + Math.floor(i / 2) * 0.4;
    if (kind === "dot") s.addShape(pres.shapes.OVAL, { x: x + 0.07, y: y + 0.09, w: 0.12, h: 0.12, fill: { color: col }, line: { color: col }, objectName: "legend-key" });
    else s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.03, w: 0.25, h: 0.25, fill: kind === "fill" ? { color: col } : { color: "FFFFFF" },
      line: { color: col, width: kind === "open" ? 1.75 : 0.5 }, objectName: "legend-key" });
    s.addText(t, { x: x + 0.35, y, w: 2.2, h: 0.32, fontSize: 13, color: C.text1, margin: 0, valign: "middle", isTextBox: true });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.6, y: 4.5, w: 5.13, h: 1.0, fill: { color: C.background2 }, line: { color: C.background2 },
    rectRadius: 0.08, objectName: "evidence-box" });
  s.addText([{ text: "211 unseen storms  ", options: { bold: true, color: C.accent1 } },
    { text: "within-storm AUC 0.53 → 0.66", options: { bold: true, color: C.text1 } }],
    { x: 7.75, y: 4.5, w: 4.83, h: 1.0, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes(`First, what the model does. For every cell and storm it predicts the chance of at least one street-flooding report. It is a gradient-boosted tree model, trained on storms up to mid-2022 and tested on storms it never saw. Two versions: rain only, and rain plus terrain, buildings, drains and greenness.

The evidence is in the box at the bottom right. Across 211 unseen storms, the model's ability to rank cells within a storm rises from 0.53, barely above a coin flip, to 0.66.

The map shows what that looks like for one storm, September 2023. Each model gets the same budget of 243 cells. Orange squares are cells the physical model added, blue outlines are cells it dropped. Rain-only piles up near one gauge; the physical model spreads to low, flat ground.

The 56 versus 174 reports is illustrative only: 638 tied cells mean rain-only could have caught anywhere from 0 to 144.`);

  // =========================================================== 18 · RQ6 equity
  section = "6 · People";
  pres.addSection({ title: section });
  s = content("Flood Hazard Peaks in Middle-Vulnerability Neighborhoods, Not the Most Vulnerable", "Q6 · Who lives with the hazard?");
  // line colours match the figure's series (orange record, black model, blue DEP map)
  [["The record", "storm-time report rate, smoothed", "EB6834"], ["The model", "predicted risk for a 30 mm/h, 60 mm storm", "0B0B0B"],
   ["City simulation", "DEP's extreme-storm flood map", "2A78D6"]].forEach(([k, v, col], i) => {
    const y = 2.4 + i * 1.2;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 3.9, h: 0.9, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.08, objectName: "measure-card" });
    s.addShape(pres.shapes.LINE, { x: 0.8, y: y + 0.45, w: 0.4, h: 0, line: { color: col, width: 3 }, objectName: "series-key" });
    s.addText(k, { x: 1.35, y, w: 3.05, h: 0.9, fontSize: 18, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  await img(s, P("15_fig11b_hazard_vs_svi"), { x: 4.7, y: 1.75, w: 3.4, h: 5.15 }, "center", "Fig 11b: mean hazard percentile by social vulnerability decile");
  stat(s, "57–59", "hazard percentile at the peak, vulnerability decile 6", 8.5, 2.3, 4.2);
  stat(s, "34–38", "in the most vulnerable decile (41–44 in the least)", 8.5, 3.85, 4.2, C.accent1);
  stat(s, "~1.0 M", "residents in cells in the top third for both hazard and vulnerability", 8.5, 5.4, 4.2, C.text1);
  s.addNotes(`Last question: who lives with the hazard? Three measures, each turned into a citywide percentile: the storm-time report record, the model's risk for a heavy design storm, and the city's hydraulic flood simulation.

The x-axis sorts cells from least to most socially vulnerable. All three lines draw the same arch. Hazard peaks around the 57th to 59th percentile in the middle deciles, and is lowest, the 34th to 38th, in the most vulnerable decile.

Two cautions. Two of the measures are built from 311, so their agreement is partly by construction. And the model version used here includes population features.

Still, about one million people live where hazard and vulnerability are both in the top third. That is where help is needed first.`);

  // =========================================================== thank you
  section = "Close";
  pres.addSection({ title: section });
  s = pres.addSlide({ masterName: "DARK", sectionTitle: section });
  s.addText("Thank You", { placeholder: "title" });
  s.addText("Questions welcome", { placeholder: "body" });
  s.addNotes(`To sum it up in one line: rain tells us when streets flood, the ground tells us where, and 311 only sees the floods people notice. Thank you. I am happy to take questions.`);

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
