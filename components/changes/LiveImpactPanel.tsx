"use client";

import React from "react";
import { motion } from "motion/react";
import { formatMinorToCurrency } from "@/lib/domain/money";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Calculator, TrendingUp, Calendar, AlertCircle } from "lucide-react";

interface LiveImpactPanelProps {
  pricingMethod: "hourly" | "fixed";
  hours: number;
  rateMinor: number;
  fixedCostMinor: number;
  costMinor: number;
  currency: string;
  originalBudgetMinor: number;
  approvedExtraMinor: number;
  originalDeadline: string;
  proposedDeadline: string | null;
  deltaDays: number;
}

export function LiveImpactPanel({
  pricingMethod,
  hours,
  rateMinor,
  costMinor,
  currency,
  originalBudgetMinor,
  approvedExtraMinor,
  originalDeadline,
  proposedDeadline,
  deltaDays,
}: LiveImpactPanelProps) {
  const currentTotalMinor = originalBudgetMinor + approvedExtraMinor;
  const estimatedNewTotalMinor = currentTotalMinor + costMinor;

  const formattedRate = formatMinorToCurrency(rateMinor, currency);
  const formattedCost = formatMinorToCurrency(costMinor, currency);
  const formattedCurrentTotal = formatMinorToCurrency(currentTotalMinor, currency);
  const formattedNewTotal = formatMinorToCurrency(estimatedNewTotalMinor, currency);

  const formulaText =
    pricingMethod === "hourly"
      ? `${hours} h × ${formattedRate} = ${formattedCost}`
      : `Fixed scope charge = ${formattedCost}`;

  return (
    <Card className="border-brand/40" id="liveImpactPanel">
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-brand" aria-hidden="true" />
            Live Impact Analysis
          </CardTitle>
          <Badge variant="warning">Estimate (Unapproved)</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Transparent Formula Display */}
        <div>
          <span className="block text-xs font-semibold text-ink-3">Pricing Calculation</span>
          <p className="mt-1 break-words font-display text-lg font-bold tabular-nums text-brand-ink" id="impactFormulaDisplay">
            <motion.span
              key={formulaText}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="inline-block"
            >
              {formulaText}
            </motion.span>
          </p>
          <p className="mt-1 text-xs text-ink-3">
            Calculated with deterministic half-up rounding in integer minor units.
          </p>
        </div>

        {/* Budget Impact */}
        <div className="border-t border-divider pt-4 text-sm">
          <p className="mb-2 flex items-center gap-1.5 font-semibold text-ink">
            <TrendingUp className="w-4 h-4 text-success" aria-hidden="true" />
            Budget Effect
          </p>
          <dl className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-2">Current Project Total:</dt>
              <dd className="font-semibold tabular-nums text-ink">{formattedCurrentTotal}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-2">Proposed Addition:</dt>
              <dd className="font-semibold tabular-nums text-brand-ink">+{formattedCost}</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-divider pt-2">
              <dt className="font-bold text-ink">Estimated Revised Total:</dt>
              <dd className="ml-auto font-display text-2xl font-extrabold tabular-nums text-ink">{formattedNewTotal}</dd>
            </div>
          </dl>
        </div>

        {/* Timeline Impact */}
        <div className="border-t border-divider pt-4 text-sm">
          <p className="mb-2 flex items-center gap-1.5 font-semibold text-ink">
            <Calendar className="w-4 h-4 text-warning" aria-hidden="true" />
            Timeline Effect
          </p>
          <dl className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-2">Baseline Deadline:</dt>
              <dd className="font-semibold tabular-nums text-ink">{originalDeadline}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-2">Proposed Milestone:</dt>
              <dd className="font-semibold tabular-nums text-ink">{proposedDeadline || originalDeadline}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-2">Schedule Shift:</dt>
              <dd
                className={
                  deltaDays > 0
                    ? "rounded-md border border-warning/30 bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-ink"
                    : "text-ink-2"
                }
                id="impactDeltaDaysDisplay"
              >
                {deltaDays > 0 ? `+${deltaDays} calendar days` : "No schedule change"}
              </dd>
            </div>
          </dl>
        </div>

        {/* Legal / Operational Notice */}
        <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft/70 p-3 text-xs text-warning-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Uncommitted Baseline:</strong> This calculation is for agency review and client proposal generation. Official project contract totals will only shift once approved by the client.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
