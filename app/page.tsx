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
