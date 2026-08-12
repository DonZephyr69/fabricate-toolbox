import json
import itertools
from pathlib import Path

MATERIALS = [
    {"name": "PLA", "slug": "pla", "density": 1.24, "nozzle": "190–220°C", "bed": "50–60°C"},
    {"name": "PETG", "slug": "petg", "density": 1.27, "nozzle": "230–250°C", "bed": "70–80°C"},
    {"name": "ABS", "slug": "abs", "density": 1.04, "nozzle": "230–260°C", "bed": "90–110°C"},
    {"name": "TPU", "slug": "tpu", "density": 1.21, "nozzle": "210–230°C", "bed": "30–60°C"},
    {"name": "Nylon (PA)", "slug": "nylon", "density": 1.14, "nozzle": "240–270°C", "bed": "70–90°C"},
    {"name": "ASA", "slug": "asa", "density": 1.07, "nozzle": "240–260°C", "bed": "90–110°C"},
    {"name": "Polycarbonate (PC)", "slug": "pc", "density": 1.20, "nozzle": "260–300°C", "bed": "100–120°C"},
    {"name": "Standard Resin", "slug": "resin", "density": 1.15, "nozzle": "UV 405nm", "bed": "N/A"},
    {"name": "Wood PLA", "slug": "wood-pla", "density": 1.20, "nozzle": "190–220°C", "bed": "50–60°C"},
    {"name": "Carbon Fiber PLA", "slug": "cf-pla", "density": 1.29, "nozzle": "200–220°C", "bed": "50–60°C"},
    {"name": "HIPS", "slug": "hips", "density": 1.04, "nozzle": "230–250°C", "bed": "90–110°C"},
    {"name": "PVB", "slug": "pvb", "density": 1.10, "nozzle": "200–220°C", "bed": "60–75°C"}
]

UNIT_SCALES = [
    {
        "slug": "stl-mm-to-inches-scale",
        "title": "STL mm to Inches Scaling Factor Calculator",
        "category": "CAD & Scaling",
        "source": "mm",
        "target": "inches",
        "multiplier": 0.0393701,
        "defaultDim": 100,
        "q": "Why did my STL import super tiny in Cura or PrusaSlicer?",
        "a": "STL files do not store unit headers. If designed in inches and opened in a mm-default slicer, scale the model by 2540% to fix the size."
    },
    {
        "slug": "stl-inches-to-mm-scale",
        "title": "STL Inches to mm Scaling Factor Calculator",
        "category": "CAD & Scaling",
        "source": "inches",
        "target": "mm",
        "multiplier": 25.4,
        "defaultDim": 4,
        "q": "Why did my model import massive in my slicer?",
        "a": "If your CAD tool exported in millimeters but your slicer assumed inches, scale down to 3.937% (1/25.4th) of its original size."
    },
    {
        "slug": "stl-cm-to-mm-scale",
        "title": "STL Centimeters to mm Scaling Factor Calculator",
        "category": "CAD & Scaling",
        "source": "cm",
        "target": "mm",
        "multiplier": 10.0,
        "defaultDim": 10,
        "q": "How do I convert a cm STL to mm in slicing software?",
        "a": "Scale the model uniform dimensions to 1000% in your slicer's scale tool."
    },
    {
        "slug": "stl-meters-to-mm-scale",
        "title": "STL Meters to mm Scale Factor Calculator",
        "category": "CAD & Scaling",
        "source": "meters",
        "target": "mm",
        "multiplier": 1000.0,
        "defaultDim": 1,
        "q": "Why is my 3D print model filling the entire build plate instantly?",
        "a": "Architectural exports often default to meters. Scale the model down to 0.1% to convert meters to millimeters."
    },
    {
        "slug": "28mm-to-32mm-miniature-scale",
        "title": "28mm to 32mm Tabletop Miniature Rescale Calculator",
        "category": "Miniature Scaling",
        "source": "28mm",
        "target": "32mm",
        "multiplier": 1.1428,
        "defaultDim": 28,
        "q": "What scale percentage converts 28mm minis to heroic 32mm scale?",
        "a": "Scale the STL up by 114.28% along all axes in your slicer."
    },
    {
        "slug": "28mm-to-75mm-display-scale",
        "title": "28mm to 75mm Display Scale Factor Calculator",
        "category": "Miniature Scaling",
        "source": "28mm",
        "target": "75mm",
        "multiplier": 2.6785,
        "defaultDim": 28,
        "q": "How do I upscale a gaming mini to a 75mm painter's scale?",
        "a": "Increase the scale factor to 267.85% in your slicing application."
    },
    {
        "slug": "1-12-to-1-6-scale-action-figure",
        "title": "1:12 to 1:6 Scale Props & Accessories Calculator",
        "category": "Model Scaling",
        "source": "1:12 Scale",
        "target": "1:6 Scale",
        "multiplier": 2.0,
        "defaultDim": 150,
        "q": "How do I scale 6-inch figure props up to 12-inch figure props?",
        "a": "Multiply dimensions by 200% across X, Y, and Z axes."
    }
]

def generate_density_tool(mat_a, mat_b):
    weight_ratio = round(mat_b["density"] / mat_a["density"], 4)
    pct_diff = round((weight_ratio - 1.0) * 100, 2)

    if pct_diff > 0:
        question = f"Is {mat_b['name']} heavier than {mat_a['name']} for identical models?"
        diff_str = f"{pct_diff}% heavier"
    elif pct_diff < 0:
        question = f"Is {mat_b['name']} lighter than {mat_a['name']} for identical models?"
        diff_str = f"{abs(pct_diff)}% lighter"
    else:
        question = f"Does {mat_b['name']} weigh the same as {mat_a['name']} for identical models?"
        diff_str = "the same weight"

    return {
        "slug": f"{mat_a['slug']}-to-{mat_b['slug']}-calculator",
        "category": "Material Conversion",
        "title": f"{mat_a['name']} to {mat_b['name']} Weight & Cost Calculator",
        "metaDescription": f"Convert print weight and spool costs from {mat_a['name']} to {mat_b['name']}. Instant physical density calculator based on material specs.",
        "h1": f"{mat_a['name']} to {mat_b['name']} Conversion Calculator",
        "type": "density-converter",
        "params": {
            "sourceMaterial": mat_a["name"],
            "targetMaterial": mat_b["name"],
            "sourceDensity": mat_a["density"],
            "targetDensity": mat_b["density"],
            "defaultWeightGrams": 150,
            "defaultPricePerKg": 24.00
        },
        "faqs": [
            {
                "question": question,
                "answer": f"Yes. {mat_b['name']} has a physical density of {mat_b['density']} g/cm³ versus {mat_a['name']}'s {mat_a['density']} g/cm³, making identical prints roughly {diff_str}."
            },
            {
                "question": f"What temperature changes are required switching from {mat_a['name']} to {mat_b['name']}?",
                "answer": f"Expect to adjust hotend temps from {mat_a['nozzle']} ({mat_a['name']}) to {mat_b['nozzle']} ({mat_b['name']}) and bed temps from {mat_a['bed']} to {mat_b['bed']}."
            }
        ]
    }

def generate_scale_tool(scale_data):
    return {
        "slug": scale_data["slug"],
        "category": scale_data["category"],
        "title": scale_data["title"],
        "metaDescription": f"Calculate exact scale percentages to convert {scale_data['source']} models to {scale_data['target']} for 3D printing slicers.",
        "h1": scale_data["title"],
        "type": "unit-scaler",
        "params": {
            "sourceUnit": scale_data["source"],
            "targetUnit": scale_data["target"],
            "scaleFactorMultiplier": scale_data["multiplier"],
            "defaultDimension": scale_data["defaultDim"]
        },
        "faqs": [
            {"question": scale_data["q"], "answer": scale_data["a"]}
        ]
    }

def main():
    tools = []
    for mat_a, mat_b in itertools.permutations(MATERIALS, 2):
        tools.append(generate_density_tool(mat_a, mat_b))
    for scale in UNIT_SCALES:
        tools.append(generate_scale_tool(scale))

    output_path = Path("data/tools.json")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(tools, f, indent=2)

    print(f"Generated {len(tools)} programmatic tools in '{output_path}'.")

if __name__ == "__main__":
    main()
