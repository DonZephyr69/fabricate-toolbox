import tools from '@/data/tools.json';
import CalculatorWidget from '@/components/CalculatorWidget';
import AdSlot from '@/components/AdSlot';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return tools.map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata(props: ToolPageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) return {};

  return {
    title: `${tool.title} | FabricateToolbox`,
    description: tool.metaDescription,
  };
}

export default async function ToolPage(props: ToolPageProps) {
  const { slug } = await props.params;
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) notFound();

  // Build JSON-LD FAQPage structured data for SEO rich results
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: tool.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  // Build BreadcrumbList structured data
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://fabricatetoolbox.com/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: tool.category,
        item: 'https://fabricatetoolbox.com/',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: tool.title,
        item: `https://fabricatetoolbox.com/tools/${tool.slug}/`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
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
    </>
  );
}
