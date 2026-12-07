"""Crop the 15 panels described in docs/Top 15 panels.md into docs/panels/.

Each figure PDF is rasterized with pdftoppm (600 dpi; Fig 10 at 400 dpi), then cut
with boxes given as fractions of the full figure. Usage:
    uv run python -m urban_flooding.figs.crop_panels
"""
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageOps

PDFS = {"fig01_overview": "outputs/full/figures/fig01_overview.pdf", "fig02_hotspots": "outputs/full/figures/fig02_hotspots.pdf",
        "fig03_rainfall": "outputs/full/figures/fig03_rainfall.pdf", "fig04_storms": "outputs/full/figures/fig04_storms.pdf",
        "fig05_topography": "outputs/full/figures/fig05_topography.pdf", "fig08_floodnet": "outputs/full/figures/fig08_floodnet.pdf",
        "fig09_reporting": "outputs/full/figures/fig09_reporting.pdf", "fig11_equity": "outputs/full/figures/fig11_equity.pdf",
        "fig07_redesigned": "fined_imgs/rq3/figures/fig07_drainage_redesigned.pdf", "fig10_model": "docs/figures/fig10_model.pdf"}
out = "docs/panels"
Path(out).mkdir(parents=True, exist_ok=True)
src = tempfile.mkdtemp()
for k, pdf in PDFS.items():
    subprocess.run(["pdftoppm", "-r", "400" if k == "fig10_model" else "600", "-png", "-singlefile", pdf, f"{src}/{k}"], check=True)
P = [  # (output name, source raster, (left, top, right, bottom))
    ("01_fig1a_report_map", "fig01_overview", (0.11, 0.06, 0.545, 0.335)),
    ("02_fig1f_diurnal_timing", "fig01_overview", (0.0, 0.81, 0.56, 1.0)),
    ("03_fig2b_recurring_hotspots", "fig02_hotspots", (0.511, 0.0, 0.985, 0.51)),
    ("04_fig2e_sensor_validation", "fig02_hotspots", (0.75, 0.535, 1.0, 1.0)),
    ("05_fig3a_rain_threshold", "fig03_rainfall", (0.0, 0.0, 0.625, 0.305)),
    ("06_fig3c_intensity_duration", "fig03_rainfall", (0.0, 0.345, 0.665, 0.645)),
    ("07_fig4e_footprint_similarity", "fig04_storms", (0.08, 0.675, 0.475, 1.0)),
    ("08_fig5c_depressions", "fig05_topography", (0.655, 0.0, 0.965, 0.46)),
    ("09_fig7a_basin_density", "fig07_redesigned", (0.035, 0.065, 0.30, 0.49)),
    ("10_fig7b_basin_distance", "fig07_redesigned", (0.37, 0.065, 0.65, 0.49)),
    ("11_fig7c_coverage_gaps", "fig07_redesigned", (0.715, 0.065, 0.985, 0.49)),
    ("12_fig8a_flood_shape", "fig08_floodnet", (0.09, 0.0, 0.355, 0.41)),
    ("13_fig9b_night_reporting", "fig09_reporting", (0.365, 0.0, 0.64, 0.45)),
    ("14_fig10_model_priority_map", "fig10_model", (0.0, 0.0, 1.0, 1.0)),
    ("15_fig11b_hazard_vs_svi", "fig11_equity", (0.685, 0.01, 1.0, 0.525)),
]
# areas (figure fractions) belonging to a neighbouring panel, blanked before cropping
BLANK = {"13_fig9b_night_reporting": [(0.6245, 0.33, 0.66, 0.46)], "03_fig2b_recurring_hotspots": [(0.50, 0.12, 0.535, 0.52)]}
from PIL import ImageDraw
for name, s, (l, t, r, b) in P:
    im = Image.open(f"{src}/{s}.png").convert("RGB")
    W, H = im.size
    for (x0, y0, x1, y1) in BLANK.get(name, []):
        ImageDraw.Draw(im).rectangle((x0 * W, y0 * H, x1 * W, y1 * H), fill="white")
    c = im.crop((round(l * W), round(t * H), round(r * W), round(b * H)))
    # trim surrounding white, then add a uniform margin
    bbox = ImageOps.invert(c).getbbox()
    c = c.crop(bbox) if bbox else c
    pad = int(0.03 * max(c.size))
    c = ImageOps.expand(c, border=pad, fill="white")
    c.save(f"{out}/{name}.png", dpi=(600, 600))
    print(name, c.size)
