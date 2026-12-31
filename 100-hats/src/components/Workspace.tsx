"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { newId, SAMPLE_LABEL, today } from "@/lib/seed";
import { useHatsStore } from "@/lib/store";
import type { AppState, Item, ItemKind, ViewId } from "@/lib/types";
import { blockedBy, childrenOf, streak, visibleInLens } from "@/lib/view";
import { TodoHome } from "@/components/TodoHome";
import { RoutinesBoard } from "@/components/RoutinesBoard";

const VIEWS: { id: ViewId; label: string }[] = [
  { id: "todo", label: "To-do" },
  { id: "everything", label: "Everything" },
  { id: "inbox", label: "Inbox" },
  { id: "projects", label: "Projects" },
  { id: "hats", label: "Hats" },
  { id: "priorities", label: "Priorities" },
  { id: "calendar", label: "Calendar" },
  { id: "time", label: "Time" },
  { id: "habits", label: "Habits" },
  { id: "routines", label: "Routines" },
  { id: "notes", label: "Notes" },
];

export function Workspace() {
  const { state, update, reset } = useHatsStore();
  const [view, setView] = useState<ViewId>("todo");
  const [lensHatId, setLensHatId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [capture, setCapture] = useState("");
  const [bulk, setBulk] = useState("");
  const [optionalHatId, setOptionalHatId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const lensName = state?.hats.find((hat) => hat.id === lensHatId)?.name ?? null;

  const shown = useMemo(() => {
    if (!state) return [];
    return state.items.filter((item) => {
      if (!visibleInLens(state, item, lensHatId)) return false;
      if (!query.trim()) return true;
      return item.title.toLowerCase().includes(query.trim().toLowerCase());
    });
  }, [state, lensHatId, query]);

  if (!state) {
    return (
      <main id="main" className="p-8">
        Loading the prototype…
      </main>
    );
  }

  const current = state;

  function addCapture(event: FormEvent) {
    event.preventDefault();
    const title = capture.trim();
    if (!title) return;
    update((draft) => ({
      ...draft,
      items: [
        {
          id: newId("item"),
          title,
          kind: "task",
          parentId: null,
          hatIds: optionalHatId ? [optionalHatId] : [],
          done: false,
          urgent: false,
          important: false,
          nextAction: true,
          dependsOn: [],
          inInbox: true,
          notes: "",
          customFields: [],
          linkedIds: [],
          due: "",
        },
        ...draft.items,
      ],
    }));
    setCapture("");
  }

  function addBulk(event: FormEvent) {
    event.preventDefault();
    const lines = bulk
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    update((draft) => ({
      ...draft,
      items: [
        ...lines.map((title) => ({
          id: newId("item"),
          title,
          kind: "task" as const,
          parentId: null,
          hatIds: optionalHatId ? [optionalHatId] : [],
          done: false,
          urgent: false,
          important: false,
          nextAction: false,
          dependsOn: [],
          inInbox: true,
          notes: "",
          customFields: [],
          linkedIds: [],
          due: "",
        })),
        ...draft.items,
      ],
    }));
    setBulk("");
  }

  function patchItem(id: string, patch: Partial<Item>) {
    update((draft) => ({
      ...draft,
      items: draft.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:gap-4 md:px-5 md:py-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-accent">Technicalities Inc.</p>
              <h1 className="text-2xl font-semibold md:text-3xl">100 Hats prototype</h1>
            </div>
            <div className="flex gap-3">
              <Link href="/" className="rounded-full border border-line px-4 py-2 no-underline">
                About
              </Link>
              <button type="button" className="rounded-full border border-line px-4 py-2" onClick={reset}>
                Reset sample
              </button>
            </div>
          </div>
          <p className="text-sm text-muted">{SAMPLE_LABEL} Saved in this browser only.</p>
          <nav aria-label="Prototype sections" className="flex flex-wrap gap-2">
            {VIEWS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={view === item.id}
                className={`rounded-full px-3 py-2 text-sm ${view === item.id ? "bg-ink text-white" : "border border-line bg-paper"}`}
                onClick={() => setView(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 md:gap-6 md:px-5 md:py-6">
        <section className="rounded-3xl border border-line bg-card p-4 md:p-5" aria-labelledby="lens-heading">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="lens-heading" className="text-xl font-semibold">
                Hat lens
              </h2>
              <p className="mt-1 max-w-2xl text-muted">
                Everything stays visible unless you choose a hat lens. A hat is never required.
              </p>
            </div>
            <p className="rounded-full bg-paper px-3 py-2 text-sm font-semibold" aria-live="polite">
              {lensName ? `Viewing through ${lensName}` : "Viewing everything"}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Optional hat lenses">
            <button
              type="button"
              aria-pressed={lensHatId === null}
              className={`rounded-full px-3 py-2 ${lensHatId === null ? "bg-accent text-white" : "border border-line"}`}
              onClick={() => setLensHatId(null)}
            >
              Everything
            </button>
            {current.hats.map((hat) => (
              <button
                key={hat.id}
                type="button"
                aria-pressed={lensHatId === hat.id}
                className={`rounded-full px-3 py-2 ${lensHatId === hat.id ? "bg-accent text-white" : "border border-line"}`}
                onClick={() => setLensHatId(hat.id)}
              >
                {hat.name}
              </button>
            ))}
          </div>
        </section>

        {view === "everything" || view === "inbox" || view === "projects" || view === "priorities" || view === "notes" ? (
          <label className="flex max-w-md flex-col gap-1">
            Custom filter
            <input
              className="rounded-xl border border-line px-3 py-2"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter by title"
            />
          </label>
        ) : null}

        {view === "todo" ? (
          <TodoHome state={current} lensHatId={lensHatId} update={update} onOpen={setSelectedId} />
        ) : null}

        {view === "everything" ? (
          <ItemList
            title="Everything"
            empty="Nothing matches this view."
            items={shown.filter((item) => item.kind !== "note")}
            state={current}
            onOpen={setSelectedId}
            onToggle={(item) => patchItem(item.id, { done: !item.done })}
          />
        ) : null}

        {view === "inbox" ? (
          <ItemList
            title="Inbox"
            empty="The inbox is clear in this view."
            items={shown.filter((item) => item.inInbox)}
            state={current}
            onOpen={setSelectedId}
            onToggle={(item) => patchItem(item.id, { done: !item.done })}
          />
        ) : null}

        {view === "projects" ? (
          <section className="rounded-3xl border border-line bg-card p-5">
            <h2 className="text-xl font-semibold">Projects and tasks</h2>
            <p className="mt-1 text-muted">Nested work stays available with or without a hat.</p>
            <ProjectTree state={current} lensHatId={lensHatId} query={query} onOpen={setSelectedId} />
            <NewProject state={current} optionalHatId={optionalHatId} update={update} />
          </section>
        ) : null}

        {view === "hats" ? <HatsPanel state={current} update={update} onLens={setLensHatId} /> : null}

        {view === "priorities" ? (
          <Priorities items={shown} state={current} onOpen={setSelectedId} />
        ) : null}

        {view === "calendar" ? <CalendarPanel state={current} update={update} lensHatId={lensHatId} /> : null}
        {view === "time" ? <TimePanel state={current} update={update} /> : null}
        {view === "habits" ? <HabitsPanel state={current} update={update} /> : null}
        {view === "routines" ? <RoutinesBoard state={current} update={update} /> : null}
        {view === "notes" ? (
          <NotesPanel
            state={current}
            items={shown.filter((item) => item.kind === "note")}
            update={update}
            onOpen={setSelectedId}
          />
        ) : null}

        <section className="rounded-3xl border border-line bg-card p-5">
          <h2 className="text-xl font-semibold">Capture</h2>
          <p className="mt-1 text-muted">Items land in the inbox. A hat is optional.</p>
          <form className="mt-4 flex flex-col gap-3" onSubmit={addCapture}>
            <label className="flex flex-col gap-1">
              New item
              <input
                className="rounded-xl border border-line px-3 py-2"
                value={capture}
                onChange={(event) => setCapture(event.target.value)}
                placeholder="Call the school, or any other next step"
              />
            </label>
            <label className="flex flex-col gap-1">
              Hat, optional
              <select
                className="rounded-xl border border-line px-3 py-2"
                value={optionalHatId}
                onChange={(event) => setOptionalHatId(event.target.value)}
              >
                <option value="">No hat</option>
                {current.hats.map((hat) => (
                  <option key={hat.id} value={hat.id}>
                    {hat.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="w-fit rounded-full bg-accent px-4 py-2 font-semibold text-white">
              Add to inbox
            </button>
          </form>
          <form className="mt-5 flex flex-col gap-3" onSubmit={addBulk}>
            <label className="flex flex-col gap-1">
              Bulk task entry, one task per line
              <textarea
                className="min-h-24 rounded-xl border border-line px-3 py-2"
                value={bulk}
                onChange={(event) => setBulk(event.target.value)}
              />
            </label>
            <button type="submit" className="w-fit rounded-full border border-line px-4 py-2 font-semibold">
              Add lines to inbox
            </button>
          </form>
        </section>
      </main>

      {selectedId ? (
        <ItemEditor
          state={current}
          item={current.items.find((item) => item.id === selectedId) ?? null}
          onClose={() => setSelectedId(null)}
          onChange={patchItem}
          update={update}
        />
      ) : null}
    </div>
  );
}

function ItemList({
  title,
  empty,
  items,
  state,
  onOpen,
  onToggle,
}: {
  title: string;
  empty: string;
  items: Item[];
  state: AppState;
  onOpen: (id: string) => void;
  onToggle: (item: Item) => void;
}) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      {items.length === 0 ? <p className="mt-3 text-muted">{empty}</p> : null}
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line px-3 py-3">
            <input
              type="checkbox"
              checked={item.done}
              aria-label={`Mark ${item.title} done`}
              onChange={() => onToggle(item)}
            />
            <button type="button" className="text-left font-semibold" onClick={() => onOpen(item.id)}>
              {item.title}
            </button>
            <HatTags state={state} item={item} />
            {item.nextAction ? <span className="text-sm text-muted">Next action</span> : null}
            {blockedBy(state, item).length > 0 ? <span className="text-sm text-accent">Waiting on a dependency</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function HatTags({ state, item }: { state: AppState; item: Item }) {
  if (item.hatIds.length === 0) return <span className="text-sm text-muted">No hat</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {item.hatIds.map((id) => {
        const hat = state.hats.find((candidate) => candidate.id === id);
        return (
          <span key={id} className="rounded-full bg-paper px-2 py-1 text-sm">
            {hat?.name ?? "Hat"}
          </span>
        );
      })}
    </span>
  );
}

function ProjectTree({
  state,
  lensHatId,
  query,
  onOpen,
  parentId = null,
  depth = 0,
}: {
  state: AppState;
  lensHatId: string | null;
  query: string;
  onOpen: (id: string) => void;
  parentId?: string | null;
  depth?: number;
}) {
  const nodes = childrenOf(state, parentId, lensHatId).filter((item) => {
    if (item.inInbox && parentId === null) return false;
    if (!query.trim()) return true;
    return item.title.toLowerCase().includes(query.trim().toLowerCase()) || childrenOf(state, item.id, lensHatId).length > 0;
  });
  if (nodes.length === 0 && depth === 0) return <p className="mt-3 text-muted">No projects in this view.</p>;
  return (
    <ul className={depth === 0 ? "mt-4 flex flex-col gap-2" : "mt-2 ml-5 flex flex-col gap-2 border-l border-line pl-3"}>
      {nodes.map((item) => (
        <li key={item.id}>
          <button type="button" className="text-left" onClick={() => onOpen(item.id)}>
            <span className="font-semibold">{item.title}</span>
            <span className="ml-2 text-sm text-muted">{item.kind}</span>
          </button>
          <HatTags state={state} item={item} />
          <ProjectTree
            state={state}
            lensHatId={lensHatId}
            query={query}
            onOpen={onOpen}
            parentId={item.id}
            depth={depth + 1}
          />
        </li>
      ))}
    </ul>
  );
}

function NewProject({
  state,
  optionalHatId,
  update,
}: {
  state: AppState;
  optionalHatId: string;
  update: (recipe: (current: AppState) => AppState) => void;
}) {
  const [title, setTitle] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    update((draft) => ({
      ...draft,
      items: [
        ...draft.items,
        {
          id: newId("project"),
          title: title.trim(),
          kind: "project",
          parentId: null,
          hatIds: optionalHatId ? [optionalHatId] : [],
          done: false,
          urgent: false,
          important: false,
          nextAction: false,
          dependsOn: [],
          inInbox: false,
          notes: "",
          customFields: [],
          linkedIds: [],
          due: "",
        },
      ],
    }));
    setTitle("");
  }
  return (
    <form className="mt-5 flex flex-wrap gap-2" onSubmit={submit}>
      <label className="flex min-w-60 flex-1 flex-col gap-1">
        New project, hat optional
        <input className="rounded-xl border border-line px-3 py-2" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <button type="submit" className="self-end rounded-full bg-accent px-4 py-2 font-semibold text-white">
        Add project
      </button>
      <p className="w-full text-sm text-muted">
        {optionalHatId
          ? `This project will use ${state.hats.find((hat) => hat.id === optionalHatId)?.name}.`
          : "This project will start with no hat."}
      </p>
    </form>
  );
}

function HatsPanel({
  state,
  update,
  onLens,
}: {
  state: AppState;
  update: (recipe: (current: AppState) => AppState) => void;
  onLens: (id: string | null) => void;
}) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"work" | "personal">("personal");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    update((draft) => ({
      ...draft,
      hats: [...draft.hats, { id: newId("hat"), name: name.trim(), kind }],
    }));
    setName("");
  }
  return (
    <section className="rounded-3xl border border-line bg-card p-5">
      <h2 className="text-xl font-semibold">Hat inventory</h2>
      <p className="mt-1 text-muted">These are the hats you wear. Opening one is a choice, not a requirement.</p>
      <ul className="mt-4 flex flex-col gap-2">
        {state.hats.map((hat) => (
          <li key={hat.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line px-3 py-3">
            <span>
              <strong>{hat.name}</strong> · {hat.kind}
            </span>
            <button type="button" className="rounded-full border border-line px-3 py-1" onClick={() => onLens(hat.id)}>
              Show me my hat as {hat.name}
            </button>
          </li>
        ))}
      </ul>
      <form className="mt-4 flex flex-wrap gap-2" onSubmit={submit}>
        <label className="flex flex-col gap-1">
          Add a hat
          <input className="rounded-xl border border-line px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="flex flex-col gap-1">
          Kind
          <select className="rounded-xl border border-line px-3 py-2" value={kind} onChange={(event) => setKind(event.target.value as "work" | "personal")}>
            <option value="work">Work</option>
            <option value="personal">Personal</option>
          </select>
        </label>
        <button type="submit" className="self-end rounded-full bg-accent px-4 py-2 font-semibold text-white">
          Add hat
        </button>
      </form>
    </section>
  );
}

function Priorities({ items, state, onOpen }: { items: Item[]; state: AppState; onOpen: (id: string) => void }) {
  const groups = [
    ["Urgent and important", items.filter((item) => item.urgent && item.important)],
    ["Important, not urgent", items.filter((item) => !item.urgent && item.important)],
    ["Urgent, not important", items.filter((item) => item.urgent && !item.important)],
    ["Neither", items.filter((item) => !item.urgent && !item.important)],
  ] as const;
  const work = items.filter((item) => item.hatIds.some((id) => state.hats.find((hat) => hat.id === id)?.kind === "work"));
  const personal = items.filter((item) => item.hatIds.some((id) => state.hats.find((hat) => hat.id === id)?.kind === "personal"));
  return (
    <section className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-2">
        {groups.map(([label, group]) => (
          <div key={label} className="rounded-3xl border border-line bg-card p-4">
            <h2 className="font-semibold">{label}</h2>
            <ul className="mt-2 flex flex-col gap-1">
              {group.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => onOpen(item.id)}>
                    {item.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <ViewCard title="Work view" items={work} onOpen={onOpen} note="Optional. Items with no hat stay on Everything." />
        <ViewCard title="Personal view" items={personal} onOpen={onOpen} note="Optional. Items with no hat stay on Everything." />
      </div>
    </section>
  );
}

function ViewCard({
  title,
  items,
  onOpen,
  note,
}: {
  title: string;
  items: Item[];
  onOpen: (id: string) => void;
  note: string;
}) {
  return (
    <div className="rounded-3xl border border-line bg-card p-4">
      <h2 className="font-semibold">{title}</h2>
      <p className="text-sm text-muted">{note}</p>
      <ul className="mt-2">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onOpen(item.id)}>
              {item.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CalendarPanel({
  state,
  update,
  lensHatId,
}: {
  state: AppState;
  update: (recipe: (current: AppState) => AppState) => void;
  lensHatId: string | null;
}) {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const blocks = state.blocks.filter((block) => {
    if (!lensHatId || !block.itemId) return true;
    const item = state.items.find((candidate) => candidate.id === block.itemId);
    return item ? visibleInLens(state, item, lensHatId) : true;
  });

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="rounded-3xl border border-line bg-card p-5">
        <h2 className="text-xl font-semibold">Tasks and events</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {blocks.map((block) => (
            <li key={block.id} className="rounded-2xl border border-line px-3 py-2">
              {block.start} · {block.minutes} min · {block.kind} · {block.title}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-3 rounded-full border border-line px-4 py-2"
          onClick={() =>
            update((draft) => ({
              ...draft,
              blocks: [
                ...draft.blocks,
                {
                  id: newId("block"),
                  title: "Focus block",
                  date: today(),
                  start: "16:00",
                  minutes: 30,
                  itemId: draft.focusItemId,
                  kind: "block",
                },
              ],
            }))
          }
        >
          Add a 30-minute time block
        </button>
      </div>
      <div className="rounded-3xl border border-line bg-card p-5">
        <h2 className="text-xl font-semibold">Pomodoro and time tracking</h2>
        <p className="mt-2 text-3xl font-semibold">
          {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
        </p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="rounded-full bg-accent px-4 py-2 font-semibold text-white"
            onClick={() => {
              setRunning(true);
              const timer = window.setInterval(() => {
                setSeconds((value) => {
                  if (value <= 1) {
                    window.clearInterval(timer);
                    setRunning(false);
                    return 0;
                  }
                  return value - 1;
                });
              }, 1000);
            }}
            disabled={running}
          >
            Start 25 minutes
          </button>
          <button
            type="button"
            className="rounded-full border border-line px-4 py-2"
            onClick={() => {
              update((draft) => ({
                ...draft,
                timeEntries: [
                  {
                    id: newId("time"),
                    clientId: null,
                    projectId: null,
                    taskId: draft.focusItemId,
                    minutes: Math.max(1, Math.round((25 * 60 - seconds) / 60)),
                    billable: false,
                    note: "Focus session",
                    date: today(),
                  },
                  ...draft.timeEntries,
                ],
              }));
              setSeconds(25 * 60);
              setRunning(false);
            }}
          >
            Log tracked time
          </button>
        </div>
      </div>
    </section>
  );
}

function TimePanel({
  state,
  update,
}: {
  state: AppState;
  update: (recipe: (current: AppState) => AppState) => void;
}) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5">
      <h2 className="text-xl font-semibold">Billable time</h2>
      <p className="mt-1 text-muted">Clients, projects, time entries, billable or nonbillable.</p>
      <ul className="mt-3 flex flex-col gap-2">
        {state.timeEntries.map((entry) => (
          <li key={entry.id} className="rounded-2xl border border-line px-3 py-2">
            {entry.date} · {entry.minutes} min · {entry.billable ? "Billable" : "Nonbillable"} ·{" "}
            {state.clients.find((client) => client.id === entry.clientId)?.name ?? "No client"} · {entry.note}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-3 rounded-full border border-line px-4 py-2"
        onClick={() =>
          update((draft) => ({
            ...draft,
            timeEntries: [
              {
                id: newId("time"),
                clientId: draft.clients[0]?.id ?? null,
                projectId: draft.items.find((item) => item.kind === "project")?.id ?? null,
                taskId: null,
                minutes: 15,
                billable: false,
                note: "Manual entry",
                date: today(),
              },
              ...draft.timeEntries,
            ],
          }))
        }
      >
        Add a 15-minute nonbillable entry
      </button>
    </section>
  );
}

function HabitsPanel({
  state,
  update,
}: {
  state: AppState;
  update: (recipe: (current: AppState) => AppState) => void;
}) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5">
      <h2 className="text-xl font-semibold">Habits</h2>
      <p className="mt-1 text-muted">
        A habit tracks whether something happened. It does not walk through the steps. A linked routine can guide the doing.
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {state.habits.map((habit) => (
          <li key={habit.id} className="rounded-2xl border border-line px-3 py-3">
            <p className="font-semibold">{habit.name}</p>
            <p className="text-sm text-muted">
              Repeats {habit.repeat}. Goal: {habit.goal}. Current streak: {streak(habit.completions)}.
              {habit.routineId
                ? ` Linked routine: ${state.routines.find((routine) => routine.id === habit.routineId)?.name ?? "Routine"}.`
                : " No linked routine."}
            </p>
            <button
              type="button"
              className="mt-2 rounded-full border border-line px-3 py-1"
              onClick={() =>
                update((draft) => ({
                  ...draft,
                  habits: draft.habits.map((candidate) =>
                    candidate.id === habit.id
                      ? { ...candidate, completions: [...candidate.completions, today()] }
                      : candidate,
                  ),
                }))
              }
            >
              Mark done today
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NotesPanel({
  state,
  items,
  update,
  onOpen,
}: {
  state: AppState;
  items: Item[];
  update: (recipe: (current: AppState) => AppState) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="rounded-3xl border border-line bg-card p-5">
        <h2 className="text-xl font-semibold">Notes</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl border border-line px-3 py-3">
              <button type="button" className="font-semibold" onClick={() => onOpen(item.id)}>
                {item.title}
              </button>
              <p className="text-sm text-muted">{item.notes}</p>
              <button
                type="button"
                className="mt-2 rounded-full border border-line px-3 py-1"
                onClick={() =>
                  update((draft) => ({
                    ...draft,
                    items: draft.items.map((candidate) =>
                      candidate.id === item.id
                        ? { ...candidate, kind: "task", inInbox: true, nextAction: true }
                        : candidate,
                    ),
                  }))
                }
              >
                Turn into a task
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-3xl border border-line bg-card p-5">
        <h2 className="text-xl font-semibold">Contacts</h2>
        <ul className="mt-3">
          {state.contacts.map((contact) => (
            <li key={contact.id}>
              {contact.name} · {contact.detail}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ItemEditor({
  state,
  item,
  onClose,
  onChange,
  update,
}: {
  state: AppState;
  item: Item | null;
  onClose: () => void;
  onChange: (id: string, patch: Partial<Item>) => void;
  update: (recipe: (current: AppState) => AppState) => void;
}) {
  if (!item) return null;
  const projects = state.items.filter((candidate) => candidate.kind === "project" && candidate.id !== item.id);
  return (
    <div className="fixed inset-0 z-10 flex items-end justify-center bg-black/30 p-4 md:items-center">
      <div role="dialog" aria-labelledby="edit-title" className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-3xl bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 id="edit-title" className="text-xl font-semibold">
            Edit item
          </h2>
          <button type="button" className="rounded-full border border-line px-3 py-1" onClick={onClose}>
            Close
          </button>
        </div>
        <label className="mt-4 flex flex-col gap-1">
          Title
          <input
            className="rounded-xl border border-line px-3 py-2"
            value={item.title}
            onChange={(event) => onChange(item.id, { title: event.target.value })}
          />
        </label>
        <label className="mt-3 flex flex-col gap-1">
          Kind
          <select
            className="rounded-xl border border-line px-3 py-2"
            value={item.kind}
            onChange={(event) => onChange(item.id, { kind: event.target.value as ItemKind })}
          >
            <option value="task">Task</option>
            <option value="project">Project</option>
            <option value="note">Note</option>
            <option value="milestone">Milestone</option>
          </select>
        </label>
        <fieldset className="mt-3">
          <legend>Hats, optional</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {state.hats.map((hat) => {
              const checked = item.hatIds.includes(hat.id);
              return (
                <label key={hat.id} className="rounded-full border border-line px-3 py-1">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={checked}
                    onChange={() =>
                      onChange(item.id, {
                        hatIds: checked ? item.hatIds.filter((id) => id !== hat.id) : [...item.hatIds, hat.id],
                      })
                    }
                  />
                  {hat.name}
                </label>
              );
            })}
          </div>
        </fieldset>
        <label className="mt-3 flex flex-col gap-1">
          Parent project
          <select
            className="rounded-xl border border-line px-3 py-2"
            value={item.parentId ?? ""}
            onChange={(event) =>
              onChange(item.id, {
                parentId: event.target.value || null,
                inInbox: event.target.value ? false : item.inInbox,
              })
            }
          >
            <option value="">No parent</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-3 flex flex-wrap gap-3">
          <label>
            <input type="checkbox" checked={item.urgent} onChange={() => onChange(item.id, { urgent: !item.urgent })} /> Urgent
          </label>
          <label>
            <input
              type="checkbox"
              checked={item.important}
              onChange={() => onChange(item.id, { important: !item.important })}
            />{" "}
            Important
          </label>
          <label>
            <input
              type="checkbox"
              checked={item.nextAction}
              onChange={() => onChange(item.id, { nextAction: !item.nextAction })}
            />{" "}
            Next action
          </label>
        </div>
        <label className="mt-3 flex flex-col gap-1">
          Depends on
          <select
            className="rounded-xl border border-line px-3 py-2"
            value={item.dependsOn[0] ?? ""}
            onChange={(event) => onChange(item.id, { dependsOn: event.target.value ? [event.target.value] : [] })}
          >
            <option value="">No dependency</option>
            {state.items
              .filter((candidate) => candidate.id !== item.id)
              .map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.title}
                </option>
              ))}
          </select>
        </label>
        <label className="mt-3 flex flex-col gap-1">
          Notes
          <textarea
            className="min-h-20 rounded-xl border border-line px-3 py-2"
            value={item.notes}
            onChange={(event) => onChange(item.id, { notes: event.target.value })}
          />
        </label>
        <label className="mt-3 flex flex-col gap-1">
          Custom field
          <input
            className="rounded-xl border border-line px-3 py-2"
            value={item.customFields[0]?.value ?? ""}
            onChange={(event) =>
              onChange(item.id, {
                customFields: [{ id: item.customFields[0]?.id ?? newId("field"), label: "Detail", value: event.target.value }],
              })
            }
          />
        </label>
        <label className="mt-3 flex flex-col gap-1">
          Linked item
          <select
            className="rounded-xl border border-line px-3 py-2"
            value={item.linkedIds[0] ?? ""}
            onChange={(event) => onChange(item.id, { linkedIds: event.target.value ? [event.target.value] : [] })}
          >
            <option value="">No link</option>
            {state.items
              .filter((candidate) => candidate.id !== item.id)
              .map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.title}
                </option>
              ))}
          </select>
        </label>
        {item.inInbox ? (
          <button
            type="button"
            className="mt-4 rounded-full border border-line px-4 py-2"
            onClick={() => onChange(item.id, { inInbox: false })}
          >
            File out of inbox
          </button>
        ) : null}
        <button
          type="button"
          className="mt-3 ml-2 rounded-full border border-line px-4 py-2"
          onClick={() =>
            update((draft) => ({
              ...draft,
              items: [
                ...draft.items,
                {
                  id: newId("child"),
                  title: "New nested task",
                  kind: "task",
                  parentId: item.id,
                  hatIds: [],
                  done: false,
                  urgent: false,
                  important: false,
                  nextAction: true,
                  dependsOn: [],
                  inInbox: false,
                  notes: "",
                  customFields: [],
                  linkedIds: [],
                  due: "",
                },
              ],
            }))
          }
        >
          Add nested task with no hat
        </button>
      </div>
    </div>
  );
}
