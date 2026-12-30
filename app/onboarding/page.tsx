import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAuthUser } from "@/lib/data/auth-context";
import { createServiceRoleClient } from "@/lib/supabase/service";
import { UnauthorizedError } from "@/lib/data/errors";
import { PublicShell } from "@/components/layout/PublicShell";
import { OnboardingForm } from "./OnboardingForm";

export const metadata: Metadata = {
  title: "Create Workspace - ScopeGuard",
  description: "Set up your agency workspace on ScopeGuard.",
};

export default async function OnboardingPage() {
  let user;

  try {
    const authData = await requireAuthUser();
    user = authData.user;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login?next=/onboarding");
    }
    throw error;
  }

  // Check if user already belongs to a workspace
  const adminClient = createServiceRoleClient();
  const { data: member } = await adminClient
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (member) {
    redirect("/dashboard");
  }

  return (
    <PublicShell className="max-w-md space-y-6">
      <div className="panel px-6 py-8 shadow-lift sm:px-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Welcome to ScopeGuard
        </h1>
        <p className="mt-2 text-sm text-ink-2">
          Create your agency workspace to start managing client project scopes, change requests, and
          approval records.
        </p>
        <div className="mt-6">
          <OnboardingForm />
        </div>
      </div>

      <p className="break-words text-center text-sm text-ink-2">
        Signed in as <span className="font-semibold text-ink">{user.email}</span>
      </p>
    </PublicShell>
  );
}
