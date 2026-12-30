"use client";

import React from "react";
import { Check, Clock, CheckCircle2, XCircle, Ban, FileEdit } from "lucide-react";

export type ChangeRequestStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "withdrawn";

interface ChangeRequestStatusStepperProps {
  status: ChangeRequestStatus;
  currentVersion?: number | null;
  decidedAt?: string | null;
  decidedByActor?: string | null;
  className?: string;
}

interface StepInfo {
  id: string;
  number: number;
  label: string;
  sublabel: string;
  state: "completed" | "current" | "upcoming";
  tone?: "default" | "success" | "danger" | "neutral";
  icon?: React.ReactNode;
}

export function ChangeRequestStatusStepper({
  status,
  currentVersion = 1,
  decidedAt: _decidedAt,
  decidedByActor,
  className = "",
}: ChangeRequestStatusStepperProps) {
  // Determine the 3 steps based on the current status
  const isDraft = status === "draft";
  const isPending = status === "pending_approval";
  const isApproved = status === "approved";
  const isRejected = status === "rejected";
  const isWithdrawn = status === "withdrawn";
  const isDecided = isApproved || isRejected || isWithdrawn;

  const steps: StepInfo[] = [
    {
      id: "draft",
      number: 1,
      label: "Scope Draft",
      sublabel: isDraft ? "Editing in progress" : `Draft authored (v${currentVersion})`,
      state: isDraft ? "current" : "completed",
      icon: isDraft ? <FileEdit aria-hidden="true" className="w-3.5 h-3.5" /> : <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.5]" />,
    },
    {
      id: "pending",
      number: 2,
      label: "Client Review",
      sublabel: isPending
        ? "Active link awaiting sign-off"
        : isDecided
        ? "Review concluded"
        : "Locked on publish",
      state: isPending ? "current" : isDecided ? "completed" : "upcoming",
      icon: isPending ? (
        <Clock aria-hidden="true" className="w-3.5 h-3.5" />
      ) : isDecided ? (
        <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.5]" />
      ) : undefined,
    },
    {
      id: "decision",
      number: 3,
      label: isApproved
        ? "Approved"
        : isRejected
        ? "Rejected"
        : isWithdrawn
        ? "Withdrawn"
        : "Decision",
      sublabel: isApproved
        ? decidedByActor
          ? `Signed off by ${decidedByActor}`
          : "Scope locked into contract"
        : isRejected
        ? "Proposal declined"
        : isWithdrawn
        ? "Cancelled by agency"
        : "Awaiting final outcome",
      state: isDecided ? "current" : "upcoming",
      tone: isApproved ? "success" : isRejected ? "danger" : isWithdrawn ? "neutral" : "default",
      icon: isApproved ? (
        <CheckCircle2 aria-hidden="true" className="w-4 h-4 stroke-[2.5]" />
      ) : isRejected ? (
        <XCircle aria-hidden="true" className="w-4 h-4 stroke-[2.5]" />
      ) : isWithdrawn ? (
        <Ban aria-hidden="true" className="w-4 h-4" />
      ) : undefined,
    },
  ];

  return (
    <nav
      aria-label="Change request progress"
      className={`w-full bg-surface rounded-2xl border border-line/80 p-4 sm:p-5 shadow-2xs ${className}`}
    >
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-2 relative">
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          const nextStep = steps[idx + 1];
          const isConnectorFilled =
            step.state === "completed" && (nextStep?.state === "completed" || nextStep?.state === "current");

          return (
            <li
              key={step.id}
              className="relative flex items-center md:flex-col md:items-start"
              aria-current={step.state === "current" ? "step" : undefined}
            >
              {/* Vertical connector line for mobile */}
              {!isLast && (
                <div
                  className="md:hidden absolute left-4 top-8 h-full w-0.5 -ml-px bg-line z-0"
                  aria-hidden="true"
                >
                  {isConnectorFilled && <div className="h-full w-full bg-brand" />}
                </div>
              )}

              <div className="relative z-10 flex shrink-0 items-center md:w-full md:shrink">
                {/* Step Circle Indicator */}
                <div className="relative shrink-0 flex items-center justify-center">
                  <div
                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      step.state === "completed"
                        ? "bg-brand text-on-brand shadow-xs"
                        : step.state === "current"
                        ? step.tone === "success"
                          ? "bg-success text-on-brand ring-4 ring-success/25 shadow-xs"
                          : step.tone === "danger"
                          ? "bg-danger-solid text-on-danger ring-4 ring-danger/25 shadow-xs"
                          : step.tone === "neutral"
                          ? "bg-ink-2 text-surface ring-4 ring-divider shadow-xs"
                          : "bg-brand text-on-brand ring-4 ring-brand/25 shadow-xs"
                        : "bg-surface-2 border border-line-strong/70 text-ink-2"
                    }`}
                  >
                    {step.icon || step.number}
                  </div>
                </div>

                {/* Horizontal Connector Line for Desktop */}
                {!isLast && (
                  <div className="hidden md:block flex-1 h-0.5 mx-3 bg-line relative overflow-hidden rounded-full">
                    {isConnectorFilled && <div className="grow-x absolute inset-0 bg-brand" />}
                  </div>
                )}
              </div>

              {/* Step Labels */}
              <div className="ml-3 md:ml-0 md:mt-2.5 min-w-0">
                <span
                  className={`block text-xs font-bold tracking-tight ${
                    step.state === "current"
                      ? step.tone === "success"
                        ? "text-success-ink"
                        : step.tone === "danger"
                        ? "text-danger-ink"
                        : step.tone === "neutral"
                        ? "text-ink"
                        : "text-brand-ink"
                      : step.state === "completed"
                      ? "text-ink"
                      : "text-ink-3"
                  }`}
                >
                  {step.label}
                </span>
                <span className="block break-words text-xs text-ink-2">
                  {step.sublabel}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
