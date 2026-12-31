"use client";

import React, { useRef } from "react";
import { CtaLink, QuietLink } from "@/components/marketing/CtaLink";
import { Reveal } from "@/components/marketing/Reveal";
import { usePointerVars } from "@/lib/use-pointer-vars";

/** Where the story ends: the whole line signed. */
export function LandingCta() {
  const ref = useRef<HTMLElement>(null);
  usePointerVars(ref);

  return (
    <section ref={ref} aria-labelledby="cta-heading" className="on-stage stage py-24 sm:py-32">
      <div aria-hidden="true" className="beam -z-10" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="signed-off">
          {/* The same three parts as the hero's line, every one of them now solid. */}
          <div aria-hidden="true" className="flex h-3 gap-0.5">
            <span className="signed-off-part block rounded-l-sm bg-chart-baseline" style={{ flex: 10 }} />
            <span className="signed-off-part block bg-chart-approved" style={{ flex: 1, transitionDelay: "300ms" }} />
            <span className="signed-off-part block rounded-r-sm bg-chart-approved" style={{ flex: 2, transitionDelay: "600ms" }} />
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <h2 id="cta-heading" className="headline text-4xl text-ink sm:text-6xl lg:col-span-7">
              Get the Next Change Signed Before You Build It
            </h2>
            <div className="lg:col-span-5">
              <p className="text-base leading-relaxed text-ink-2 sm:text-lg">
                Set up a project, write the change, and send your client one link.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <CtaLink href="/signup">Create Your Workspace</CtaLink>
                <QuietLink href="#workflow-example">Try the Approval Demo</QuietLink>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
