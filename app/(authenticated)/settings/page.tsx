import React from "react";
import { Metadata } from "next";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Building, CreditCard, ShieldCheck, Info } from "lucide-react";
import { SettingsNav } from "./SettingsNav";
import { WorkspaceNameForm } from "./WorkspaceNameForm";

export const metadata: Metadata = {
  title: "Settings - ScopeGuard",
  description: "Manage agency workspace settings and configuration.",
};

export default async function SettingsPage() {
  const { workspace, role } = await getWorkspaceContextOrRedirect();
  const isOwner = role === "owner";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace Settings"
        description="Configure your agency profile, team access, and subscription configuration."
      />

      <SettingsNav />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workspace Identity */}
        <Card>
          <CardHeader>
            <CardTitle as="h2" className="text-sm font-semibold flex items-center gap-2 text-ink">
              <Building aria-hidden="true" className="w-4 h-4 text-brand" />
              Agency Details
            </CardTitle>
            <CardDescription className="text-xs text-ink-2">
              Identifier slug: <code className="bg-surface-2 px-1 py-0.5 rounded text-ink-2 font-mono">{workspace.slug}</code>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <WorkspaceNameForm
              initialName={workspace.name}
              isOwner={isOwner}
            />
          </CardContent>
        </Card>

        {/* Subscription / Plan - Display metadata only */}
        <Card>
          <CardHeader>
            <CardTitle as="h2" className="text-sm font-semibold flex items-center justify-between text-ink">
              <span className="flex items-center gap-2">
                <CreditCard aria-hidden="true" className="w-4 h-4 text-brand" />
                Subscription Plan
              </span>
              <Badge variant="info">
                {workspace.plan.toUpperCase()}
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs text-ink-2">
              Account billing and workspace tier metadata.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-ink-2">
            <div className="p-3.5 rounded-lg bg-warning-soft border border-warning/25 text-warning-ink flex items-start gap-2.5">
              <Info aria-hidden="true" className="w-4 h-4 flex-shrink-0 mt-0.5 text-warning-ink" />
              <div>
                <p className="font-semibold text-warning-ink">Display metadata only</p>
                <p className="mt-0.5 text-xs leading-relaxed text-warning-ink">
                  No payment gateway or billing connection is active in this release. All features are fully unlocked for demonstration.
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-divider pt-3">
              <div className="flex justify-between py-1">
                <span className="text-ink-2">Current Tier</span>
                <span className="font-semibold text-ink capitalize">{workspace.plan} Tier</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-ink-2">Payment Status</span>
                <span className="font-medium text-ink-2">Not Connected</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-ink-2">Workspace Created</span>
                <span className="text-ink-2">
                  {new Date(workspace.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security & Access */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle as="h2" className="text-sm font-semibold flex items-center gap-2 text-ink">
              <ShieldCheck aria-hidden="true" className="w-4 h-4 text-success" />
              Access Boundaries & Security
            </CardTitle>
            <CardDescription className="text-xs text-ink-2">
              Hardened permissions enforced by the database and server data layer.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-ink-2">
            <div className="p-3 rounded-lg bg-surface-2/60 border border-line/80">
              <p className="font-semibold text-ink">Row-Level Security (RLS)</p>
              <p className="mt-1 text-ink-2 leading-relaxed">
                Default-deny policy enforced on all database tables. Authenticated users can only read or write within their workspace.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-surface-2/60 border border-line/80">
              <p className="font-semibold text-ink">Role-Based Guarding</p>
              <p className="mt-1 text-ink-2 leading-relaxed">
                All server actions strictly verify caller roles (`owner`, `manager`, `member`) through server session cookies.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-surface-2/60 border border-line/80">
              <p className="font-semibold text-ink">Cryptographic Tokens</p>
              <p className="mt-1 text-ink-2 leading-relaxed">
                Approval tokens use SHA-256 cryptographic hashes and automatically expire after 14 days with atomic decision locks.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
