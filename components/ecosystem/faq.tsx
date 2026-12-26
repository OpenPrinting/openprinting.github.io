import { HelpCircle, ChevronDown } from "lucide-react";
import { ECOSYSTEM_FAQS } from "@/data/ecosystem";

export function EcosystemFaq() {
  return (
    <section id="faq" className="scroll-mt-24 mt-14 space-y-4">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <HelpCircle className="w-5 h-5 text-[#03A9F4]" />
        <span>Frequently Asked Questions</span>
      </h2>

      <div className="divide-y divide-border dark:divide-neutral-800 rounded-xl border border-border dark:border-neutral-800 bg-card dark:bg-neutral-900/60">
        {ECOSYSTEM_FAQS.map((faq) => (
          <details key={faq.question} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground">
              <span>{faq.question}</span>
              <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
