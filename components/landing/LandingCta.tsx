import React from "react";
import { CalendarClock, CheckCircle2, FileText, History, IndianRupee, Link2, Mail, Send } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { OrbitField, type OrbitIcon } from "@/components/marketing/OrbitField";
import { Reveal } from "@/components/marketing/Reveal";

const ORBIT: OrbitIcon[] = [
  { icon: FileText, x: 33, y: 9 },
  { icon: Send, x: 67, y: 9, tone: "mint" },
  { icon: Link2, x: 88, y: 32 },
  { icon: IndianRupee, x: 92, y: 64, tone: "sun" },
  { icon: CheckCircle2, x: 70, y: 92, tone: "mint" },
  { icon: CalendarClock, x: 30, y: 92 },
  { icon: History, x: 8, y: 64, tone: "sun" },
  { icon: Mail, x: 12, y: 32 },
];

export function LandingCta() {
  return (
    <section aria-labelledby="cta-heading" className="overflow-hidden bg-canvas py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Reveal className="text-center">
          <h2 id="cta-heading" className="headline mx-auto max-w-xl text-3xl text-ink sm:text-[2.5rem]">
            Get the next change signed before you build it
          </h2>
          <OrbitField icons={ORBIT} className="mx-auto mt-6 flex min-h-[20rem] max-w-xl items-center justify-center">
            <div className="reveal-late max-w-[15rem]">
              <p className="text-sm text-ink-3">
                Set up a project, write the change, and send your client one link.
              </p>
              <ButtonLink href="/signup" variant="primary" size="lg" className="mt-5">
                Create your workspace
              </ButtonLink>
            </div>
          </OrbitField>
        </Reveal>
      </div>
    </section>
  );
}
