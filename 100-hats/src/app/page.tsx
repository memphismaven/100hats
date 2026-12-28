import Link from "next/link";

const FEATURES = [
  ["Roles", "An inventory of work and personal hats. A hat can be a lens, such as Mom. Choosing a hat is never required."],
  ["Projects and tasks", "A Todoist-style home: inbox at the top, projects below, and filters you can build. Nested tasks, dependencies, next actions, milestones, and bulk entry stay available."],
  ["Stuck mode", "When you are stuck, open work is broken into microbursts of 15 minutes or less, placed on a wheel, and spun so you can pick one or let it pick for you. This ties to Take 15 Min."],
  ["Priorities and views", "Urgent versus important, custom filters, and work or personal views."],
  ["Calendar and focus", "Tasks and events, time blocking, Pomodoro, and time tracking."],
  ["Billable time", "Clients, projects, time entries, and billable or nonbillable time."],
  ["Habits", "Habits, repeats, streaks, and goal links."],
  ["Routines", "Reusable sequences, such as a morning routine or leaving the house. Steps have durations, timers, and status. A run can start on demand, on a schedule, or around waking, and can happen more than once a day. Steps can pause, resume, complete, or skip. A routine guides the doing. A habit tracks whether it happened."],
  ["Notes and data", "Notes, contacts, custom fields, linked items, and note-to-task conversion."],
];

export default function HomePage() {
  return (
    <main id="main" className="mx-auto flex min-h-screen max-w-5xl flex-col gap-10 px-5 py-10">
      <header className="flex flex-col gap-4">
        <p className="text-sm font-semibold tracking-wide text-accent uppercase">
          A branch of Technicalities Inc.
        </p>
        <h1 className="max-w-3xl text-5xl leading-tight font-semibold">100 Hats</h1>
        <p className="max-w-2xl text-xl leading-8 text-muted">
          The personal and professional activity system for managing the many roles people carry.
          Technicalities Inc. works to make technology easier to access, understand, and use.
          Affordable Tech Help and Take 15 Min are the other branches.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/workspace"
            className="rounded-full bg-accent px-5 py-3 text-base font-semibold text-[var(--accent-ink)] no-underline"
          >
            Open the prototype
          </Link>
          <a href="#features" className="rounded-full border border-line px-5 py-3 text-base font-semibold no-underline">
            See the December 19 list
          </a>
        </div>
      </header>

      <section className="rounded-3xl border border-line bg-card p-6">
        <h2 className="text-2xl font-semibold">Start without choosing a hat</h2>
        <p className="mt-3 max-w-3xl text-lg leading-8 text-muted">
          Most role-based tools ask you to pick a hat before anything else. 100 Hats does not.
          You can capture an inbox item, open a project, and nest tasks with no role selected.
          Your hats stay in an inventory. You can look through one hat when you want, for
          example show me my hat as a mom, and the default view stays everything.
          The to-do home puts the inbox first, lists projects under it, and lets you build filters.
          If you get stuck, Stuck mode turns the work into 15-minute microbursts on a wheel.
        </p>
      </section>

      <section id="features" className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Prototype scope</h2>
        <p className="max-w-3xl text-muted">
          The shared source of truth for this build is the December 19 feature list in the
          100 Hats Slack channel. That list is prototype scope, not a shipped-feature list.
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {FEATURES.map(([title, detail]) => (
            <li key={title} className="rounded-2xl border border-line bg-card p-4">
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-muted">{detail}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
