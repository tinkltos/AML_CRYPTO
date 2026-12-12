import { getGlossary } from "@/lib/content";
import GlossarySearch from "@/components/GlossarySearch";

export const dynamic = "force-dynamic";

export default function GlossaryPage() {
  const entries = getGlossary();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Глоссарій</h1>
        <p className="mt-1 text-slate-600">
          Терміни простими словами. Пошук — за назвою або означенням.
        </p>
      </div>
      <GlossarySearch entries={entries} />
    </div>
  );
}