"""Draw the equal-budget grid comparison for one temporally held-out storm."""

from pathlib import Path

import geopandas as gpd
import matplotlib.pyplot as plt
from matplotlib import patheffects
from matplotlib.colors import LightSource, LinearSegmentedColormap, to_rgb
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
import numpy as np
import pandas as pd
import rasterio
from rasterio.enums import Resampling
from rasterio.features import geometry_mask
from rasterio.transform import from_bounds
from rasterio.vrt import WarpedVRT
import shap
from scipy.special import expit

from .common import LABEL, PROC, RAW, TAB, basemap, boroughs, scalebar, write_stats

CASE_MODELS = ("Rain only", "Rain + physical (no pop.)")
PRIORITY_FRACTION = 0.10
ADDED = "#d55e00"
REMOVED = "#0072b2"
SHARED = "#344a60"
INK = "#172b3b"
MUTED = "#53616c"
VEGETATION = "#468051"
CONTOUR = "#766450"
MAP_BOUNDS = (559000, 4482500, 610000, 4531500)
ELEVATION_LEVELS = (25, 50, 100)


def rank_grids(case, scores, budget):
    # The caller fixes a location-independent ordering before either model is scored.
    order = case.assign(score=scores).sort_values(["score", "tie_order"], ascending=[False, True])
    selected = order.head(budget)
    cutoff = selected.score.iloc[-1]
    fixed = order[order.score > cutoff]
    tied = order[order.score == cutoff]
    slots = budget - len(fixed)
    tie_reports = tied.n_reports.sort_values()
    return selected.index, {
        "report_hits": int(selected.n_reports.sum()),
        "reported_grid_hits": int(selected.n_reports.gt(0).sum()),
        "tied_at_cutoff": len(tied),
        "selected_from_tie": slots,
        "report_hits_across_tie_choices": [
            int(fixed.n_reports.sum() + tie_reports.head(slots).sum()),
            int(fixed.n_reports.sum() + tie_reports.tail(slots).sum()),
        ],
    }


def explain_grids(selected, model, columns, weather_columns, grid):
    if selected.empty:
        return []
    features = selected[columns]
    explanation = shap.TreeExplainer(model)(features)
    contributions = explanation.values
    np.testing.assert_allclose(
        expit(explanation.base_values + contributions.sum(axis=1)),
        model.predict_proba(features)[:, 1],
        atol=1e-8,
    )

    tracts = gpd.read_file(PROC / "tracts.gpkg", columns=["ntaname"]).to_crs(grid.crs)
    cells = grid.loc[selected.index, ["geometry"]].reset_index()
    overlaps = cells.overlay(tracts, how="intersection")
    overlaps["area"] = overlaps.area
    neighborhoods = overlaps.sort_values("area").drop_duplicates("cell_id", keep="last").set_index("cell_id")

    static_indices = [idx for idx, name in enumerate(columns) if name not in weather_columns]
    details = []
    for (cell_id, row), values in zip(selected.iterrows(), contributions, strict=True):
        strongest = sorted(static_indices, key=lambda idx: abs(values[idx]), reverse=True)[:2]
        details.append({
            "cell_id": cell_id,
            "neighborhood": neighborhoods.ntaname.get(cell_id, f"Grid {cell_id}"),
            "status": row.status,
            "reports": int(row.n_reports),
            "shap_log_odds": {columns[idx]: float(values[idx]) for idx in strongest},
        })
    return details


def render_storm_case(grid, storms, heldout, models, feature_sets, seed):
    """Select by recorded rainfall, then compare both models on that same event."""
    storm = (storms[storms.eid.isin(heldout.eid)]
             .sort_values(["total_mm", "start"], ascending=[False, True]).iloc[0])
    case = heldout.loc[heldout.eid.eq(storm.eid)].set_index("cell_id").sort_index().copy()
    case["tie_order"] = np.random.default_rng(seed).permutation(len(case))
    budget = int(np.ceil(len(case) * PRIORITY_FRACTION))
    baseline, multisource = CASE_MODELS
    metrics = {}
    for name, key in [(baseline, "rain"), (multisource, "multi")]:
        case[f"{key}_score"] = models[name].predict_proba(case[feature_sets[name]])[:, 1]
        selection, metrics[key] = rank_grids(case, case[f"{key}_score"], budget)
        case[f"{key}_priority"] = case.index.isin(selection)

    case["status"] = np.select(
        [case.rain_priority & case.multi_priority, case.multi_priority, case.rain_priority],
        ["shared", "added", "removed"],
        default="other",
    )
    changed = case[case.status.isin(["added", "removed"])].assign(has_report=lambda d: d.n_reports.gt(0))
    examples = [
        changed[changed.status.eq("added")].sort_values(["has_report", "multi_score"], ascending=False).head(1),
        changed[changed.status.eq("removed")].sort_values(["has_report", "multi_score"], ascending=[False, True]).head(1),
    ]
    geogrid = grid.set_index("cell_id")
    details = explain_grids(
        pd.concat(examples), models[multisource],
        feature_sets[multisource], feature_sets[baseline], geogrid,
    )
    mapped = geogrid.loc[case.index, ["geometry"]].join(case[["status", "n_reports"]])
    local_start = storm.start.tz_convert("America/New_York")
    local_end = storm.end.tz_convert("America/New_York")
    summary = {
        "storm_id": int(storm.eid),
        "storm_selection": "Highest gauge-mean rainfall total in the temporal holdout; earliest start breaks ties",
        "start_nyc": local_start.isoformat(),
        "end_nyc": local_end.isoformat(),
        "total_rain_mm": float(storm.total_mm),
        "models": {"rain": baseline, "multi": multisource},
        "tie_break_seed": seed,
        "grid_count": len(case),
        "priority_budget": budget,
        "total_reports": int(case.n_reports.sum()),
        "reported_grids": int(case.n_reports.gt(0).sum()),
        "selection_counts": case.status.value_counts().to_dict(),
        "metrics": metrics,
        "explanations": details,
    }
    draw_storm_map(mapped, local_start, local_end, summary)
    case[["n_reports", "rain_score", "multi_score", "rain_priority", "multi_priority", "status"]].to_csv(
        TAB / "fig10_storm_case_grid.csv"
    )
    write_stats("fig10_storm_case", summary)


def draw_land_context(ax, crs):
    west, south, east, north = MAP_BOUNDS
    extent = (west, east, south, north)
    width = int(np.ceil((east - west) / 50))
    height = int(np.ceil((north - south) / 50))
    transform = from_bounds(*MAP_BOUNDS, width, height)
    city = boroughs().to_crs(crs)
    basemap(ax, b=city, fc="#f4f2eb", ec="#b1b7b1", lw=.45)
    land = geometry_mask(city.geometry, out_shape=(height, width), transform=transform, invert=True)

    with rasterio.open(PROC / "dem10.tif") as source:
        with WarpedVRT(source, crs=crs, transform=transform, width=width, height=height,
                       resampling=Resampling.average) as view:
            elevation = view.read(1, masked=True)
    terrain = np.ma.array(elevation, mask=np.ma.getmaskarray(elevation) | ~land)
    terrain_colors = LinearSegmentedColormap.from_list("terrain_context", ["#f4f0e6", "#d0bca3"])
    relief = LightSource(azdeg=315, altdeg=44).shade(
        terrain.filled(0), cmap=terrain_colors, vmin=0, vmax=125,
        vert_exag=4, dx=transform.a, dy=-transform.e, blend_mode="soft",
    )
    relief[..., 3] = (~terrain.mask) * .77
    ax.imshow(relief, extent=extent, interpolation="bilinear", zorder=.5)

    # Tally the same canopy and grass/shrub classes used in the model features.
    subpixels = 4
    fine_width, fine_height = width * subpixels, height * subpixels
    fine_transform = from_bounds(*MAP_BOUNDS, fine_width, fine_height)
    with rasterio.open(RAW / "land_cover/landcover2017_8ft.tif") as source:
        with WarpedVRT(source, crs=crs, transform=fine_transform, width=fine_width, height=fine_height,
                       resampling=Resampling.nearest) as view:
            land_cover = view.read(1)
    vegetation_share = np.isin(land_cover, (1, 2)).reshape(height, subpixels, width, subpixels).mean(axis=(1, 3))
    vegetation = np.empty((height, width, 4), dtype=np.float32)
    vegetation[..., :3] = to_rgb(VEGETATION)
    vegetation[..., 3] = .60 * np.sqrt(vegetation_share) * land
    ax.imshow(vegetation, extent=extent, interpolation="bilinear", zorder=.7)

    x = west + transform.a * (np.arange(width) + .5)
    y = north + transform.e * (np.arange(height) + .5)
    ax.contour(x, y, terrain, levels=ELEVATION_LEVELS,
               colors=CONTOUR, linewidths=(.34, .47, .62), alpha=.78, zorder=.9)
    ax.legend(handles=[
        Line2D([], [], color=CONTOUR, lw=.7, label="Elevation contours (25, 50, 100 m)"),
        Patch(facecolor=VEGETATION, edgecolor="none", alpha=.60, label="Tree canopy, grass & shrubs"),
    ], loc="upper left", bbox_to_anchor=(.024, .975), frameon=False, borderaxespad=0,
        fontsize=8.2, labelspacing=.58, handlelength=1.25)


def draw_storm_map(mapped, start, end, result):
    with plt.rc_context({"font.family": "DejaVu Sans", "pdf.fonttype": 42}):
        fig = plt.figure(figsize=(11.5, 8.25), facecolor="white")
        fig.text(.042, .953, "Where would each model look first?", fontsize=24, weight="bold", color=INK)
        dates = f"{start:%b %d}–{end.day}, {end.year}" if start.month == end.month else f"{start:%b %d}–{end:%b %d, %Y}"
        fig.text(.044, .915, f"{dates}  ·  NYC  ·  Wettest storm by rainfall total in the temporal test set"
                 f"  ·  {result['total_rain_mm']:.0f} mm gauge mean", fontsize=10.5, color=MUTED)
        ax = fig.add_axes([.36, .093, .615, .795])
        draw_land_context(ax, mapped.crs)
        layers = {
            "removed": ("none", REMOVED, .63, 1),
            "shared": (SHARED, "white", .18, .91),
            "added": (ADDED, "white", .18, .91),
        }
        for level, (fill, edge, width, opacity) in layers.items():
            layer = mapped[mapped.status.eq(level)]
            if len(layer):
                layer.plot(ax=ax, facecolor=fill, edgecolor=edge, linewidth=width, alpha=opacity, zorder=2)
        centers = mapped.loc[mapped.n_reports.gt(0)].geometry.centroid
        ax.scatter(centers.x, centers.y, s=9, color=INK, edgecolor="white", linewidth=.5, zorder=3)

        for tag, example in zip(("A", "B"), result["explanations"]):
            center = mapped.loc[example["cell_id"], "geometry"].centroid
            color = ADDED if example["status"] == "added" else REMOVED
            ax.scatter(center.x, center.y, s=104, facecolors="none", edgecolors="white", linewidth=2.9, zorder=4)
            ax.scatter(center.x, center.y, s=104, facecolors="none", edgecolors=color, linewidth=1.3, zorder=5)
            ax.annotate(tag, (center.x, center.y), xytext=(13, 11), textcoords="offset points",
                        fontsize=10, weight="bold", color=color, zorder=6,
                        path_effects=[patheffects.withStroke(linewidth=3, foreground="white")])
        west, south, east, north = MAP_BOUNDS
        ax.set(xlim=(west, east), ylim=(south, north))
        scalebar(ax, 590500, 4489500, km=5)

        info = fig.add_axes([.044, .12, .30, .74])
        info.set_axis_off()
        info.text(0, 1, "Street-flooding reports captured", va="top", fontsize=13, weight="bold", color=INK)
        for x, key, title, color in [(0, "rain", "Rain only", REMOVED), (.52, "multi", "Rain + physical", ADDED)]:
            model = result["metrics"][key]
            info.text(x, .946, title, va="top", fontsize=10, weight="bold", color=color)
            info.text(x, .925, str(model["report_hits"]), va="top", fontsize=28, weight="bold", color=color)
            info.text(x, .846, f"in {model['reported_grid_hits']} reported grids", va="top", fontsize=8.7, color=MUTED)
        info.text(0, .793, f"{result['priority_budget']} priority grids per model (top 10%)\n"
                  f"{result['total_reports']} reports in {result['reported_grids']} of {result['grid_count']:,} grids",
                  va="top", fontsize=9, color=INK, linespacing=1.4)
        counts = result["selection_counts"]
        handles = [
            Patch(facecolor=ADDED, edgecolor="none", label=f"Added by physical features ({counts.get('added', 0)})"),
            Patch(facecolor="none", edgecolor=REMOVED, linewidth=1.15, label=f"Dropped by physical features ({counts.get('removed', 0)})"),
            Patch(facecolor=SHARED, edgecolor="none", label=f"Selected by both ({counts.get('shared', 0)})"),
            Line2D([], [], color="none", marker="o", markerfacecolor=INK, markeredgecolor=INK, markersize=4,
                   label="Grid with ≥1 recorded 311 report"),
        ]
        info.legend(handles=handles, loc="upper left", bbox_to_anchor=(0, .676), borderaxespad=0,
                    frameon=False, fontsize=9, labelspacing=.68, handlelength=1.1, handleheight=.9)
        info.text(0, .454, "What shaped the two local scores?", va="top", fontsize=12, weight="bold", color=INK)
        info.text(0, .411, "Strongest local physical SHAP terms (log-odds)",
                  va="top", fontsize=8.3, color=MUTED)
        for y, tag, example in zip((.351, .168), ("A", "B"), result["explanations"]):
            color = ADDED if example["status"] == "added" else REMOVED
            info.text(0, y, tag, fontsize=11, weight="bold", color=color, va="top")
            neighborhood = example["neighborhood"].replace(" (", "\n(")
            info.text(.071, y, neighborhood, fontsize=10.1, weight="bold", color=INK, va="top")
            y -= .042 * (1 + neighborhood.count("\n"))
            reports = example["reports"]
            status = "Added" if example["status"] == "added" else "Dropped"
            info.text(.071, y, f"{status} · {reports} recorded 311 {'report' if reports == 1 else 'reports'}",
                      fontsize=8.7, color=MUTED, va="top")
            for key, value in example["shap_log_odds"].items():
                y -= .034
                info.text(.071, y, f"{LABEL[key]}  {value:+.2f}", fontsize=8.7, color=INK, va="top")

        fig.text(.044, .079, "Basemap: USGS 3DEP elevation and NYC Land Cover 2017.",
                 fontsize=8.1, color=MUTED)
        fig.text(.044, .058, "Each dot marks a 500 m grid with a recorded report. The report window extends 12 h after rain ends.",
                 fontsize=8.1, color=MUTED)
        rain = result["metrics"]["rain"]
        low, high = rain["report_hits_across_tie_choices"]
        fig.text(.044, .037, f"Fixed random tie-break at the rain-only cutoff ({rain['tied_at_cutoff']} tied grids). "
                 f"Possible rain-only capture across tie choices: {low}–{high} reports.", fontsize=8.1, color=MUTED)
        fig.text(.044, .016, "Both models include tide and season.", fontsize=8.1, color=MUTED)
        destination = Path("docs/figures/fig10_model")
        destination.parent.mkdir(parents=True, exist_ok=True)
        for extension in (".png", ".pdf"):
            fig.savefig(destination.with_suffix(extension), dpi=300, facecolor="white")
        plt.close(fig)
