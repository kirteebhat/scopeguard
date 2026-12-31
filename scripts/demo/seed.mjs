// Loads the demo dataset into the LOCAL Supabase stack.
//
// It goes through the same doors the app uses: Supabase Auth's admin API for accounts, the signed-in
// user's client (so Row-Level Security applies) for projects, deliverables and drafts, and the app's
// own database functions for publishing, invitations and client decisions.

import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { assertLocalStack } from "./guard.mjs";

// Local-only credentials. They are useless anywhere else: this script refuses to run against
// anything but 127.0.0.1 / localhost.
// LOCAL DEMO ONLY. This password is public: never use it for an account on a hosted project.
export const DEMO_PASSWORD = "ScopeGuardDemo@2026!";
export const DEMO_USERS = [
  { key: "owner", role: "owner", email: "demo@scopeguard.local", fullName: "Priya Raman" },
  { key: "manager", role: "manager", email: "manager@scopeguard.local", fullName: "Marcus Lee" },
  { key: "member", role: "member", email: "member@scopeguard.local", fullName: "Sofia Alvarez" },
];
export const WORKSPACE_NAME = "Northstar Studio";

const NO_SESSION = { auth: { persistSession: false, autoRefreshToken: false } };

/** Calendar date `offset` days from today, as YYYY-MM-DD. */
const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
/** Timestamp `offset` days from now. */
const at = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString();

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
const newTokenHash = () => sha256(crypto.randomBytes(32).toString("base64url"));
const roundedHourlyCost = (hours, rateMinor) => Math.round(hours * rateMinor);

async function must(label, promise) {
  const { data, error } = await promise;
  if (error) throw new Error(`${label}: ${error.message}`);
  return data;
}

// Money is in integer minor units (cents, paise, pence).
const PROJECTS = [
  {
    key: "web",
    name: "Harbor & Co. Website Redesign",
    client: "Harbor & Co.",
    contact: ["Dana Whitfield", "dana@harbor.example"],
    currency: "USD",
    budget: 4_800_000,
    rate: 15_000,
    start: -75,
    deadline: 45,
    status: "active",
    deliverables: [
      ["Discovery and sitemap", "completed"],
      ["Design system and page templates", "completed"],
      ["CMS build", "in_progress"],
      ["Content migration", "pending"],
    ],
  },
  {
    key: "app",
    name: "Kirana Mobile App",
    client: "Kirana Retail Pvt Ltd",
    contact: ["Arjun Mehta", "arjun@kirana.example"],
    currency: "INR",
    budget: 180_000_000,
    rate: 250_000,
    start: -50,
    deadline: 70,
    status: "active",
    deliverables: [
      ["UX flows", "completed"],
      ["Android app", "in_progress"],
      ["iOS app", "pending"],
      ["Payments integration", "pending"],
    ],
  },
  {
    key: "portal",
    name: "Lumen Brand Portal",
    client: "Lumen Energie GmbH",
    contact: ["Jonas Weber", "jonas@lumen.example"],
    currency: "EUR",
    budget: 3_200_000,
    rate: 13_500,
    start: -30,
    deadline: 60,
    status: "active",
    deliverables: [
      ["Asset library", "in_progress"],
      ["Partner sign-in", "pending"],
      ["Download analytics", "cancelled"],
    ],
  },
  {
    key: "site",
    name: "Fernhill Marketing Site",
    client: "Fernhill Health",
    contact: ["Amara Okafor", "amara@fernhill.example"],
    currency: "GBP",
    budget: 1_450_000,
    rate: 11_000,
    start: -120,
    deadline: -10,
    status: "completed",
    deliverables: [
      ["Campaign landing pages", "completed"],
      ["Launch checklist", "completed"],
    ],
  },
];

// `outcome` is where the request ends up. `firstHours` marks a request that was revised once.
const CHANGE_REQUESTS = [
  {
    project: "web", by: "manager", outcome: "approved", age: -40, extend: 60, deliverable: "CMS build",
    title: "Online booking flow",
    description: "Add appointment booking with calendar availability and email confirmations.",
    reason: "Requested at the design review so visitors can book without calling.",
    hours: 40, internal: "Contractor cost is about $95/hr; margin is fine.",
    decidedBy: "Dana Whitfield",
  },
  {
    project: "web", by: "manager", outcome: "pending_approval", age: -6, extend: 75, deliverable: "Content migration",
    title: "Spanish language version",
    description: "Translate templates and add a language switcher for all public pages.",
    reason: "Harbor is opening a second location.",
    fixed: 420_000,
  },
  {
    project: "web", by: "owner", outcome: "rejected", age: -25, extend: 55,
    title: "Animated hero video",
    description: "Produce a 30-second motion piece for the home page.",
    reason: "Raised by the client's marketing team.",
    fixed: 250_000, decidedBy: "Dana Whitfield",
  },
  {
    project: "app", by: "owner", outcome: "approved", age: -20, extend: 90, deliverable: "Payments integration",
    title: "UPI AutoPay subscriptions",
    description: "Recurring payments with UPI AutoPay, including mandate management.",
    reason: "Kirana is launching a monthly delivery plan.",
    hours: 60, firstHours: 48, decidedBy: "Arjun Mehta",
  },
  {
    project: "app", by: "manager", outcome: "pending_approval", age: -4, extend: 85, deliverable: "Android app",
    title: "Offline cart",
    description: "Keep the cart usable without a connection and sync it when back online.",
    reason: "Field testing showed patchy coverage inside stores.",
    hours: 32,
  },
  {
    project: "app", by: "member", outcome: "draft", age: -2, extend: 100,
    title: "Loyalty points",
    description: "Earn and redeem points at checkout.",
    reason: "Mentioned on the weekly call; not scoped yet.",
    fixed: 22_000_000, internal: "Check the rules engine estimate with Marcus before sending.",
  },
  {
    project: "portal", by: "manager", outcome: "approved", age: -18, extend: 80, deliverable: "Partner sign-in",
    title: "Single sign-on for partners",
    description: "Connect partner sign-in to Lumen's identity provider.",
    reason: "Lumen IT requires central account management.",
    fixed: 580_000, decidedBy: "Jonas Weber",
  },
  {
    project: "portal", by: "owner", outcome: "pending_approval", age: -3, extend: 75, deliverable: "Asset library",
    title: "German and French asset tags",
    description: "Localise categories, tags and search in the asset library.",
    reason: "Partners in France start using the portal next quarter.",
    hours: 24,
  },
  {
    project: "portal", by: "owner", outcome: "withdrawn", age: -15, extend: 90,
    title: "Real-time usage dashboard",
    description: "Live charts of asset downloads by partner.",
    reason: "Early idea, later dropped by the client.",
    fixed: 750_000,
  },
  {
    project: "site", by: "manager", outcome: "approved", age: -60, extend: -5, deliverable: "Campaign landing pages",
    title: "Extra campaign landing page",
    description: "One more landing page for the winter campaign.",
    reason: "Added a second audience segment.",
    hours: 12, decidedBy: "Amara Okafor",
  },
  {
    project: "site", by: "manager", outcome: "draft", age: -8, extend: 20,
    title: "Post-launch SEO audit",
    description: "Technical and content audit six weeks after launch.",
    reason: "Optional follow-up work.",
    fixed: 90_000,
  },
];

async function ensureUsers(admin, stack) {
  const { users } = await must("list users", admin.auth.admin.listUsers({ page: 1, perPage: 1000 }));
  const people = {};
  for (const spec of DEMO_USERS) {
    const attributes = {
      password: DEMO_PASSWORD,
      email_confirm: true, // confirmed by the admin: no verification email is involved
      user_metadata: { full_name: spec.fullName, default_workspace_name: WORKSPACE_NAME },
    };
    const existing = users.find((u) => u.email?.toLowerCase() === spec.email);
    const { user } = existing
      ? await must(`update ${spec.email}`, admin.auth.admin.updateUserById(existing.id, attributes))
      : await must(`create ${spec.email}`, admin.auth.admin.createUser({ email: spec.email, ...attributes }));

    // The on_auth_user_created trigger creates the profile; check it rather than inserting a second one.
    await must(`profile for ${spec.email}`, admin.from("profiles").select("id").eq("id", user.id).single());

    const client = createClient(stack.apiUrl, stack.anonKey, NO_SESSION);
    await must(`sign in as ${spec.email}`, client.auth.signInWithPassword({ email: spec.email, password: DEMO_PASSWORD }));
    people[spec.key] = { ...spec, id: user.id, client };
  }
  return people;
}

async function findDemoWorkspace(owner) {
  const rows = await must(
    "read the owner's memberships",
    owner.client.from("workspace_members").select("workspaces(id, name)").eq("user_id", owner.id)
  );
  return rows.map((row) => row.workspaces).find((w) => w?.name === WORKSPACE_NAME) ?? null;
}

export async function seed(stack, log = console.log) {
  assertLocalStack(stack);
  const admin = createClient(stack.apiUrl, stack.serviceRoleKey, NO_SESSION);
  const people = await ensureUsers(admin, stack);
  const { owner, manager, member } = people;
  log("Accounts ready: owner, manager, member (confirmed, password sign-in checked).");

  const existing = await findDemoWorkspace(owner);
  if (existing) {
    const projects = await must("read projects", admin.from("projects").select("id").eq("workspace_id", existing.id));
    const requests = await must(
      "read change requests",
      admin.from("change_requests").select("id").in("project_id", projects.map((p) => p.id))
    );
    if (projects.length >= PROJECTS.length && requests.length >= CHANGE_REQUESTS.length) {
      log(`Demo data is already there (${projects.length} projects, ${requests.length} change requests). Nothing added.`);
      log("To restore the original data set, run: npm run demo:reset");
      return;
    }
    throw new Error("The demo workspace exists but is incomplete. Run: npm run demo:reset");
  }

  const workspace = await must("create workspace", owner.client.rpc("create_workspace", { name: WORKSPACE_NAME }));

  // Team members join through the invitation functions, as a real invitee would.
  for (const invitee of [manager, member]) {
    const tokenHash = newTokenHash();
    await must(
      `invite ${invitee.email}`,
      owner.client.rpc("create_invitation", {
        p_workspace_id: workspace.id,
        p_email: invitee.email,
        p_role: invitee.role,
        p_token_hash: tokenHash,
      })
    );
    await must(`accept invitation for ${invitee.email}`, invitee.client.rpc("accept_invitation", { p_token_hash: tokenHash }));
  }

  // Activity rows are written by the server with the service role, exactly as the app does it.
  const logActivity = (actor, entityType, entityId, action, metadata, daysAgo) =>
    must(
      `log ${action}`,
      admin.from("activity_logs").insert({
        workspace_id: workspace.id,
        actor_type: "user",
        actor_id: actor.id,
        actor_name: actor.fullName,
        entity_type: entityType,
        entity_id: entityId,
        action,
        metadata,
        created_at: at(daysAgo),
      })
    );

  const projects = {};
  for (const spec of PROJECTS) {
    const project = await must(
      `create project ${spec.name}`,
      owner.client
        .from("projects")
        .insert({
          workspace_id: workspace.id,
          name: spec.name,
          client_name: spec.client,
          client_contact_name: spec.contact[0],
          client_contact_email: spec.contact[1],
          currency: spec.currency,
          budget_minor: spec.budget,
          hourly_rate_minor: spec.rate,
          start_date: day(spec.start),
          original_deadline: day(spec.deadline),
          status: spec.status,
          created_by: owner.id,
          created_at: at(spec.start),
        })
        .select("id")
        .single()
    );
    await logActivity(owner, "project", project.id, "project_created", {
      projectName: spec.name, clientName: spec.client, currency: spec.currency, budgetMinor: spec.budget,
    }, spec.start);

    const rows = await must(
      `add deliverables to ${spec.name}`,
      manager.client
        .from("deliverables")
        .insert(spec.deliverables.map(([title, status]) => ({ project_id: project.id, title, status, created_at: at(spec.start) })))
        .select("id, title")
    );
    projects[spec.key] = { ...spec, id: project.id, deliverableIds: Object.fromEntries(rows.map((d) => [d.title, d.id])) };
  }

  const publisher = (actor) => (actor.role === "member" ? manager : actor);
  const publish = async (actor, requestId) => {
    const tokenHash = newTokenHash();
    await must(
      "publish",
      publisher(actor).client.rpc("publish_change_request", {
        p_request_id: requestId,
        p_token_hash: tokenHash,
        p_expires_at: at(14),
      })
    );
    return tokenHash;
  };

  for (const spec of CHANGE_REQUESTS) {
    const project = projects[spec.project];
    const author = people[spec.by];
    const pricing = spec.fixed ? "fixed" : "hourly";
    const price = (hours) => (spec.fixed ? spec.fixed : roundedHourlyCost(hours, project.rate));
    const startingHours = spec.firstHours ?? spec.hours;

    const request = await must(
      `draft "${spec.title}"`,
      author.client
        .from("change_requests")
        .insert({
          project_id: project.id,
          title: spec.title,
          description: spec.description,
          reason: spec.reason,
          internal_notes: spec.internal ?? null,
          affected_deliverable_id: spec.deliverable ? project.deliverableIds[spec.deliverable] : null,
          pricing_method: pricing,
          estimated_hours: spec.fixed ? 0 : startingHours,
          hourly_rate_minor: spec.fixed ? 0 : project.rate,
          cost_minor: price(startingHours),
          proposed_deadline: day(spec.extend),
          status: "draft",
          created_by: author.id,
          created_at: at(spec.age),
        })
        .select("id")
        .single()
    );
    await logActivity(author, "change_request", request.id, "change_request_created", {
      projectId: project.id, title: spec.title, pricingMethod: pricing, costMinor: price(startingHours), currency: project.currency,
    }, spec.age);

    if (spec.outcome === "draft") continue;
    let tokenHash = await publish(author, request.id);

    if (spec.firstHours) {
      await must("revise", publisher(author).client.rpc("revise_change_request", { p_request_id: request.id }));
      await must(
        "edit the revised draft",
        publisher(author).client
          .from("change_requests")
          .update({ estimated_hours: spec.hours, cost_minor: price(spec.hours) })
          .eq("id", request.id)
          .select("id")
          .single()
      );
      tokenHash = await publish(author, request.id);
    }

    if (spec.outcome === "withdrawn") {
      await must("withdraw", publisher(author).client.rpc("withdraw_change_request", { p_request_id: request.id }));
    } else if (spec.outcome === "approved" || spec.outcome === "rejected") {
      // The client has no account; the app records their decision with the service role.
      const result = await must(
        "record the client's decision",
        admin.rpc("submit_decision", {
          p_token_hash: tokenHash,
          p_decision: spec.outcome,
          p_actor_name: spec.decidedBy,
          p_audit_meta: { source: "demo-seed" },
        })
      );
      if (!result.success) throw new Error(`decision on "${spec.title}": ${result.message}`);
    }
  }

  log(`Loaded workspace "${WORKSPACE_NAME}": ${PROJECTS.length} projects, ${CHANGE_REQUESTS.length} change requests.`);
}
