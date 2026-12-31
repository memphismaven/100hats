"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { newId } from "@/lib/seed";
import type { AppState, Item, SavedFilter } from "@/lib/types";
import { blockedBy, microburstsFor, visibleInLens, type Microburst } from "@/lib/view";

type Pane =
  | { kind: "inbox" }
  | { kind: "project"; id: string }
  | { kind: "filter"; id: string }
  | { kind: "builder" };

export function TodoHome({
  state,
  lensHatId,
  update,
  onOpen,
}: {
  state: AppState;
  lensHatId: string | null;
  update: (recipe: (current: AppState) => AppState) => void;
  onOpen: (id: string) => void;
}) {
  const [pane, setPane] = useState<Pane>({ kind: "inbox" });
  const [stuckOpen, setStuckOpen] = useState(false);
  const projects = state.items.filter(
    (item) => item.kind === "project" && item.parentId === null && visibleInLens(state, item, lensHatId),
  );

  const items = useMemo(() => {
    const visible = state.items.filter((item) => visibleInLens(state, item, lensHatId) && item.kind !== "note");
    if (pane.kind === "inbox") return visible.filter((item) => item.inInbox && !item.done);
    if (pane.kind === "project") {
      return visible.filter((item) => item.id === pane.id || isUnder(state, item, pane.id));
    }
    if (pane.kind === "filter") {
      const filter = state.filters.find((candidate) => candidate.id === pane.id);
      return filter ? visible.filter((item) => matchesFilter(state, item, filter)) : [];
    }
    return [];
  }, [state, lensHatId, pane]);

  const heading =
    pane.kind === "inbox"
      ? "Inbox"
      : pane.kind === "project"
        ? (state.items.find((item) => item.id === pane.id)?.title ?? "Project")
        : pane.kind === "filter"
          ? (state.filters.find((filter) => filter.id === pane.id)?.name ?? "Filter")
          : "Build a filter";

  return (
    <section className="grid min-w-0 gap-4 lg:grid-cols-[240px_1fr]">
      <aside className="hidden rounded-3xl border border-line bg-card p-4 lg:block">
        <h2 className="text-lg font-semibold">To-do</h2>
        <p className="mt-1 text-sm text-muted">Inbox first. Projects below. Filters you build.</p>
        <nav aria-label="To-do lists" className="mt-4 flex flex-col gap-1">
          <button
            type="button"
            aria-current={pane.kind === "inbox" ? "page" : undefined}
            className={`rounded-xl px-3 py-2 text-left ${pane.kind === "inbox" ? "bg-ink text-white" : "hover:bg-paper"}`}
            onClick={() => setPane({ kind: "inbox" })}
          >
            Inbox
          </button>
          <p className="mt-3 px-3 text-xs font-semibold tracking-wide text-muted uppercase">Projects</p>
          {projects.map((project) => (
            <button
              key={project.id}
              type="button"
              aria-current={pane.kind === "project" && pane.id === project.id ? "page" : undefined}
              className={`rounded-xl px-3 py-2 text-left ${pane.kind === "project" && pane.id === project.id ? "bg-ink text-white" : "hover:bg-paper"}`}
              onClick={() => setPane({ kind: "project", id: project.id })}
            >
              {project.title}
            </button>
          ))}
          <p className="mt-3 px-3 text-xs font-semibold tracking-wide text-muted uppercase">Filters</p>
          {state.filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-current={pane.kind === "filter" && pane.id === filter.id ? "page" : undefined}
              className={`rounded-xl px-3 py-2 text-left ${pane.kind === "filter" && pane.id === filter.id ? "bg-ink text-white" : "hover:bg-paper"}`}
              onClick={() => setPane({ kind: "filter", id: filter.id })}
            >
              {filter.name}
            </button>
          ))}
          <button
            type="button"
            className={`rounded-xl px-3 py-2 text-left ${pane.kind === "builder" ? "bg-ink text-white" : "hover:bg-paper"}`}
            onClick={() => setPane({ kind: "builder" })}
          >
            Build a filter
          </button>
        </nav>
      </aside>

      <div className="min-w-0 max-w-full rounded-3xl border border-line bg-card p-5">
        <div className="mb-3 flex max-w-full gap-2 overflow-x-auto pb-1 lg:hidden" role="group" aria-label="To-do lists">
          <button
            type="button"
            aria-pressed={pane.kind === "inbox"}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm ${pane.kind === "inbox" ? "bg-ink text-white" : "border border-line"}`}
            onClick={() => setPane({ kind: "inbox" })}
          >
            Inbox
          </button>
          {projects.map((project) => (
            <button
              key={project.id}
              type="button"
              aria-pressed={pane.kind === "project" && pane.id === project.id}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm ${pane.kind === "project" && pane.id === project.id ? "bg-ink text-white" : "border border-line"}`}
              onClick={() => setPane({ kind: "project", id: project.id })}
            >
              {project.title}
            </button>
          ))}
          {state.filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={pane.kind === "filter" && pane.id === filter.id}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm ${pane.kind === "filter" && pane.id === filter.id ? "bg-ink text-white" : "border border-line"}`}
              onClick={() => setPane({ kind: "filter", id: filter.id })}
            >
              {filter.name}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={pane.kind === "builder"}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm ${pane.kind === "builder" ? "bg-ink text-white" : "border border-line"}`}
            onClick={() => setPane({ kind: "builder" })}
          >
            Build a filter
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{heading}</h2>
          <button
            type="button"
            className="rounded-full bg-accent px-4 py-2 font-semibold text-white"
            onClick={() => setStuckOpen(true)}
          >
            I&apos;m stuck
          </button>
        </div>
        {pane.kind === "builder" ? (
          <FilterBuilder state={state} update={update} onSaved={(id) => setPane({ kind: "filter", id })} />
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {items.length === 0 ? <li className="text-muted">Nothing in this list for the current view.</li> : null}
            {items.map((item) => (
              <li key={item.id} className="flex items-start gap-3 rounded-2xl border border-line px-3 py-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={item.done}
                  aria-label={`Mark ${item.title} done`}
                  onChange={() =>
                    update((draft) => ({
                      ...draft,
                      items: draft.items.map((candidate) =>
                        candidate.id === item.id ? { ...candidate, done: !candidate.done } : candidate,
                      ),
                    }))
                  }
                />
                <div className="min-w-0 flex-1">
                  <button type="button" className="text-left font-semibold" onClick={() => onOpen(item.id)}>
                    {item.title}
                  </button>
                  <p className="text-sm text-muted">
                    {item.hatIds.length === 0
                      ? "No hat"
                      : item.hatIds
                          .map((id) => state.hats.find((hat) => hat.id === id)?.name)
                          .filter(Boolean)
                          .join(", ")}
                    {blockedBy(state, item).length > 0 ? " · Waiting" : ""}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {stuckOpen ? (
        <StuckMode state={state} lensHatId={lensHatId} onClose={() => setStuckOpen(false)} onOpen={onOpen} />
      ) : null}
    </section>
  );
}

function isUnder(state: AppState, item: Item, projectId: string): boolean {
  let parentId = item.parentId;
  while (parentId) {
    if (parentId === projectId) return true;
    parentId = state.items.find((candidate) => candidate.id === parentId)?.parentId ?? null;
  }
  return false;
}

function matchesFilter(state: AppState, item: Item, filter: SavedFilter): boolean {
  if (filter.text && !item.title.toLowerCase().includes(filter.text.toLowerCase())) return false;
  if (filter.hatId && !item.hatIds.includes(filter.hatId)) return false;
  if (filter.projectId && item.id !== filter.projectId && !isUnder(state, item, filter.projectId)) return false;
  if (filter.urgentOnly && !item.urgent) return false;
  if (filter.importantOnly && !item.important) return false;
  if (filter.noHatOnly && item.hatIds.length > 0) return false;
  if (filter.nextActionOnly && !item.nextAction) return false;
  return true;
}

function FilterBuilder({
  state,
  update,
  onSaved,
}: {
  state: AppState;
  update: (recipe: (current: AppState) => AppState) => void;
  onSaved: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [hatId, setHatId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [importantOnly, setImportantOnly] = useState(false);
  const [noHatOnly, setNoHatOnly] = useState(false);
  const [nextActionOnly, setNextActionOnly] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const id = newId("filter");
    update((draft) => ({
      ...draft,
      filters: [
        ...draft.filters,
        {
          id,
          name: name.trim() || "Untitled filter",
          text: text.trim(),
          hatId,
          projectId,
          urgentOnly,
          importantOnly,
          noHatOnly,
          nextActionOnly,
        },
      ],
    }));
    onSaved(id);
  }

  return (
    <form className="mt-4 flex flex-col gap-3" onSubmit={submit}>
      <p className="text-muted">A hat is optional here too. Leave it on any hat to keep the filter all-inclusive.</p>
      <label className="flex flex-col gap-1">
        Filter name
        <input className="rounded-xl border border-line px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1">
        Title contains
        <input className="rounded-xl border border-line px-3 py-2" value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1">
        Hat, optional
        <select className="rounded-xl border border-line px-3 py-2" value={hatId} onChange={(event) => setHatId(event.target.value)}>
          <option value="">Any hat, including none</option>
          {state.hats.map((hat) => (
            <option key={hat.id} value={hat.id}>
              {hat.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        Project, optional
        <select className="rounded-xl border border-line px-3 py-2" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
          <option value="">Any project</option>
          {state.items
            .filter((item) => item.kind === "project")
            .map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
        </select>
      </label>
      <label>
        <input type="checkbox" checked={urgentOnly} onChange={() => setUrgentOnly((value) => !value)} /> Urgent only
      </label>
      <label>
        <input type="checkbox" checked={importantOnly} onChange={() => setImportantOnly((value) => !value)} /> Important only
      </label>
      <label>
        <input type="checkbox" checked={noHatOnly} onChange={() => setNoHatOnly((value) => !value)} /> No hat yet
      </label>
      <label>
        <input type="checkbox" checked={nextActionOnly} onChange={() => setNextActionOnly((value) => !value)} /> Next actions only
      </label>
      <button type="submit" className="w-fit rounded-full bg-accent px-4 py-2 font-semibold text-white">
        Save filter
      </button>
    </form>
  );
}

function StuckMode({
  state,
  lensHatId,
  onClose,
  onOpen,
}: {
  state: AppState;
  lensHatId: string | null;
  onClose: () => void;
  onOpen: (id: string) => void;
}) {
  const bursts = useMemo(() => microburstsFor(state, lensHatId), [state, lensHatId]);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [picked, setPicked] = useState<Microburst | null>(null);
  const [seconds, setSeconds] = useState<number | null>(null);
  const [landed, setLanded] = useState<Microburst | null>(null);

  useEffect(() => {
    if (seconds === null || seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => (value === null ? null : value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  function spin(chooseForMe: boolean) {
    if (bursts.length === 0 || spinning) return;
    const index = Math.floor(Math.random() * bursts.length);
    const slice = 360 / bursts.length;
    const next = rotation + 720 + (360 - index * slice - slice / 2);
    setSpinning(true);
    setPicked(null);
    setLanded(null);
    setSeconds(null);
    setRotation(next);
    window.setTimeout(() => {
      setSpinning(false);
      setLanded(bursts[index]);
      if (chooseForMe) setPicked(bursts[index]);
    }, 1800);
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-4">
      <div role="dialog" aria-labelledby="stuck-title" className="max-h-[92vh] w-full max-w-2xl overflow-auto rounded-3xl bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="stuck-title" className="text-2xl font-semibold">
              Stuck mode
            </h2>
            <p className="mt-1 text-muted">
              Open work is broken into microbursts of 15 minutes or less. Spin the wheel and pick one,
              or let it pick for you. This is the same short practice window Take 15 Min uses for learning.
            </p>
          </div>
          <button type="button" className="rounded-full border border-line px-3 py-1" onClick={onClose}>
            Close
          </button>
        </div>

        {landed && !picked ? (
          <p className="mt-4 rounded-2xl bg-paper p-4" aria-live="polite">
            The wheel stopped near <strong>{landed.title}</strong>. Choose any microburst below, including that one.
          </p>
        ) : null}

        {picked ? (
          <div className="mt-4 rounded-2xl bg-paper p-4" aria-live="polite">
            <p className="font-semibold">Chosen microburst</p>
            <p className="mt-1">{picked.title}</p>
            <p className="text-sm text-muted">{picked.minutes} minutes or less. Do this one piece, then stop.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-full bg-accent px-4 py-2 font-semibold text-white"
                onClick={() => setSeconds(picked.minutes * 60)}
              >
                Start the {picked.minutes}-minute practice
              </button>
              <button type="button" className="rounded-full border border-line px-4 py-2" onClick={() => onOpen(picked.itemId)}>
                Open the original task
              </button>
            </div>
            {seconds !== null ? (
              <p className="mt-3 text-2xl font-semibold">
                {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
              </p>
            ) : null}
          </div>
        ) : null}

        {bursts.length === 0 ? (
          <p className="mt-4">Nothing open to break down in this view.</p>
        ) : (
          <>
            <div className="mt-5 flex flex-col items-center gap-4">
              <div
                aria-hidden="true"
                className="relative h-64 w-64 rounded-full border-8 border-ink"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning ? "transform 1.8s cubic-bezier(0.12, 0.7, 0.2, 1)" : undefined,
                  background: `conic-gradient(${bursts
                    .map((_, index) => {
                      const start = (index / bursts.length) * 100;
                      const end = ((index + 1) / bursts.length) * 100;
                      const color = index % 2 === 0 ? "#f0d2b8" : "#d9e4d8";
                      return `${color} ${start}% ${end}%`;
                    })
                    .join(", ")})`,
                }}
              >
                <span className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-semibold">
                  {bursts.length} bursts
                </span>
              </div>
              <p className="text-sm text-muted">Each slice is one microburst. The names are in the list below.</p>
              <div className="h-0 w-0 border-x-8 border-t-[14px] border-x-transparent border-t-accent" aria-hidden="true" />
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  className="rounded-full bg-accent px-4 py-2 font-semibold text-white"
                  onClick={() => spin(false)}
                  disabled={spinning}
                >
                  Spin, then I&apos;ll pick
                </button>
                <button
                  type="button"
                  className="rounded-full border border-line px-4 py-2 font-semibold"
                  onClick={() => spin(true)}
                  disabled={spinning}
                >
                  Pick for me
                </button>
              </div>
            </div>

            <ul className="mt-4 grid gap-2 md:grid-cols-2">
              {bursts.map((burst) => (
                <li key={burst.id}>
                  <button
                    type="button"
                    className="w-full rounded-2xl border border-line px-3 py-2 text-left"
                    onClick={() => setPicked(burst)}
                  >
                    <span className="font-semibold">{burst.title}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {burst.minutes} min · {burst.parentTitle}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
