import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getInvitationByToken } from "@/lib/data/invitations";
import { InviteAcceptView } from "./InviteAcceptView";
import { PublicShell } from "@/components/layout/PublicShell";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Workspace Invitation - ScopeGuard",
  description: "Accept your invitation to collaborate on ScopeGuard.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  referrer: "no-referrer",
};

interface InviteTokenPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function InviteTokenPage({ params }: InviteTokenPageProps) {
  const { token } = await params;

  // Check authenticated session if available
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Resolve invitation details securely on server
  const invitation = await getInvitationByToken(token);

  const currentUser = user && user.email ? { id: user.id, email: user.email } : null;

  return (
    <PublicShell>
      <InviteAcceptView token={token} invitation={invitation} currentUser={currentUser} />
    </PublicShell>
  );
}
