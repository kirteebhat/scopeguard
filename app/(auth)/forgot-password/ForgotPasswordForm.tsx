"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { forgotPasswordAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormField } from "@/components/ui/FormField";
import { Mail, MailCheck, AlertCircle, ArrowLeft } from "lucide-react";

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(forgotPasswordAction, null);

  if (state?.success && state?.message) {
    return (
      <div className="text-center space-y-5 enter">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand border border-brand/25">
          <MailCheck aria-hidden="true" className="h-7 w-7" />
        </div>

        <div>
          <h1 className="headline text-2xl text-ink">
            Check your email
          </h1>
          <p className="mt-2 text-xs text-ink-2 leading-relaxed">
            {state.message}
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center w-full px-4 py-2.5 text-sm font-medium rounded-full text-ink border border-line bg-surface hover:border-line-strong hover:bg-surface-2 transition-colors"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div>
        <h1 className="headline text-2xl text-ink">
          Reset your password
        </h1>
        <p className="mt-2 text-sm text-ink-3">
          Enter your email address and we will send you instructions to reset your password.
        </p>
      </div>

      {/* Error Alert Banner */}
      {state?.message && !state?.success && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-danger-soft border border-danger/25 text-danger-ink text-xs flex items-start gap-2.5 enter"
        >
          <AlertCircle aria-hidden="true" className="w-4 h-4 text-danger shrink-0 mt-0.5" />
          <span className="leading-relaxed">{state.message}</span>
        </div>
      )}

      {/* Email Field */}
      <FormField
        label="Email address"
        htmlFor="email"
        required
        error={state?.fieldErrors?.email?.[0]}
      >
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="founder@agency.com"
          required
          disabled={isPending}
          prefixElement={<Mail aria-hidden="true" className="w-4 h-4 text-ink-2" />}
          hasError={!!state?.fieldErrors?.email?.[0]}
        />
      </FormField>

      {/* Submit Button */}
      <Button
        type="submit"
        variant="primary"
        className="w-full"
        isLoading={isPending}
        disabled={isPending}
      >
        {isPending ? "Sending instructions…" : "Send reset instructions"}
      </Button>

      {/* Back to sign in link */}
      <div className="pt-2 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 hover:text-ink transition-colors focus-visible:underline"
        >
          <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </div>
    </form>
  );
}
