"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";

export type ToastVariant = "default" | "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastContextType {
  toast: (options: Omit<ToastItem, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const shouldReduceMotion = useReducedMotion();

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({
      title,
      description,
      variant = "default",
      duration = 4000,
    }: Omit<ToastItem, "id">) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastItem = { id, title, description, variant, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          dismiss(id);
        }, duration);
      }
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      {/* Toast viewport */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-0 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 pointer-events-none sm:right-4 sm:px-0"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const variantClasses = {
              default: "border-line",
              success: "border-success/40",
              error: "border-danger/40",
              warning: "border-warning/40",
              info: "border-brand/40",
            };

            const icon = () => {
              const cls = "w-4 h-4 shrink-0 mt-0.5";
              switch (t.variant) {
                case "success":
                  return <CheckCircle2 aria-hidden="true" className={cn(cls, "text-success-ink")} />;
                case "error":
                  return <AlertCircle aria-hidden="true" className={cn(cls, "text-danger-ink")} />;
                case "warning":
                  return <AlertTriangle aria-hidden="true" className={cn(cls, "text-warning-ink")} />;
                case "info":
                  return <Info aria-hidden="true" className={cn(cls, "text-brand-ink")} />;
                default:
                  return null;
              }
            };

            return (
              <motion.div
                key={t.id}
                role={t.variant === "error" ? "alert" : "status"}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 16, scale: 0.95 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, scale: 0.95 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.2, ease: "easeOut" }
                }
                className={cn(
                  "relative overflow-hidden pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border bg-elevated text-ink shadow-pop",
                  variantClasses[t.variant || "default"]
                )}
              >
                {icon()}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-tight">{t.title}</p>
                  {t.description && (
                    <p className="mt-1 text-xs text-ink-2 leading-normal">{t.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="rounded-md p-1.5 text-ink-3 hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <X aria-hidden="true" className="w-3.5 h-3.5" />
                </button>

                {/* Animated progress bar countdown */}
                {t.duration && t.duration > 0 && !shouldReduceMotion && (
                  <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: t.duration / 1000, ease: "linear" }}
                    className="absolute bottom-0 left-0 h-0.5 bg-brand/50"
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
