# NYC Street Flooding — Presentation Script

## Slide 01 · When Does Rain Become a Street Flood?

So our project is aimed to answer the question when rain falls on New York City, which streets actually flood, and why those streets?

## Slide 02 · Six Public Data Sources, Joined on One 500 m Grid

To answer it, we used six public datasets related to urban flooding in New York City, all joined on one grid of 500-metre cells.

## Slide 03 · Flood Reports Come From Across the City, Not Only the Waterfront

New York's flooding is usually pictured as a coastal problem, so we start by looking at where people actually report it.

Each square on this map is a 500-metre cell, and it is coloured by the number of street-flooding reports per square kilometre per year, from 2010 to 2026. That is 45,874 reports in all.

If this were mainly the sea, the dark cells would hug the shoreline. But instead, they run through inland Queens, southern Brooklyn and the east shore of Staten Island. That points to rainwater that cannot drain away, not the ocean coming in.

So flooding is a citywide, rain-driven problem. And the obvious next question is: what kind of rain causes it?

## Slide 04 · The Worst Storms Are Intense and Long, Not One or the Other

Here, we place every storm in this grid by two things: its peak one-hour intensity, from left to right, and how long it lasted, from bottom to top. The number in each cell is the median count of street-flooding reports for storms of that kind.

Now look at the outlined column, which holds the most intense storms. When they last under four hours, the median is 14 reports. When they last twelve to eighteen hours, it rises to 94. And when they last a day or more, it reaches 178.

So "short burst or long soak" is really a false choice. It is the combination of the two that overwhelms the streets. I should add that those top-right cells hold only four to twelve storms each, so we read them as rough sizes, not precise values.

This tells us which storms are dangerous, but it does not tell us where any one storm will flood.

## Slide 05 · Each Big Storm Floods Its Own Set of Places

So next, we compare where the big storms flood. We take the fourteen storms with the most reports, and for every pair of them, we ask: do the cells that reported a lot in one storm also report a lot in the other? That is a rank correlation, where one means the same map and zero means unrelated.

You can ignore the diagonal, because that is just a storm compared with itself. Everything else on the grid is pale, and the median correlation is only 0.08. So each big storm floods mostly its own places.

The likely reason is that downpours hit some neighbourhoods and spare others, and five rain gauges simply cannot resolve that.

So rain tells us when streets flood. But to know where, we have to look at the ground, starting with the drains.

## Slide 06 · Drain Coverage Is Uneven, and Dense Drains Often Mark Past Flooding

A catch basin is the grated drain you see at the curb, and the city has about 154,000 of them.

On the left, we show basins per hectare of road. The median street cell has 16, with Queens the densest and the Bronx the sparsest. On the right, we show the average distance to the nearest drain, which is about 51 metres, and highest in Staten Island at 64. The two maps largely agree, with a rank correlation of minus 0.63.

There is one caution that really matters here. The city adds basins where people complain, so dense drains often mark places that have already flooded. In other words, density alone is not proof of protection.

So on the next slide, we ask a sharper question: where do floods keep recurring while drains stay sparse?

## Slide 07 · 59 Hotspots Have Below-Median Drain Coverage: A List for Site Visits

To answer that, we combine two conditions. The first is being a hotspot, which means a cell is in the city's top ten percent for reports in at least eight of sixteen years, or sits in a statistically significant cluster of high report rates. That gives us 215 cells. The second condition is having drain coverage below the median street cell.

The dark red cells meet both conditions. There are 59 of them, mostly in Staten Island, Brooklyn and Queens, and they are home to about 140,000 people.

So the natural next question is: can a model find places like these during a storm, before the calls come in?

## Slide 08 · Adding Terrain and Drains Changes Where the Model Looks, and Ranks Cells Better

Let me first explain what the model does. For every cell and every storm, it predicts the chance of at least one street-flooding report. It is a gradient-boosted tree model (LightGBM), trained on storms up to mid-2022 and then tested on storms it has never seen. We built two versions: one that uses rain only, and one that adds terrain, buildings, drains and greenness.

The key evidence is in the box. Across 211 unseen storms, the model's ability to rank cells within a storm rises from 0.53 to 0.66.

The map shows what that looks like for one storm, in September 2023. Each model gets the same budget. The orange squares are cells the physical model added, and the blue outlines are cells it dropped. You can see that the rain-only model piles up near one gauge, while the physical model spreads out to low, flat ground.

<!-- I want to stress that the 56 versus 174 reports here is only an illustration. Because 638 cells are tied, the rain-only model could have caught anywhere from 0 to 144. -->

## Slide 09 · Flood Hazard Peaks in Middle-Vulnerability Neighborhoods, Not the Most Vulnerable

So the last question is: who lives with the hazard? To answer it, we use three measures, and turn each one into a citywide percentile. They are the storm-time report record, the model's risk for a heavy design storm, and the city's own hydraulic flood simulation.

The x-axis sorts cells from the least to the most socially vulnerable. And all three lines draw the same arch. Hazard peaks at around the 57th to 59th percentile in the middle deciles, and it is lowest, at the 34th to 38th percentile, in the most vulnerable decile.

Even so, about one million people live where hazard and vulnerability are both in the top third. And that is where help is needed first.

## Slide 10 · Thank You

So, to sum it up in one line: rain tells us when streets flood, the ground tells us where, and 311 only sees the floods that people notice. Thank you, and I am happy to take your questions.
