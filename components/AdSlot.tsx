export default function AdSlot({ label = "ADVERTISEMENT" }: { label?: string }) {
  return (
    <div
      role="complementary"
      aria-label={label}
      className="w-full h-28 my-8 bg-slate-100 border border-dashed border-slate-300 rounded flex flex-col items-center justify-center text-slate-400 text-xs tracking-wider uppercase"
    >
      <span>{label}</span>
      <span className="text-[10px] text-slate-300">Monetization Container</span>
    </div>
  );
}
