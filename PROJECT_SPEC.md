# PROJECT_SPEC.md: FabricateToolbox — Programmatic SEO Utility Platform

## 1. Project Overview & Architecture
**FabricateToolbox** is a high-performance, 100% client-side web suite providing calculators and unit converters for 3D printing, laser cutting, and CNC machining. 

* **Hosting Target:** Cloudflare Pages or Vercel (Static HTML/JS export).
* **Framework:** Next.js 14+ (App Router, Static Export `output: 'export'`).
* **Styling:** Tailwind CSS.
* **Language:** TypeScript.
* **Data Layer:** Programmatic JSON schema generated via Python (`data/tools.json`).
* **Monetization:** Contextual display banner slots (AdSense/EthicalAds) surrounding interactive widgets.

---

## 2. Directory Structure

```text
fabricate-toolbox/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── sitemap.ts
│   └── tools/
│       └── [slug]/
│           └── page.tsx
├── components/
│   ├── CalculatorWidget.tsx
│   └── AdSlot.tsx
├── data/
│   └── tools.json
├── public/
│   └── robots.txt
├── generate_tools.py
├── next.config.mjs
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 3. Step-by-Step Implementation Instructions

### Step 1: Initialize Next.js Project & Dependencies
Run the following commands in the terminal:

```bash
npx create-next-app@latest . --typescript --tailwind --app --src-dir=false --import-alias="@/*" --use-npm
npm install clsx tailwind-merge lucide-react
```

---

### Step 2: Next.js Configuration (`next.config.mjs`)
Configure Next.js for unoptimized static export.

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
```

---

### Step 3: Tool Generator Script (`generate_tools.py`)
This script populates `data/tools.json` with 130+ distinct, SEO-optimized tools covering density conversions and CAD unit scaling.

```python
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
    diff_str = f"{pct_diff}% heavier" if pct_diff > 0 else f"{abs(pct_diff)}% lighter"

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
                "question": f"Is {mat_b['name']} heavier than {mat_a['name']} for identical models?",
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
```

Run the generator:
```bash
python generate_tools.py
```

---

### Step 4: Core Components

#### **Ad Slot Component (`components/AdSlot.tsx`)**
```tsx
export default function AdSlot({ label = "ADVERTISEMENT" }: { label?: string }) {
  return (
    <div className="w-full h-28 my-8 bg-slate-100 border border-dashed border-slate-300 rounded flex flex-col items-center justify-center text-slate-400 text-xs tracking-wider uppercase">
      <span>{label}</span>
      <span className="text-[10px] text-slate-300">Monetization Container</span>
    </div>
  );
}
```

#### **Calculator Component (`components/CalculatorWidget.tsx`)**
Handles both density and CAD scaling tool types in a unified client-side UI.

```tsx
'use client';

import { useState } from 'react';

interface CalculatorProps {
  type: string;
  params: Record<string, any>;
}

export default function CalculatorWidget({ type, params }: CalculatorProps) {
  // Density State
  const [weight, setWeight] = useState<number>(params.defaultWeightGrams || 100);
  const [pricePerKg, setPricePerKg] = useState<number>(params.defaultPricePerKg || 25);

  // Scaler State
  const [dimension, setDimension] = useState<number>(params.defaultDimension || 100);

  if (type === 'density-converter') {
    const targetWeight = (weight / params.sourceDensity) * params.targetDensity;
    const costDifference = ((targetWeight - weight) / 1000) * pricePerKg;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              {params.sourceMaterial} Weight (g)
            </label>
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(Math.max(0, Number(e.target.value)))}
              className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Spool Price ($/kg)
            </label>
            <input
              type="number"
              value={pricePerKg}
              onChange={(e) => setPricePerKg(Math.max(0, Number(e.target.value)))}
              className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="p-5 bg-slate-800/80 rounded-xl border border-slate-700/50 grid grid-cols-2 gap-4 text-center">
          <div>
            <span className="block text-xs text-slate-400 mb-1">{params.targetMaterial} Weight</span>
            <span className="text-3xl font-bold text-emerald-400 font-mono">{targetWeight.toFixed(2)} g</span>
          </div>
          <div>
            <span className="block text-xs text-slate-400 mb-1">Cost Delta</span>
            <span className={`text-3xl font-bold font-mono ${costDifference >= 0 ? 'text-amber-400' : 'text-blue-400'}`}>
              {costDifference >= 0 ? `+$${costDifference.toFixed(2)}` : `-$${Math.abs(costDifference).toFixed(2)}`}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'unit-scaler') {
    const scaledDimension = dimension * params.scaleFactorMultiplier;
    const scalePercentage = params.scaleFactorMultiplier * 100;

    return (
      <div className="space-y-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Original Dimension ({params.sourceUnit})
          </label>
          <input
            type="number"
            value={dimension}
            onChange={(e) => setDimension(Math.max(0, Number(e.target.value)))}
            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="p-5 bg-slate-800/80 rounded-xl border border-slate-700/50 grid grid-cols-2 gap-4 text-center">
          <div>
            <span className="block text-xs text-slate-400 mb-1">Target Dimension ({params.targetUnit})</span>
            <span className="text-3xl font-bold text-emerald-400 font-mono">{scaledDimension.toFixed(2)}</span>
          </div>
          <div>
            <span className="block text-xs text-slate-400 mb-1">Slicer Scale Factor</span>
            <span className="text-3xl font-bold text-indigo-400 font-mono">{scalePercentage.toFixed(2)}%</span>
          </div>
        </div>
      </div>
    );
  }

  return <div className="text-slate-400">Invalid tool parameters.</div>;
}
```

---

### Step 5: Application Pages & Routes

#### **Root Layout (`app/layout.tsx`)**
```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FabricateToolbox — Digital Fabrication & 3D Printing Utilities',
  description: 'Free client-side calculators, unit converters, and scale factors for FDM/SLA 3D printing and CAD modeling.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
        <header className="border-b bg-white">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
            <a href="/" className="font-bold text-xl text-slate-900 tracking-tight">
              Fabricate<span className="text-indigo-600">Toolbox</span>
            </a>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2.5 py-1 rounded-full border border-indigo-200">
              100% Free & Client-Side
            </span>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="border-t bg-white mt-16 py-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} FabricateToolbox. All physical calculations derived from standard material specs.
        </footer>
      </body>
    </html>
  );
}
```

#### **Dynamic Tool Route (`app/tools/[slug]/page.tsx`)**
Generates static pages for every entry in `tools.json`.

```tsx
import tools from '@/data/tools.json';
import CalculatorWidget from '@/components/CalculatorWidget';
import AdSlot from '@/components/AdSlot';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export async function generateStaticParams() {
  return tools.map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const tool = tools.find((t) => t.slug === params.slug);
  if (!tool) return {};

  return {
    title: `${tool.title} | FabricateToolbox`,
    description: tool.metaDescription,
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const tool = tools.find((t) => t.slug === params.slug);
  if (!tool) notFound();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-6">
        <Link href="/" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition">
          ← Back to All Tools
        </Link>
      </div>

      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded">
        {tool.category}
      </span>
      
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 mb-6 tracking-tight">
        {tool.h1}
      </h1>

      {/* Main Interactive Widget */}
      <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800">
        <CalculatorWidget type={tool.type} params={tool.params} />
      </div>

      {/* Primary Ad Slot */}
      <AdSlot />

      {/* SEO Content Accordion / FAQs */}
      <section className="mt-10 pt-8 border-t border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Understanding the Calculations</h2>
        <div className="space-y-4">
          {tool.faqs.map((faq, idx) => (
            <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
              <h3 className="font-semibold text-slate-800 text-base">{faq.question}</h3>
              <p className="text-slate-600 text-sm mt-2 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Secondary Bottom Ad Slot */}
      <AdSlot label="SPONSORED RESOURCES" />
    </main>
  );
}
```

#### **Index Page Directory (`app/page.tsx`)**
Renders a structured, crawlable directory of every generated tool to pass SEO link equity.

```tsx
import tools from '@/data/tools.json';
import Link from 'next/link';

export default function HomePage() {
  const categories = Array.from(new Set(tools.map((t) => t.category)));

  return (
    <main className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
          Digital Fabrication <span className="text-indigo-600">Toolbox</span>
        </h1>
        <p className="mt-4 text-slate-600 text-lg">
          Instant client-side calculators for 3D printing filament densities, scale conversions, and CAD slicing adjustments.
        </p>
      </div>

      <div className="space-y-12">
        {categories.map((category) => {
          const categoryTools = tools.filter((t) => t.category === category);
          return (
            <section key={category}>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 border-b pb-2">
                {category} ({categoryTools.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition group"
                  >
                    <h3 className="font-semibold text-slate-800 group-hover:text-indigo-600 text-sm">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      {tool.metaDescription}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
```

---

### Step 6: SEO Infrastructure

#### **Dynamic Sitemap (`app/sitemap.ts`)**
```typescript
import { MetadataRoute } from 'next';
import tools from '@/data/tools.json';

const DOMAIN = 'https://fabricatetoolbox.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const toolEntries: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: `${DOMAIN}/tools/${tool.slug}/`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [
    {
      url: `${DOMAIN}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    ...toolEntries,
  ];
}
```

#### **Robots TXT (`public/robots.txt`)**
```text
User-agent: *
Allow: /

Sitemap: https://fabricatetoolbox.com/sitemap.xml
```

---

## 4. Execution Sequence for AI Agent

Copy and execute the following build pipeline:

1. **Setup Core Files:** Write all files defined above into their specified locations.
2. **Generate Programmatic Data:** Execute `python generate_tools.py` to compile `data/tools.json`.
3. **Verify Build:** Execute static HTML export:
   ```bash
   npm run build
   ```
4. **Inspect Output:** Confirm that the static `/out` directory contains `index.html`, `sitemap.xml`, `robots.txt`, and HTML subfolders for all 130+ `/tools/[slug]` routes.
5. **Deploy:** Push repository to GitHub and connect to Cloudflare Pages (Build command: `npm run build`, Output directory: `out`).
