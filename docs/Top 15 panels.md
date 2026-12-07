# NYC street flooding: 15 panels worth reading

The 15 panels below tell the story in order. Where does flooding get reported? Is it real? What rain triggers it? What on the ground makes some places worse? Can a model point at the right streets? Who lives there?

Three words come up again and again:

- **Report.** A 311 call for street flooding. It records that someone noticed and called, not a measured flood.
- **Cell.** A 500 m × 500 m square of the city. We count reports per cell.
- **Storm.** A run of rainy hours separated from the next run by at least 6 dry hours. There are 1,137 storms from 2010 to 2026.

Cropped panel images are in [panels/](panels/) (regenerate with `uv run python -m urban_flooding.figs.crop_panels`). Panels 3a, 9b, 10 and 11b involve a model. For those, the model is explained first and the picture second.

| # | Panel | One-line takeaway |
|---|---|---|
| 1 | [Fig 1a](panels/01_fig1a_report_map.png) | Reports are spread across the city, not just along the coast |
| 2 | [Fig 1f](panels/02_fig1f_diurnal_timing.png) | Rain falls around the clock, but reports keep office hours |
| 3 | [Fig 2b](panels/03_fig2b_recurring_hotspots.png) | 5% of the land collects a quarter of the reports, year after year |
| 4 | [Fig 2e](panels/04_fig2e_sensor_validation.png) | Water sensors confirm the hotspots are real |
| 5 | [Fig 3a](panels/05_fig3a_rain_threshold.png) | Above about 8 mm/h, more intensity buys few extra reports |
| 6 | [Fig 3c](panels/06_fig3c_intensity_duration.png) | The worst storms are intense *and* long |
| 7 | [Fig 4e](panels/07_fig4e_footprint_similarity.png) | Every big storm floods its own set of places |
| 8 | [Fig 5c](panels/08_fig5c_depressions.png) | Ground with many dips floods more, and more so in heavier rain |
| 9 | [Fig 7a](panels/09_fig7a_basin_density.png) | Where the catch basins are |
| 10 | [Fig 7b](panels/10_fig7b_basin_distance.png) | How far a raindrop walks to the nearest basin |
| 11 | [Fig 7c](panels/11_fig7c_coverage_gaps.png) | 59 hotspots with thin drain coverage, worth a site visit |
| 12 | [Fig 8a](panels/12_fig8a_flood_shape.png) | Street water rises in minutes and drains about twice as slowly |
| 13 | [Fig 9b](panels/13_fig9b_night_reporting.png) | A deep flood at night is almost never reported |
| 14 | [Fig 10](panels/14_fig10_model_priority_map.png) | Adding the shape of the ground changes where a model looks |
| 15 | [Fig 11b](panels/15_fig11b_hazard_vs_svi.png) | Hazard peaks in middle-vulnerability neighbourhoods, not the poorest |

---

## 1 · Fig 1a — Where reports come from

![01_fig1a_report_map](panels/01_fig1a_report_map.png)

**Takeaway: reports are spread across the city, not just along the coast.**

Each square is one 500 m cell. Darker orange means more street-flooding reports per km² per year, averaged over 2010–2026 (45,874 reports in total). The colour scale is logarithmic, so each step is roughly a tenfold change. Blue rings are the 496 FloodNet water-depth sensors. Black triangles are the five rain gauges (Central Park and four airports).

You might expect only the waterfront to light up, but it doesn't. Dark cells run through inland Queens, southern Brooklyn and the east shore of Staten Island. That points to rain that can't drain away as the problem, not the sea.

Keep in mind: a pale cell means few people *called*. It does not prove the cell stayed dry. Fig 9 shows how big that gap is.

## 2 · Fig 1f — Reports keep office hours

![02_fig1f_diurnal_timing](panels/02_fig1f_diurnal_timing.png)

**Takeaway: rain falls around the clock, but reports keep office hours.**

There are two curves, and each adds up to 100%. The grey one shows when rain falls over a day. The blue one shows when street-flooding reports arrive.

The grey curve is almost flat, so rain is just as likely at 3 a.m. as at 3 p.m. The blue curve is near zero after midnight, jumps at 8 a.m. and stays high until about 5 p.m. If reports simply followed rain, the two curves would overlap. They clearly don't (χ² ≈ 26,600).

This panel shows that 311 measures **people noticing water**, which mostly happens when people are awake and out. Everything that follows has to be read with that in mind.

## 3 · Fig 2b — Hotspots that come back every year

![03_fig2b_recurring_hotspots](panels/03_fig2b_recurring_hotspots.png)

**Takeaway: 5% of the land collects a quarter of the reports, year after year.**

For each year from 2010 to 2025, we take the 10% of cells with the highest report density. Colour shows how many of those 16 years a cell made that list. Outlined cells made it in 8 years or more; we call these **persistent hotspots**.

There are 178 of them. Together they cover 5.4% of the city's land but received 26.5% of all reports filed during storms. A cell that is a hotspot one year is very likely to be one again. These are fixed places, not bad luck.

This is the single most useful list for maintenance crews. The places that flooded last year are, by a wide margin, the best guess for next year.

## 4 · Fig 2e — Sensors confirm the hotspots

![04_fig2e_sensor_validation](panels/04_fig2e_sensor_validation.png)

**Takeaway: water sensors confirm the hotspots are real.**

The worry with Fig 2b is that a hotspot might just be a neighbourhood that likes to call 311. So we check against a source that doesn't depend on people: FloodNet sensors, which measure water depth directly. Each dot is one sensor outside tidal areas. The vertical axis is how many flood events it recorded per year of operation, and the black bar is the median.

Sensors inside 311 hotspots (44 of them) recorded about **1.6 floods per year**. Sensors elsewhere (320) recorded about **0.9**. The difference is unlikely to be chance (Mann–Whitney p = 0.017).

So two independent ways of seeing flooding, people calling and sensors measuring, point to the same places. One caveat: sensors were deliberately placed where flooding was already suspected, so this check only covers the places they sit.

## 5 · Fig 3a — The rain threshold

![05_fig3a_rain_threshold](panels/05_fig3a_rain_threshold.png)

**Takeaway: above about 8 mm/h, more intensity buys few extra reports.**

**The model.** We want to know how city-wide reports grow as rain gets more intense. The simplest model that allows a bend is two straight lines joined at a break point: "reports grow at one rate up to *x* mm/h, then at another rate". We try every break point from 4 to 30 mm/h and keep the one that fits best. Then we refit 300 times on resampled storms to see how stable the break is.

**The figure.** Each dot is one storm (1,137 in total). The x-axis is the storm's peak one-hour rain. The y-axis is how many street-flooding reports it produced, on a log scale. Darker dots had more total rain.

The orange line bends at **8 mm/h** (95% interval 5.1–9.4). Below the bend, each extra mm/h multiplies reports by about 1.27. Above it, the factor drops to about 1.04. Past roughly 8 mm/h, intensity alone stops explaining much. The dark dots at the top are storms with a lot of *total* rain, which is the clue for the next panel.

## 6 · Fig 3c — Intense *and* long

![06_fig3c_intensity_duration](panels/06_fig3c_intensity_duration.png)

**Takeaway: the worst storms are intense *and* long.**

Storms are sorted into a grid. Columns are peak one-hour intensity and rows are how long the storm lasted. Each cell shows the median number of reports for storms of that kind, with *n* storms underneath.

Read it like a map: up means longer, right means more intense. Moving right always raises the count. Moving up raises it a lot once storms are intense. In the most intense column (≥15 mm/h), a storm lasting under 4 hours produced a median of 14 reports. One lasting 12–18 hours produced 94, and one lasting 24–72 hours produced 178.

So the question "short burst or long soak?" has an answer: **both together** is what overwhelms the streets. The top-right cells hold only 4–12 storms each, so treat those numbers as rough sizes rather than precise estimates.

## 7 · Fig 4e — Every storm floods its own places

![07_fig4e_footprint_similarity](panels/07_fig4e_footprint_similarity.png)

**Takeaway: every big storm floods its own set of places.**

We take the 14 storms with the most reports. For every pair of storms, we ask whether cells that reported a lot in one also reported a lot in the other. That is a rank correlation (Spearman ρ): 1 means identical maps, 0 means unrelated maps. Each square in the grid is one pair of storms.

The diagonal is each storm compared with itself, so ignore it. Everything else is pale. The median correlation between two big storms is **0.08**, which is close to unrelated.

This sits alongside Fig 2b: a small set of hotspots floods every time, but most of each storm's footprint is new. The reason is simple. Summer downpours drop heavy rain on a few neighbourhoods and spare others, and five rain gauges can't see where. A flood map from last storm is a poor forecast for the next one, which is why the model in Fig 10 needs the shape of the ground as well as the rain.

## 8 · Fig 5c — Dips in the ground

![08_fig5c_depressions](panels/08_fig5c_depressions.png)

**Takeaway: ground with many dips floods more, and more so in heavier rain.**

From a 10 m elevation map we find every **depression**: a dip in the ground that water flows into and can't flow out of. For each cell we measure what share of its area sits in such dips, then split cells into three equal groups (few, middle, many). Only built-up street cells are used (2,421), so parks and marshes don't distort the picture.

The top plot shows the chance that a cell gets at least one report during a storm, for each rain class. The bottom plot divides the "many dips" line by the "few dips" line.

Cells with many dips are **1.4×** as likely to report in light rain and **1.74×** in the heaviest storms (≥20 mm/h). The intuition is the obvious one: water goes downhill and sits in the dips. The rising gap is suggestive, but a formal test of whether it truly grows with rain is not conclusive (p = 0.34).

## 9 · Fig 7a — Where the catch basins are

![09_fig7a_basin_density](panels/09_fig7a_basin_density.png)

**Takeaway: this is where the catch basins are.**

A catch basin is the grated drain at the curb. The city has about 154,000 of them. Here we count them per hectare of road in each cell, so a cell with few streets isn't penalised for having few drains. Darker blue means more basins per hectare of road. The scale stops at the 98th percentile so a few extreme cells don't wash out the rest.

The typical street cell has **16 basins per road hectare**. The bottom 10% have under 7 and the top 10% over 27. Queens is densest (median 19.8) and the Bronx sparsest (12.1).

One thing to hold onto for the next panels: dense drains often mark places that *used to* flood, because the city adds basins where people complain. More drains is a response to flooding as much as a protection against it.

## 10 · Fig 7b — How far to the nearest drain

![10_fig7b_basin_distance](panels/10_fig7b_basin_distance.png)

**Takeaway: this is how far a raindrop walks to the nearest basin.**

Fig 7a counts drains. This panel asks a more physical question: from a typical point in the cell, how far is it to the nearest drain? We drop a point every 50 m across each cell, measure each point's distance to its closest catch basin, and average. Darker orange means a longer walk for the water.

Most of the city is pale. The median cell averages about **51 m** to a drain, and 90% of cells are under about 100 m. The dark exceptions are large industrial or waterfront blocks, park edges, and much of Staten Island (median 64 m, the highest of the five boroughs).

Panels 7a and 7b mostly agree: where drains are dense they are also close (rank correlation −0.63). Where they disagree, a cell has drains but bunched in one corner, or the other way round. Fig 8 shows sensors farther from a basin drain more slowly.

## 11 · Fig 7c — Candidate coverage gaps

![11_fig7c_coverage_gaps](panels/11_fig7c_coverage_gaps.png)

**Takeaway: 59 hotspots have thin drain coverage and are worth a site visit.**

This combines two earlier ideas. Take every **hotspot**: a persistent hotspot from Fig 2b, or a statistically significant cluster of high report rates. That gives 215 cells. Then ask which of them have **fewer catch basins per road hectare than the median street cell**.

Dark red marks the **59 cells** that pass both tests. Light orange marks the other hotspots, which already have at least average coverage. The 59 gap cells are concentrated in Staten Island (23), Brooklyn (14) and Queens (13), and are home to roughly 140,000 people.

This is a **screening list, not a diagnosis**. We don't know pipe sizes, blockages or what's underground. What the map says is narrower and more useful: these are the places where water keeps showing up and the number of drains is below what the rest of the city gets. That is where an engineer should look first.

## 12 · Fig 8a — The shape of a street flood

![12_fig8a_flood_shape](panels/12_fig8a_flood_shape.png)

**Takeaway: street water rises in minutes and drains about twice as slowly.**

FloodNet sensors record the water level over the course of each flood. To compare floods of different sizes, we stretch every event to the same width (start = 0, end = 1) and the same height (peak = 1). Then we take the median curve for shallow, moderate and deep floods. This uses 946 rainy events at sensors outside tidal areas.

All three curves have the same lopsided shape. Water climbs steeply, peaks about **a third of the way** through the event, then drains slowly. In real time, a typical event takes **13 minutes** to rise and **27 minutes** to drain, and peaks at **66 mm**, enough to soak shoes and slow cars.

The asymmetry is the signature of a drain system that is temporarily overloaded. Rain arrives faster than the pipes can take it, and the backlog then empties at the pipes' own pace.

## 13 · Fig 9b — The night-time blind spot

![13_fig9b_night_reporting](panels/13_fig9b_night_reporting.png)

**Takeaway: a deep flood at night is almost never reported.**

**The model.** For every flood a sensor measured, we ask whether anyone filed a 311 street-flooding or catch-basin report within 250 m, between 1 hour before the flood and 3 hours after it ended. That gives a yes/no outcome. A logistic regression turns that yes/no into a smooth curve: the probability of being reported, as a function of how deep the water got. We fit one curve for floods starting during the day (07–22 h) and one for floods starting at night (22–07 h).

**The figure.** The x-axis is measured peak depth, on a log scale. The y-axis is the chance that someone reported it. Dots are the observed rates in depth bins, and shading is the 95% interval.

The daytime curve climbs as you would hope: deeper water, more reports. The night-time curve barely leaves the floor. For floods at least **100 mm deep, 31% are reported by day and 3.6% at night**. Even with depth, rainfall, duration, population and social vulnerability held fixed, a night-time start cuts the odds of a report to about a tenth (odds ratio 0.11). Social vulnerability itself had no clear effect.

The lesson for everything built on 311: the data are missing the floods nobody saw, and they go missing for a predictable reason.

## 14 · Fig 10 — Where would each model look first?

![14_fig10_model_priority_map](panels/14_fig10_model_priority_map.png)

**Takeaway: adding the shape of the ground changes where a model looks.**

**The model.** The model answers one question: **in this storm, will this cell get at least one street-flooding report?** It is a gradient-boosted tree model (LightGBM): hundreds of small decision trees, each correcting the mistakes of the ones before it. It was trained on every storm from 2010 to June 2022 and tested on storms it never saw.

We build two versions:

- **Rain only** knows the storm's rainfall (total, peak, antecedent rain, nearest-gauge total), the tide and the season.
- **Rain + physical** also knows each cell's terrain, buildings, drains and greenness. Population is deliberately left out, so the model can't simply learn "people call where people live".

To explain a single cell's score we use **SHAP**. It splits the score into a sum of pushes, one per feature: "elevation pushed this cell's odds up by this much, drains pushed them down by that much".

**The figure.** We take the wettest storm in the test period, 28–29 September 2023 (164 mm). Each model gets the same budget: flag the top 10% of street cells, which is 243 cells. Solid orange squares are cells only the physical model flagged. Open blue squares are cells only the rain-only model flagged. Dark squares are cells both flagged. Black dots are cells that actually got a report.

The rain-only model's picks captured **56 reports**. The physical model's picks captured **174**. The rain-only picks pile up in southeast Queens and southern Brooklyn, because with only five rain gauges, every cell near the same gauge gets the same score. The physical model spreads out to low, flat ground across south Brooklyn and Staten Island's east shore. Cell A (New Dorp–Midland Beach) is one it added. Its elevation and its local relief each raised its score by +0.87 log-odds, and it did get a report. Cell B (Springfield Gardens) went the other way: its residential land share and catch-basin density pushed its score down (−0.73 and −0.45), and it dropped off the list even though it got one report.

Be honest about the 56: 638 cells tied at the rain-only cutoff, so depending on how the tie is broken, rain-only could have captured anywhere from 0 to 144. The robust number comes from averaging over all 211 test storms that had at least 5 reporting cells. Ranking cells within a storm, the physical model scores **0.66 AUC versus 0.53** for rain-only, where 0.5 is a coin flip. This single storm shows *what that difference looks like* on the map.

## 15 · Fig 11b — Who lives with the hazard?

![15_fig11b_hazard_vs_svi](panels/15_fig11b_hazard_vs_svi.png)

**Takeaway: hazard peaks in middle-vulnerability neighbourhoods, not the poorest.**

**The model.** No single map of "flood hazard" is trustworthy, so we use three that were built in completely different ways:

1. **The record.** How often a cell reported during heavy storms, smoothed so that cells with little data don't jump around.
2. **Our model.** Fig 10's physical model, asked about a hypothetical 30 mm/h, 60 mm storm.
3. **The city's simulation.** DEP's hydraulic stormwater flood map for an extreme storm.

Each is converted to a percentile, so 50 means "average for the city".

**The figure.** The x-axis sorts cells by the CDC Social Vulnerability Index, from decile 1 (least vulnerable) to decile 10 (most). The y-axis is the average hazard percentile in that decile, one line per hazard map.

All three lines draw the same arch. Hazard rises from about the 41st–44th percentile in the least vulnerable decile to a peak around the **57th–59th** in decile 6. It then falls to about the **34th–38th** in the most vulnerable decile.

Three independent methods agreeing is the result. The arch makes geographic sense. The most vulnerable tracts are largely in the dense, higher ground of the Bronx and upper Manhattan. The flat, low outer-borough neighbourhoods of south Brooklyn, southeast Queens and Staten Island sit in the middle of the vulnerability scale and at the top of the hazard scale. Even so, about 1.0 million residents live in cells that are in the top third for both (Fig 11a), and they are where help is most needed.

---

*Sources: numbers are taken from `outputs/full/tables/*_stats.json`, `fined_imgs/rq3/summary.json`, and the Fig 10 notes in `docs/Findings report.md`. All results are observational associations, not causal effects.*
