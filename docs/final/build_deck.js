// Build the oral-defense deck from docs/Top 15 panels.md and docs/panels/.
// Usage (from the project root):
//   NODE_PATH=<dir with pptxgenjs, sharp> node docs/defense/build_deck.js <fig10_map.png> <apply_theme.js>
// Writes docs/defense/NYC_street_flooding_defense.pptx. All images are embedded.
const path = require("path");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "../..");
const P = (n) => path.join(ROOT, "docs/panels", n + ".png");
const FIG10_MAP = process.argv[2];
const { applyTheme } = require(process.argv[3]);
const OUT = path.join(__dirname, "NYC_street_flooding_defense.pptx");

const THEME = {
  name: "Rain to Street",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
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
          fontFace: "Cambria", fontSize: 28, bold: true, color: C.text1, valign: "top", align: "left", margin: 0 }, text: "" } },
      { text: { text: "NYC street flooding  ·  311 × FloodNet × terrain", options: {
          x: 0.6, y: 7.0, w: 6.5, h: 0.3, fontSize: 10, color: C.accent3, margin: 0 } } },
    ],
    slideNumber: { x: 12.25, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent3, align: "right" },
  });
  pres.defineSlideMaster({
    title: "DARK",
    background: { color: HEX.dk2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 1.6,
          fontFace: "Cambria", fontSize: 44, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.8, w: 11.0, h: 1.2,
          fontFace: "Calibri", fontSize: 20, color: C.accent6, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "DARK_CONTENT",
    background: { color: HEX.dk2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.55, w: 12.13, h: 0.9,
          fontFace: "Cambria", fontSize: 32, bold: true, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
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
    // motif: research-question tag
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 0.25, w: rq.length * 0.085 + 0.4, h: 0.3,
      fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.15, objectName: "rq-tag" });
    s.addText(rq, { x: 0.6, y: 0.25, w: rq.length * 0.085 + 0.4, h: 0.3, fontSize: 11, bold: true,
      color: C.accent1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "rq-tag-text" });
    return s;
  }
  function question(s, text, x, y, w) {
    s.addText("QUESTION", { x, y, w, h: 0.25, fontSize: 11, bold: true, color: C.accent1, charSpacing: 2,
      margin: 0, isTextBox: true });
    s.addText(text, { x, y: y + 0.28, w, h: 0.9, fontSize: 16, italic: true, color: C.text1, margin: 0,
      valign: "top", isTextBox: true });
  }
  function stat(s, big, label, x, y, w, color) {
    s.addText(big, { x, y, w, h: 0.62, fontFace: "Cambria", fontSize: 34, bold: true, color: color || C.accent2,
      margin: 0, valign: "bottom", isTextBox: true });
    s.addText(label, { x, y: y + 0.66, w, h: 0.5, fontSize: 14, color: C.accent3, margin: 0, valign: "top",
      isTextBox: true });
  }
  function caveat(s, text, x, y, w, h) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: C.background2 },
      line: { color: C.background2 }, rectRadius: 0.08, objectName: "caveat-box" });
    s.addText([{ text: "Caveat  ", options: { bold: true, color: C.accent3 } }, { text, options: { color: C.text1 } }],
      { x: x + 0.15, y, w: w - 0.3, h, fontSize: 13, valign: "middle", margin: 0, isTextBox: true });
  }
  const BODY = { y: 1.9, h: 4.95 }; // content band

  // =========================================================== 1 · title
  section = "Opening";
  pres.addSection({ title: section });
  let s = pres.addSlide({ masterName: "DARK", sectionTitle: section });
  s.addText("When Does Rain Become a Street Flood?", { placeholder: "title" });
  s.addText("Evidence from 16 years of 311 reports, 496 water sensors and New York City's terrain",
    { placeholder: "body" });
  s.addText("NYC urban pluvial flooding  ·  oral defense", { x: 0.8, y: 6.5, w: 8, h: 0.35, fontSize: 14,
    color: C.accent6, margin: 0, isTextBox: true });
  s.addNotes(
`Good morning. The question behind this whole project is simple to say and surprisingly hard to answer: when rain falls on New York, which streets actually flood, and why those streets?

We will not answer it with one big model. We will answer it the way you would investigate anything new: look at where people say it floods, check whether that record can be trusted, find out what kind of rain matters, look at the ground underneath, and only then ask whether a model can point at the right streets. We finish with who lives with the risk.

Everything you will see is an observed association from real data: 311 calls, FloodNet water sensors, rain gauges, and city terrain and drainage maps. None of it is a causal estimate, and I will flag the places where the data can mislead us.`);

  // =========================================================== 2 · roadmap
  s = content("Six Questions Take Us From a 311 Call to a Priority List", "Roadmap");
  const defs = [
    ["Report", "A 311 street-flooding call: someone noticed and called. Not a measured flood."],
    ["Cell", "A 500 m × 500 m square of the city. We count reports per cell."],
    ["Storm", "Rainy hours separated by ≥6 dry hours. 1,137 storms, 2010–2026."],
  ];
  defs.forEach(([k, v], i) => {
    const y = 1.95 + i * 1.6;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 4.6, h: 1.35, fill: { color: C.background2 },
      line: { color: C.background2 }, rectRadius: 0.1, objectName: "definition-card" });
    s.addText(k, { x: 0.85, y: y + 0.15, w: 4.1, h: 0.4, fontFace: "Cambria", fontSize: 20, bold: true,
      color: C.accent1, margin: 0, isTextBox: true });
    s.addText(v, { x: 0.85, y: y + 0.55, w: 4.1, h: 0.7, fontSize: 14, color: C.text1, margin: 0,
      valign: "top", isTextBox: true });
  });
  const qs = [
    ["1", "Where are floods reported?", "Slides 3–4"],
    ["2", "Can the 311 record be trusted?", "Slides 5–7"],
    ["3", "What kind of rain floods streets?", "Slides 8–10"],
    ["4", "What on the ground makes it worse?", "Slides 11–14"],
    ["5", "Can a model point at the right streets?", "Slides 15–17"],
    ["6", "Who lives with the hazard?", "Slide 18"],
  ];
  qs.forEach(([n, q, sl], i) => {
    const y = 1.95 + i * 0.78;
    s.addShape(pres.shapes.OVAL, { x: 5.9, y: y + 0.05, w: 0.5, h: 0.5, fill: { color: C.accent1 },
      line: { color: C.accent1 }, objectName: "question-number" });
    s.addText(n, { x: 5.9, y: y + 0.05, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: C.background1,
      align: "center", valign: "middle", margin: 0, isTextBox: true });
    s.addText(q, { x: 6.65, y, w: 4.6, h: 0.6, fontSize: 18, color: C.text1, valign: "middle", margin: 0,
      isTextBox: true });
    s.addText(sl, { x: 11.3, y, w: 1.43, h: 0.6, fontSize: 13, color: C.accent3, valign: "middle", align: "right",
      margin: 0, isTextBox: true });
  });
  s.addNotes(
`Three words carry the whole talk, so let me pin them down on the left.

A report is a 311 call about street flooding. It tells us that somebody noticed water and picked up the phone. It does not tell us how deep the water was, or that there was water at all when nobody called. Keep that distinction in mind, because it comes back in question 2.

A cell is a 500 by 500 metre square. A storm is a run of rainy hours with at least six dry hours on either side, which gives us 1,137 storms over sixteen years.

On the right are the six questions in the order we will take them. Each one is answered by evidence, and each answer raises the next question. We start with the most basic one: where do the reports come from?`);

  // =========================================================== 3 · RQ1 map
  section = "1 · Where";
  pres.addSection({ title: section });
  s = content("Flood Reports Come From Across the City, Not Only the Waterfront", "Q1 · Where are floods reported?");
  await img(s, P("01_fig1a_report_map"), { x: 0.5, y: BODY.y, w: 7.9, h: BODY.h }, "left", "Fig 1a: map of street-flooding reports per km² per year");
  question(s, "If flooding were mostly coastal, the shoreline would light up. Does it?", 8.75, 1.95, 4.0);
  stat(s, "45,874", "street-flooding reports, 2010–2026", 8.75, 3.2, 4.0);
  stat(s, "Inland", "dark cells run through inland Queens, south Brooklyn and Staten Island's east shore", 8.75, 4.5, 4.0, C.accent1);
  caveat(s, "A pale cell means few calls, not a dry street.", 8.75, 6.05, 4.0, 0.6);
  s.addNotes(
`Each square is one 500-metre cell, coloured by street-flooding reports per square kilometre per year. The colour scale is logarithmic, so each step in the colour bar is roughly a tenfold change. The blue rings are the 496 FloodNet sensors and the black triangles are our five rain gauges.

If New York's flooding were mainly a sea problem, the dark cells would hug the shoreline. They don't. They run deep into inland Queens, across southern Brooklyn, and along Staten Island's east shore. That pattern points at rainwater that cannot drain away, rather than the ocean coming in.

One warning before we read too much into the pale areas. A pale cell means few people called. It does not prove the street stayed dry. We will measure exactly how large that gap is in a few slides.

But first, notice that some of these dark cells look the same every year. Is that real?`);

  // =========================================================== 4 · RQ1 hotspots
  s = content("One Twentieth of the Land Collects a Quarter of Storm Reports, Year After Year", "Q1 · Where are floods reported?");
  await img(s, P("03_fig2b_recurring_hotspots"), { x: 0.5, y: BODY.y, w: 6.6, h: BODY.h }, "left", "Fig 2b: years each cell ranked in the annual top 10%");
  question(s, "Are hotspots fixed places, or does the map reshuffle each year?", 7.6, 1.95, 5.1);
  stat(s, "178", "persistent hotspots: top 10% of cells in at least 8 of 16 years", 7.6, 3.15, 2.45);
  stat(s, "5.4%", "of the city's land", 10.25, 3.15, 2.45, C.accent1);
  stat(s, "26.5%", "of all reports filed during storms", 7.6, 4.65, 2.45);
  s.addText("Last year's flooded places are, by a wide margin, the best single guess for next year.",
    { x: 7.6, y: 5.95, w: 5.1, h: 0.75, fontSize: 16, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes(
`Here is a simple test of persistence. For every year from 2010 to 2025 we take the top ten percent of cells by report density, and colour each cell by how many of those sixteen years it made the list. The outlined cells made it in at least eight years. We call them persistent hotspots.

There are 178 of them. Together they cover just 5.4 percent of the city's land, yet they received 26.5 percent of all reports filed during storms. So a hotspot is not bad luck in one bad year. It is a fixed place that keeps coming back.

For anyone running maintenance crews, this is the most practical list in the whole study.

Now the skeptic's question. A hotspot might simply be a neighbourhood that likes to call 311. Before we trust this map, we need a second witness that does not depend on people at all.`);

  // =========================================================== 5 · RQ2 sensors
  section = "2 · Trust";
  pres.addSection({ title: section });
  s = content("Independent Water Sensors Flood More Often Inside 311 Hotspots", "Q2 · Can the 311 record be trusted?");
  await img(s, P("04_fig2e_sensor_validation"), { x: 0.8, y: BODY.y, w: 3.6, h: BODY.h }, "center", "Fig 2e: FloodNet events per sensor-year inside and outside 311 hotspots");
  question(s, "Do sensors that measure water depth, with no human in the loop, see the same hotspots?", 5.2, 1.95, 7.5);
  stat(s, "1.6", "floods per sensor-year inside 311 hotspots (44 sensors)", 5.2, 3.25, 3.4);
  stat(s, "0.9", "floods per sensor-year elsewhere (320 sensors)", 8.9, 3.25, 3.4, C.accent1);
  s.addText("Mann–Whitney p = 0.017. Two independent ways of seeing flooding point to the same places.",
    { x: 5.2, y: 4.65, w: 7.5, h: 0.7, fontSize: 16, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  caveat(s, "Sensors were placed where flooding was already suspected, so this check covers only where they sit.", 5.2, 5.75, 7.5, 0.75);
  s.addNotes(
`FloodNet sensors hang over the street and measure water depth directly, so they do not care who lives nearby or whether anyone is awake. Each dot is one sensor outside tidal areas. The vertical axis is how many flood events it recorded per year of operation, and the black bar is the median.

Sensors sitting inside 311 hotspots recorded about 1.6 floods per year. Sensors elsewhere recorded about 0.9. A Mann–Whitney test puts the chance of a gap this large arising by luck at about 1.7 percent.

So people calling and instruments measuring agree on where flooding concentrates. That is real evidence that the hotspot map is not just a map of complainers.

There is one honest limitation. The city placed sensors where it already suspected flooding, so this check only covers the places sensors sit.

Agreement on where, though, does not mean agreement on when. Let's look at the clock.`);

  // =========================================================== 6 · RQ2 diurnal
  s = content("Rain Falls Around the Clock, but Reports Keep Office Hours", "Q2 · Can the 311 record be trusted?");
  const pl6 = await img(s, P("02_fig1f_diurnal_timing"), { x: 0.6, y: 1.85, w: 12.13, h: 4.3 }, "center", "Fig 1f: share of rainfall and of reports by hour of day");
  const a6 = at(pl6, 0.153, 0.165), b6 = at(pl6, 0.356, 0.717);
  s.addShape(pres.shapes.RECTANGLE, { x: a6.x, y: a6.y, w: b6.x - a6.x, h: b6.y - a6.y, fill: { color: C.accent1, transparency: 88 },
    line: { color: C.accent1, width: 1, dashType: "dash" }, objectName: "night-band" });
  const m6 = at(pl6, 0.153, 0.505);
  s.addText("00–06 h: rain continues, reports nearly stop", { x: m6.x + 0.1, y: m6.y, w: b6.x - a6.x - 0.2, h: 0.5,
    fontSize: 12, bold: true, color: C.accent1, margin: 0, valign: "top", isTextBox: true });
  [["Grey line", "when rain falls: nearly flat over the day"], ["Blue line", "when reports arrive: jumps at 8 am, falls after 5 pm"],
   ["χ² ≈ 26,600", "the two profiles clearly differ"]].forEach(([k, v], i) => {
    s.addText([{ text: k + "  ", options: { bold: true, color: i === 2 ? C.accent2 : C.text1 } }, { text: v, options: { color: C.accent3 } }],
      { x: 0.6 + i * 4.1, y: 6.3, w: 3.95, h: 0.55, fontSize: 14, margin: 0, valign: "top", isTextBox: true });
  });
  s.addNotes(
`Each line adds up to one hundred percent. The grey line shows when rain falls across the day, and it is almost flat: rain is about as likely at three in the morning as at three in the afternoon. The blue line shows when street-flooding reports arrive. It sits near zero after midnight, jumps at eight, and stays high until about five in the afternoon.

If reports simply followed rain, these two lines would lie on top of each other. They don't, and a chi-square test puts that difference far beyond chance.

So here is the key reframing of the whole dataset: 311 measures people noticing water. Noticing happens when people are awake and out on the street.

That raises a sharper question. If a deep flood happens at night, does it get recorded at all? For that we need to match individual floods measured by sensors against calls.`);

  // =========================================================== 7 · RQ2 night
  s = content("A Deep Flood That Starts at Night Is Almost Never Reported", "Q2 · Can the 311 record be trusted?");
  const steps = ["A sensor measures a flood", "Any flood-related 311 call within 250 m, from 1 h before to 3 h after?", "Logistic curve: P(reported) vs peak depth, day vs night"];
  s.addText("HOW WE TEST IT", { x: 0.6, y: 1.95, w: 3.6, h: 0.25, fontSize: 11, bold: true, color: C.accent1, charSpacing: 2, margin: 0, isTextBox: true });
  steps.forEach((t, i) => {
    const y = 2.35 + i * 1.45;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 3.6, h: 1.1, fill: { color: C.background2 }, line: { color: C.background2 },
      rectRadius: 0.08, objectName: "method-step" });
    s.addText(t, { x: 0.8, y, w: 3.2, h: 1.1, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
    if (i < 2) s.addShape(pres.shapes.DOWN_ARROW, { x: 2.25, y: y + 1.13, w: 0.3, h: 0.28, fill: { color: C.accent6 }, line: { color: C.accent6 }, objectName: "arrow" });
  });
  const pl7 = await img(s, P("13_fig9b_night_reporting"), { x: 4.5, y: BODY.y, w: 3.6, h: BODY.h }, "center", "Fig 9b: probability a measured flood is reported, by depth, day vs night");
  const t7 = at(pl7, 0.588, 0.12), u7 = at(pl7, 0.588, 0.853);
  s.addShape(pres.shapes.LINE, { x: t7.x, y: t7.y, w: 0, h: u7.y - t7.y, line: { color: C.text1, width: 1.25, dashType: "dash" }, objectName: "100mm-line" });
  s.addText("100 mm", { x: t7.x - 0.75, y: t7.y + 0.45, w: 0.7, h: 0.3, fontSize: 11, bold: true, color: C.text1, align: "right", margin: 0, isTextBox: true });
  s.addText("Floods ≥ 100 mm deep", { x: 8.6, y: 1.95, w: 4.1, h: 0.3, fontSize: 14, bold: true, color: C.text1, margin: 0, isTextBox: true });
  stat(s, "31%", "reported when they start by day", 8.6, 2.35, 2.0, C.accent5);
  stat(s, "3.6%", "reported when they start at night", 10.7, 2.35, 2.0, C.accent1);
  stat(s, "0.11", "odds ratio for a night start, holding depth, rain, duration, population and social vulnerability fixed", 8.6, 3.9, 4.1);
  s.addText("Social vulnerability itself showed no clear effect.", { x: 8.6, y: 5.55, w: 4.1, h: 0.5, fontSize: 14, color: C.accent3, margin: 0, isTextBox: true });
  s.addNotes(
`Here is how we test it, on the left. For every flood a sensor measured, we ask a yes-or-no question: did anyone file a flood-related 311 call within 250 metres, from an hour before the flood to three hours after it ended? A logistic regression turns those yes-or-no answers into a smooth curve, the probability of being reported as a function of peak depth. We fit one curve for floods that start by day and one for floods that start at night.

In the middle, the orange daytime curve behaves the way we would hope: deeper water, more calls. The blue night-time curve barely leaves the floor.

Take floods at least 100 millimetres deep, to the right of the dashed line. By day 31 percent get reported. At night, 3.6 percent. Holding depth, rain, duration, population and social vulnerability fixed, a night-time start cuts the odds of a report to about a tenth. Social vulnerability itself showed no clear effect.

So 311 misses floods for a predictable reason: nobody was there to see them. We carry that caveat into every later slide. Now, what kind of rain produces these floods?`);

  // =========================================================== 8 · RQ3 threshold
  section = "3 · Rain";
  pres.addSection({ title: section });
  s = content("Above About 8 mm per Hour, Extra Intensity Adds Few Reports", "Q3 · What kind of rain floods streets?");
  await img(s, P("05_fig3a_rain_threshold"), { x: 0.5, y: BODY.y, w: 8.3, h: BODY.h }, "left", "Fig 3a: storm reports vs peak one-hour rain with segmented fit");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 9.1, y: 1.95, w: 3.63, h: 1.75, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.08, objectName: "model-box" });
  s.addText([{ text: "The model  ", options: { bold: true, color: C.accent1 } },
    { text: "Two straight lines joined at a break point. Try every break from 4 to 30 mm/h, keep the best fit, refit on 300 resamples.", options: { color: C.text1 } }],
    { x: 9.25, y: 1.95, w: 3.33, h: 1.75, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  stat(s, "8 mm/h", "break point (95% interval 5.1–9.4), across 1,137 storms", 9.1, 3.95, 3.63);
  stat(s, "×1.27 → ×1.04", "reports per extra mm/h, below vs above the break", 9.1, 5.35, 3.63, C.accent1);
  s.addNotes(
`First, what the model does. We want to know how city-wide reports grow as storms get more intense, and the simplest model that allows a bend is two straight lines joined at a break point. We try every break from 4 to 30 millimetres per hour, keep the one that fits best, and then refit on 300 resampled sets of storms to see how stable that break is.

Now the figure. Each dot is one storm. The x-axis is its peak one-hour rain, the y-axis is how many street-flooding reports it produced on a log scale, and darker dots had more total rain.

The fitted line bends at about 8 millimetres per hour, with an interval from 5.1 to 9.4. Below the bend, each extra millimetre per hour multiplies reports by about 1.27. Above it, only by about 1.04. Past that point, intensity alone stops explaining much.

But look at the darkest dots near the top. They are the storms with the most total rain. That is the clue for the next slide.`);

  // =========================================================== 9 · RQ3 intensity x duration
  s = content("The Worst Storms Are Intense and Long, Not One or the Other", "Q3 · What kind of rain floods streets?");
  const pl9 = await img(s, P("06_fig3c_intensity_duration"), { x: 0.5, y: BODY.y, w: 9.2, h: BODY.h }, "left", "Fig 3c: median reports per storm by peak intensity and duration");
  const c9 = at(pl9, 0.716, 0.122), d9 = at(pl9, 0.87, 0.795);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: c9.x, y: c9.y, w: d9.x - c9.x, h: d9.y - c9.y, fill: { color: "FFFFFF", transparency: 100 },
    line: { color: C.text1, width: 2.5 }, rectRadius: 0.06, objectName: "highlight-column" });
  s.addText("Within the most intense column (≥ 15 mm/h)", { x: 10.0, y: 1.95, w: 2.73, h: 0.7, fontSize: 14, bold: true, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  stat(s, "14", "median reports, storms under 4 h", 10.0, 2.7, 2.73, C.accent1);
  stat(s, "94", "12–18 h", 10.0, 3.95, 2.73);
  stat(s, "178", "24–72 h", 10.0, 5.2, 2.73);
  caveat(s, "Top-right cells hold 4–12 storms each.", 0.6, 6.25, 5.2, 0.55);
  s.addNotes(
`Storms are sorted into a grid. Columns are peak one-hour intensity and rows are how long the storm lasted. Each cell shows the median number of reports for storms of that kind, with the number of storms underneath.

Read it like a map: right means more intense, up means longer. Moving right always raises the count. Moving up raises it a lot once storms are intense.

Look at the outlined column, the most intense storms, at least 15 millimetres per hour. A burst under four hours produced a median of 14 reports. Twelve to eighteen hours produced 94. Twenty-four to seventy-two hours produced 178.

So the question "short burst or long soak?" has a clear answer: it is the combination that overwhelms the streets. One caution: those top-right cells contain only four to twelve storms each, so read them as rough sizes, not precise estimates.

That tells us which storms are worst. It does not yet tell us where any given storm will flood.`);

  // =========================================================== 10 · RQ3 footprints
  s = content("Each Big Storm Floods Its Own Set of Places", "Q3 · What kind of rain floods streets?");
  await img(s, P("07_fig4e_footprint_similarity"), { x: 0.5, y: BODY.y, w: 6.7, h: BODY.h }, "left", "Fig 4e: rank correlation of cell report counts between the 14 largest storms");
  question(s, "If two big storms hit the city, do they flood the same cells?", 7.7, 1.95, 5.0);
  stat(s, "ρ = 0.08", "median rank correlation between the 14 largest storms (1 = same map, 0 = unrelated)", 7.7, 3.15, 5.0);
  s.addText([{ text: "Why: ", options: { bold: true } }, { text: "downpours hit some neighbourhoods and spare others, and five rain gauges cannot see where." }],
    { x: 7.7, y: 4.75, w: 5.0, h: 0.8, fontSize: 16, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addText("Rain tells us when. To know where, we need the ground.", { x: 7.7, y: 5.8, w: 5.0, h: 0.7, fontSize: 18, bold: true,
    color: C.accent1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes(
`We take the fourteen storms with the most reports and compare every pair. For each pair we ask whether the cells that reported a lot in one storm also reported a lot in the other. That is a rank correlation: one means identical maps, zero means unrelated maps. Each square in the grid is one pair.

Ignore the dark diagonal; that is each storm compared with itself. Everything else is pale. The median correlation between two big storms is 0.08, close to unrelated.

This sits alongside the hotspot slide. A small set of places floods almost every time, but most of each storm's footprint is new. The likely reason is that downpours hit some neighbourhoods hard and spare others, and five rain gauges cannot resolve that.

So rain tells us when flooding happens. To know where, we have to look at the ground itself. That is question four.`);

  // =========================================================== 11 · RQ4 depressions
  section = "4 · Ground";
  pres.addSection({ title: section });
  s = content("Cells With Many Terrain Dips Report 1.4× to 1.7× More Often", "Q4 · What on the ground makes it worse?");
  await img(s, P("08_fig5c_depressions"), { x: 0.6, y: BODY.y, w: 4.4, h: BODY.h }, "center", "Fig 5c: report probability by rain class for cells with few vs many depressions");
  question(s, "Water runs downhill and pools in dips. Does that show up in the record?", 5.6, 1.95, 7.1);
  s.addText("Depression: a dip in a 10 m elevation map that water flows into and cannot leave. Cells split into thirds by how much area sits in dips; 2,421 built-up street cells only.",
    { x: 5.6, y: 3.0, w: 7.1, h: 0.95, fontSize: 14, color: C.accent3, margin: 0, valign: "top", isTextBox: true });
  stat(s, "1.4×", "more likely to report in light rain (many vs few dips)", 5.6, 4.1, 3.4, C.accent1);
  stat(s, "1.74×", "in the heaviest storms (≥ 20 mm/h)", 9.3, 4.1, 3.4);
  caveat(s, "The gap looks wider in heavy rain; the interaction test is not conclusive (p = 0.34).", 5.6, 5.85, 7.1, 0.75);
  s.addNotes(
`From a 10-metre elevation map we find every depression, a dip that water flows into and cannot flow out of. For each cell we measure how much of its area sits in such dips and split cells into thirds. We only use built-up street cells, so parks and marshes do not distort the picture.

The top plot is the probability that a cell gets at least one report during a storm, for each rain class. The bottom plot divides the many-dips line by the few-dips line.

Cells with many dips are about 1.4 times as likely to report in light rain, and 1.74 times in the heaviest storms. The intuition is exactly what you would guess: water goes downhill and sits in the dips.

The widening gap is suggestive, but I want to be careful: a formal test of whether it truly grows with rain is not conclusive, p of 0.34.

Terrain decides where water wants to go. The drains decide whether it can leave.`);

  // =========================================================== 12 · RQ4 drains
  s = content("Drain Coverage Is Uneven, and Dense Drains Often Mark Past Flooding", "Q4 · What on the ground makes it worse?");
  await img(s, P("09_fig7a_basin_density"), { x: 0.4, y: BODY.y, w: 4.25, h: BODY.h }, "center", "Fig 7a: catch basins per road hectare");
  await img(s, P("10_fig7b_basin_distance"), { x: 4.75, y: BODY.y, w: 4.25, h: BODY.h }, "center", "Fig 7b: mean distance to nearest catch basin");
  stat(s, "16", "basins per road hectare in the median street cell (Queens 19.8, Bronx 12.1)", 9.35, 1.95, 3.4, C.accent1);
  stat(s, "51 m", "median walk to the nearest drain (Staten Island 64 m)", 9.35, 3.35, 3.4);
  stat(s, "ρ = −0.63", "dense drains are usually close drains", 9.35, 4.75, 3.4, C.text1);
  caveat(s, "The city adds basins where people complain, so density is partly a response to flooding.", 9.35, 5.85, 3.4, 0.95);
  s.addNotes(
`Two views of the same drainage network. A catch basin is the grated drain at the curb, and the city has about 154,000 of them.

On the left we count basins per hectare of road, so a cell with few streets is not penalised for having few drains. The median street cell has 16; Queens is densest, the Bronx sparsest.

On the right we ask a more physical question: from a typical point in the cell, how far does water travel to the nearest drain? We drop a point every 50 metres, measure to the closest basin, and average. The median is about 51 metres; Staten Island is the highest borough at 64.

The two maps mostly agree: dense drains are usually close drains, with a rank correlation of minus 0.63.

And one thing to hold on to: dense drains often mark places that used to flood, because the city adds basins where people complain. So more drains is partly a response to flooding, not proof of protection. That matters for the next slide, where we look for hotspots that are short of drains.`);

  // =========================================================== 13 · RQ4 gaps
  s = content("59 Hotspots Have Below-Median Drain Coverage: A List for Site Visits", "Q4 · What on the ground makes it worse?");
  await img(s, P("11_fig7c_coverage_gaps"), { x: 0.5, y: BODY.y, w: 5.6, h: BODY.h }, "center", "Fig 7c: hotspot cells with below-median catch-basin coverage");
  question(s, "Where does water keep showing up while drains stay sparse?", 6.6, 1.95, 6.1);
  stat(s, "59 of 215", "hotspot cells with fewer basins per road hectare than the median street cell", 6.6, 3.1, 3.4);
  stat(s, "~140,000", "residents in those 59 cells", 10.2, 3.1, 2.5, C.accent1);
  s.addText([{ text: "Staten Island 23", options: { bold: true } }, { text: "   ·   " }, { text: "Brooklyn 14", options: { bold: true } },
    { text: "   ·   " }, { text: "Queens 13", options: { bold: true } }],
    { x: 6.6, y: 4.6, w: 6.1, h: 0.45, fontSize: 18, color: C.text1, margin: 0, isTextBox: true });
  caveat(s, "A screening list, not a diagnosis: we have no pipe sizes, blockage or capacity data.", 6.6, 5.6, 6.1, 0.75);
  s.addNotes(
`Now we combine the earlier pieces. Take every hotspot, meaning a persistent hotspot or a statistically significant cluster of high report rates. That gives 215 cells. Then ask which of them have fewer catch basins per road hectare than the median street cell.

The dark red cells are the 59 that pass both tests. The light orange ones are hotspots that already have at least average coverage. The 59 cluster in Staten Island, Brooklyn and Queens, and roughly 140,000 people live in them.

I want to be precise about what this map claims. It is a screening list, not a diagnosis. We do not know pipe sizes, blockages, or what lies underground. What it does say is narrow and useful: these are places where water keeps showing up and drain count is below what the rest of the city gets. That is where an engineer should look first.

So far we have seen where water collects. The sensors also let us watch what one flood looks like minute by minute.`);

  // =========================================================== 14 · RQ4 flood shape
  s = content("Street Water Rises in About 13 Minutes and Takes About 27 to Drain", "Q4 · What on the ground makes it worse?");
  await img(s, P("12_fig8a_flood_shape"), { x: 0.6, y: BODY.y, w: 4.2, h: BODY.h }, "center", "Fig 8a: normalized flood hydrographs from FloodNet sensors");
  question(s, "What does a single street flood look like, minute by minute?", 5.4, 1.95, 7.3);
  stat(s, "13 min", "typical rise to peak", 5.4, 3.1, 2.3, C.accent1);
  stat(s, "27 min", "typical drain-down", 7.85, 3.1, 2.3);
  stat(s, "66 mm", "typical peak depth", 10.3, 3.1, 2.4, C.text1);
  s.addText("Every event is stretched to the same width and height. Shallow, moderate and deep floods share one lopsided shape: a steep rise, a peak about a third of the way through, then a slow fall.",
    { x: 5.4, y: 4.55, w: 7.3, h: 1.0, fontSize: 15, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addText("946 rainy events at non-tidal FloodNet sensors.", { x: 5.4, y: 5.75, w: 7.3, h: 0.4, fontSize: 14, color: C.accent3, margin: 0, isTextBox: true });
  s.addNotes(
`FloodNet sensors record the water level through each flood. To compare floods of very different sizes, we stretch every event so it starts at zero and ends at one in time, and peaks at one in depth. Then we take the median curve for shallow, moderate and deep floods, using 946 rainy events at non-tidal sensors.

All three curves have the same lopsided shape. Water climbs steeply, peaks about a third of the way through, and then drains slowly. In real time, a typical event rises in about 13 minutes, takes about 27 to drain, and peaks around 66 millimetres, enough to soak shoes and slow traffic.

That asymmetry is consistent with drains that are temporarily overloaded: rain arrives faster than the pipes can take it, and the backlog then empties at the pipes' own pace.

We now have the ingredients: rain says when, terrain and drains say where. The natural next question is whether a model that combines them can point at the right streets before the reports come in.`);

  // =========================================================== 15 · RQ5 model setup
  section = "5 · Model";
  pres.addSection({ title: section });
  s = content("The Model Asks One Question: Will This Cell Report During This Storm?", "Q5 · Can a model point at the right streets?");
  const box = (x, y, w, h, head, body, fill, headColor, bodyColor) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.1, objectName: "diagram-box" });
    s.addText(head, { x: x + 0.25, y: y + 0.2, w: w - 0.5, h: 0.45, fontFace: "Cambria", fontSize: 19, bold: true, color: headColor, margin: 0, isTextBox: true });
    s.addText(body, { x: x + 0.25, y: y + 0.7, w: w - 0.5, h: h - 0.85, fontSize: 14, color: bodyColor, margin: 0, valign: "top", isTextBox: true });
  };
  box(0.6, 1.95, 4.3, 1.9, "Rain only", "Storm total and peak, antecedent rain, nearest-gauge total, tide, season", C.background2, C.accent1, C.text1);
  box(0.6, 4.05, 4.3, 1.9, "Rain + physical", "Everything above, plus each cell's terrain, buildings, drains and greenness. Population left out on purpose.", C.background2, C.accent2, C.text1);
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 5.1, y: 3.65, w: 0.7, h: 0.5, fill: { color: C.accent6 }, line: { color: C.accent6 }, objectName: "arrow" });
  box(6.0, 2.6, 3.0, 2.6, "Boosted trees", "Gradient-boosted trees (LightGBM): hundreds of small decision trees, each correcting the errors of the ones before", C.text1, C.background1, C.accent6);
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 9.2, y: 3.65, w: 0.7, h: 0.5, fill: { color: C.accent6 }, line: { color: C.accent6 }, objectName: "arrow" });
  box(10.1, 2.6, 2.63, 2.6, "Output", "P(≥ 1 street-flooding report in this cell during this storm)", C.background2, C.text1, C.text1);
  s.addText([{ text: "Train ", options: { bold: true, color: C.text1 } }, { text: "storms 2010 – Jun 2022     ", options: { color: C.accent3 } },
    { text: "Test ", options: { bold: true, color: C.text1 } }, { text: "storms the model never saw     ", options: { color: C.accent3 } },
    { text: "Explain ", options: { bold: true, color: C.text1 } }, { text: "SHAP splits one cell's score into per-feature pushes", options: { color: C.accent3 } }],
    { x: 0.6, y: 6.25, w: 12.13, h: 0.5, fontSize: 14, margin: 0, isTextBox: true });
  s.addNotes(
`Before any result, here is exactly what the model does. It answers one question: in this storm, will this cell get at least one street-flooding report?

We build two versions. The rain-only version knows the storm: its total and peak, the rain in the days before, the total at the nearest gauge, the tide, and the season. The rain-plus-physical version also knows each cell's terrain, buildings, drains and greenness. We deliberately leave population out, so the model cannot simply learn that people call where people live.

Both feed a gradient-boosted tree model. That is hundreds of small decision trees, each one correcting the mistakes of the trees before it. The output is a probability for every cell in every storm.

We train on storms from 2010 to mid-2022 and test only on storms the model never saw. To explain a single cell's score we use SHAP, which splits the score into a sum of pushes from each feature.

So, does knowing the ground actually help?`);

  // =========================================================== 16 · RQ5 aggregate
  s = content("Across 211 Unseen Storms, Terrain and Drains Lift Ranking From 0.53 to 0.66 AUC", "Q5 · Can a model point at the right streets?");
  s.addChart(pres.charts.BAR, [{ name: "Within-storm AUC", labels: ["Rain only", "Rain + physical"], values: [0.53, 0.66] }], {
    x: 0.6, y: 1.95, w: 7.2, h: 4.75, barDir: "col", barGapWidthPct: 70,
    chartColors: [HEX.accent1, HEX.accent2], invertedColors: [HEX.accent1, HEX.accent2],
    valAxisMinVal: 0.5, valAxisMaxVal: 0.7, valAxisMajorUnit: 0.05, valAxisLabelFormatCode: "0.00",
    valAxisTitle: "Within-storm AUC (axis starts at 0.5 = coin flip)", showValAxisTitle: true,
    valAxisTitleFontSize: 12, valAxisTitleColor: HEX.accent3, valAxisTitleFontFace: "+mn-lt",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 20, dataLabelFontBold: true, dataLabelColor: HEX.dk1,
    dataLabelFontFace: "+mn-lt", dataLabelFormatCode: "0.00",
    catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 16, catAxisLabelFontFace: "+mn-lt",
    valAxisLabelColor: HEX.accent3, valAxisLabelFontSize: 12, valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "DDE3E8", size: 0.75 }, catGridLine: { style: "none" }, showLegend: false,
    objectName: "auc-chart", altText: "Within-storm AUC: rain only 0.53, rain plus physical 0.66",
  });
  question(s, "Inside one storm, can the model rank which cells will report?", 8.3, 1.95, 4.4);
  s.addText("Within-storm AUC: pick a reporting and a non-reporting cell from the same storm; how often is the reporting cell scored higher? 0.5 is a coin flip.",
    { x: 8.3, y: 3.05, w: 4.4, h: 1.4, fontSize: 14, color: C.accent3, margin: 0, valign: "top", isTextBox: true });
  s.addText([{ text: "Why rain-only sits near 0.5: ", options: { bold: true } },
    { text: "with five gauges, every cell near the same gauge gets the same rain, so it can barely tell cells apart." }],
    { x: 8.3, y: 4.6, w: 4.4, h: 1.2, fontSize: 15, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addText("Averaged over the 211 test storms with at least 5 reporting cells.", { x: 8.3, y: 6.05, w: 4.4, h: 0.6, fontSize: 13,
    color: C.accent3, margin: 0, valign: "top", isTextBox: true });
  s.addNotes(
`This is the result I would ask you to remember from the modelling section, because it is averaged over many storms rather than picked from one.

The measure is within-storm AUC. Take one storm, pick a cell that reported and a cell that didn't, and ask how often the model scores the reporting cell higher. Then average over every test storm with at least five reporting cells; there are 211 of them. A score of 0.5 is a coin flip, which is why the axis starts there.

The rain-only model scores 0.53, barely above chance. That is not a bug. With only five rain gauges, every cell near the same gauge receives the same rain values, so the model has almost nothing to tell neighbouring cells apart.

Adding terrain, buildings, drains and greenness lifts the score to 0.66. That is a real, if moderate, improvement in ranking where flooding shows up inside a storm.

Numbers like 0.53 and 0.66 are abstract, so let me show you what that difference looks like on an actual map.`);

  // =========================================================== 17 · RQ5 storm case
  s = content("One Storm, Same Budget: Where Each Model Would Look First", "Q5 · Can a model point at the right streets?");
  s.addText("Basemap: elevation contours and tree canopy (USGS 3DEP, NYC Land Cover 2017)", { x: 0.6, y: 6.68, w: 6.8, h: 0.3, fontSize: 11, color: C.accent3, margin: 0, isTextBox: true });
  await img(s, FIG10_MAP, { x: 0.5, y: 1.75, w: 6.9, h: 4.9 }, "left", "Fig 10: priority cells chosen by each model for the 28–29 Sep 2023 storm");
  s.addText("28–29 Sep 2023 · 164 mm · each model flags its top 10% (243 cells)", { x: 7.6, y: 1.95, w: 5.13, h: 0.6, fontSize: 14,
    color: C.accent3, margin: 0, valign: "top", isTextBox: true });
  stat(s, "56", "reports captured, rain only", 7.6, 2.65, 2.4, C.accent1);
  stat(s, "174", "reports captured, rain + physical", 10.2, 2.65, 2.5);
  const leg = [["Added by physical features", "fill", HEX.accent2], ["Dropped by physical features", "open", HEX.accent1],
    ["Selected by both", "fill", "344A60"], ["Cell with ≥ 1 report", "dot", HEX.dk1]];
  leg.forEach(([t, kind, col], i) => {
    const y = 4.15 + i * 0.36;
    if (kind === "dot") s.addShape(pres.shapes.OVAL, { x: 7.67, y: y + 0.09, w: 0.12, h: 0.12, fill: { color: col }, line: { color: col }, objectName: "legend-key" });
    else s.addShape(pres.shapes.RECTANGLE, { x: 7.6, y: y + 0.03, w: 0.25, h: 0.25, fill: kind === "fill" ? { color: col } : { color: "FFFFFF" },
      line: { color: col, width: kind === "open" ? 1.75 : 0.5 }, objectName: "legend-key" });
    s.addText(t, { x: 8.0, y, w: 4.7, h: 0.32, fontSize: 14, color: C.text1, margin: 0, valign: "middle", isTextBox: true });
  });
  caveat(s, "638 cells tied at the rain-only cutoff: other tie-breaks give 0–144 reports. This storm illustrates how the models choose; the evidence is the 211-storm result.", 7.6, 5.7, 5.13, 1.1);
  s.addNotes(
`We take the wettest storm in the test period, 28 and 29 September 2023, with 164 millimetres of rain. Each model gets the same budget: flag the top ten percent of street cells, 243 cells each.

Solid orange squares are cells only the physical model flagged. Open blue squares are cells only the rain-only model flagged. Dark squares were picked by both. The black dots are where reports actually came in.

The rain-only picks pile up in southeast Queens and southern Brooklyn, because cells near the same gauge share one score. The physical model spreads out to low, flat ground, including Staten Island's east shore. Cell A, New Dorp–Midland Beach, is one it added: its elevation and local relief raised its score, and it did get a report.

In this storm the rain-only list captured 56 reports and the physical list 174. But here is the honesty check: 638 cells were tied at the rain-only cutoff, and different tie-breaks would give anywhere from 0 to 144. So this storm shows how the models choose. The evidence that one is better is the 211-storm average on the previous slide.

Last question: who lives where the hazard is highest?`);

  // =========================================================== 18 · RQ6 equity
  section = "6 · People";
  pres.addSection({ title: section });
  s = content("Flood Hazard Peaks in Middle-Vulnerability Neighborhoods, Not the Most Vulnerable", "Q6 · Who lives with the hazard?");
  s.addText("THREE HAZARD MEASURES", { x: 0.6, y: 1.95, w: 3.9, h: 0.25, fontSize: 11, bold: true, color: C.accent1, charSpacing: 2, margin: 0, isTextBox: true });
  // line colours match the figure's series (orange record, black model, blue DEP map)
  [["The record", "storm-time report rate, smoothed", "EB6834"], ["The model", "predicted risk for a 30 mm/h, 60 mm storm", "0B0B0B"],
   ["City simulation", "DEP's extreme-storm flood map", "2A78D6"]].forEach(([k, v, col], i) => {
    const y = 2.35 + i * 1.1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 3.9, h: 0.9, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.08, objectName: "measure-card" });
    s.addShape(pres.shapes.LINE, { x: 0.8, y: y + 0.45, w: 0.4, h: 0, line: { color: col, width: 3 }, objectName: "series-key" });
    s.addText([{ text: k, options: { bold: true, breakLine: true } }, { text: v, options: { color: C.accent3 } }],
      { x: 1.35, y, w: 3.05, h: 0.9, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("Each converted to a city percentile (50 = average).", { x: 0.6, y: 5.7, w: 3.9, h: 0.6, fontSize: 13, color: C.accent3, margin: 0, valign: "top", isTextBox: true });
  await img(s, P("15_fig11b_hazard_vs_svi"), { x: 4.7, y: 1.75, w: 3.4, h: 5.15 }, "center", "Fig 11b: mean hazard percentile by social vulnerability decile");
  stat(s, "57–59", "hazard percentile at the peak, vulnerability decile 6", 8.5, 1.95, 4.2);
  stat(s, "34–38", "in the most vulnerable decile (41–44 in the least)", 8.5, 3.25, 4.2, C.accent1);
  stat(s, "~1.0 M", "residents in cells in the top third for both hazard and vulnerability", 8.5, 4.55, 4.2, C.text1);
  caveat(s, "Two measures are built from 311 reports, so the three agree partly by construction.", 8.5, 5.95, 4.2, 0.8);
  s.addNotes(
`No single hazard map deserves full trust, so we use three built in different ways. The record is how often a cell reported during heavy storms, smoothed so thin data does not jump around. The model is our boosted-tree model asked about a hypothetical 30-millimetre-per-hour, 60-millimetre storm. The city simulation is DEP's hydraulic flood map for an extreme storm. Each is turned into a city percentile.

The x-axis sorts cells by the CDC Social Vulnerability Index, from least to most vulnerable. All three lines draw the same arch. Hazard rises from about the 41st to 44th percentile in the least vulnerable decile, peaks around the 57th to 59th in decile 6, and falls to the 34th to 38th in the most vulnerable decile. Geographically, the most vulnerable tracts are largely on the dense, higher ground of the Bronx and upper Manhattan, while the flat outer-borough neighbourhoods sit mid-scale on vulnerability and at the top on hazard.

Two cautions. First, the record and the model are both built from 311 reports, so their agreement is partly by construction; the DEP simulation is the truly independent check. Second, a correction to our own write-up: the model hazard here came from the full model, which includes population and vulnerability features, not the physical-only model. Even so, about one million residents live in cells in the top third for both hazard and vulnerability, and that is where help is most needed.`);

  // =========================================================== 19 · conclusion
  section = "Close";
  pres.addSection({ title: section });
  s = pres.addSlide({ masterName: "DARK_CONTENT", sectionTitle: section });
  s.addText("What the Evidence Supports", { placeholder: "title" });
  const finds = [
    ["Where", "178 persistent hotspots: 5.4% of land, 26.5% of storm reports. Sensors agree."],
    ["Trust", "311 records people noticing water: a deep flood at night is reported 3.6% of the time."],
    ["Rain", "Intensity saturates near 8 mm/h; storms that are intense and long are worst."],
    ["Ground", "Terrain dips raise reporting 1.4–1.7×; 59 hotspots have below-median drain coverage."],
    ["Model", "Terrain and drains lift within-storm ranking from 0.53 to 0.66 across 211 unseen storms."],
  ];
  finds.forEach(([k, v], i) => {
    const y = 1.7 + i * 0.86;
    s.addText(k, { x: 0.6, y, w: 1.5, h: 0.7, fontFace: "Cambria", fontSize: 20, bold: true, color: C.accent5, margin: 0, valign: "middle", isTextBox: true });
    s.addText(v, { x: 2.15, y, w: 6.6, h: 0.7, fontSize: 16, color: C.background1, margin: 0, valign: "middle", isTextBox: true });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 9.2, y: 1.7, w: 3.53, h: 4.15, fill: { color: "1B3346" }, line: { color: "1B3346" }, rectRadius: 0.1, objectName: "limits-card" });
  s.addText("What we cannot claim", { x: 9.45, y: 1.85, w: 3.05, h: 0.45, fontFace: "Cambria", fontSize: 18, bold: true, color: C.background1, margin: 0, isTextBox: true });
  s.addText([
    { text: "Causes: every result is an observed association", options: { bullet: true, breakLine: true } },
    { text: "Drain capacity: density partly follows past complaints", options: { bullet: true, breakLine: true } },
    { text: "Unseen floods: night and quiet streets are under-recorded", options: { bullet: true } }],
    { x: 9.45, y: 2.4, w: 3.05, h: 3.3, fontSize: 15, color: C.accent6, margin: 0, valign: "top", paraSpaceAfter: 10, isTextBox: true });
  s.addText("Next look: inspect the 59 coverage-gap cells, and treat 311 maps as a floor, not a census, of flooding.",
    { x: 0.6, y: 6.2, w: 12.13, h: 0.55, fontSize: 16, italic: true, color: C.accent6, margin: 0, isTextBox: true });
  s.addNotes(
`Let me pull the thread together.

Where: flooding concentrates in a small, stable set of places. 178 cells, about five percent of the land, collect a quarter of storm reports, and independent sensors agree.

Trust: 311 is a record of people noticing water. Deep floods at night almost never make it in, so every 311 map is a floor, not a census.

Rain: intensity matters up to about 8 millimetres per hour, and after that duration and total rain decide how bad it gets. Each big storm floods its own places, so rain alone cannot tell us where.

Ground: terrain dips raise reporting by 1.4 to 1.7 times, and 59 hotspots have below-median drain coverage, which makes them a concrete list for site visits.

Model: adding terrain and drains lifts within-storm ranking from 0.53 to 0.66 across 211 storms the model never saw.

On the right is what we cannot claim. None of this is causal, drain density is partly a response to complaints, and the floods nobody saw are missing from the record. Thank you; I am happy to take questions.`);

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
