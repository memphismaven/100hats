"use client";

import { useEffect, useState } from "react";
import { newId, today } from "@/lib/seed";
import type { AppState, Routine, RoutineRun, RoutineTrigger, StepStatus } from "@/lib/types";

export function RoutinesBoard({
  state,
  update,
}: {
  state: AppState;
  update: (recipe: (current: AppState) => AppState) => void;
}) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5">
      <h2 className="text-xl font-semibold">Routines</h2>
      <p className="mt-1 max-w-3xl text-muted">
        A routine guides someone through doing something, one step at a time. A habit tracks whether
        they did it. They can be linked, and they stay separate.
      </p>
      <div className="mt-4 flex flex-col gap-4">
        {state.routines.map((routine) => (
          <RoutineCard key={routine.id} routine={routine} state={state} update={update} />
        ))}
      </div>
    </section>
  );
}

function RoutineCard({
  routine,
  state,
  update,
}: {
  routine: Routine;
  state: AppState;
  update: (recipe: (current: AppState) => AppState) => void;
}) {
  const openRun = routine.runs.find((run) => runIsOpen(run));
  const openRunId = openRun?.id;
  const openRunPaused = openRun?.paused ?? false;
  const runsToday = routine.runs.filter((run) => run.startedAt.slice(0, 10) === today()).length;
  const habit = state.habits.find((candidate) => candidate.id === routine.habitId);
  const currentStep = routine.steps.find((step) => step.id === openRun?.currentStepId);
  const currentStepId = currentStep?.id;
  const storedRemaining =
    openRun && currentStep ? (openRun.remainingSeconds[currentStep.id] ?? currentStep.minutes * 60) : 0;
  const [remaining, setRemaining] = useState(storedRemaining);

  useEffect(() => {
    setRemaining(storedRemaining);
  }, [storedRemaining, openRunId, currentStepId]);

  useEffect(() => {
    if (!openRunId || openRunPaused || !currentStepId) return;
    const timer = window.setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [openRunId, openRunPaused, currentStepId]);

  function start(trigger: RoutineTrigger) {
    update((draft) => ({
      ...draft,
      routines: draft.routines.map((candidate) => {
        if (candidate.id !== routine.id) return candidate;
        const first = candidate.steps[0];
        const run: RoutineRun = {
          id: newId("run"),
          startedAt: new Date().toISOString(),
          trigger,
          currentStepId: first?.id ?? null,
          paused: false,
          stepStatus: Object.fromEntries(
            candidate.steps.map((step, index) => [step.id, index === 0 ? "active" : "pending"]),
          ),
          remainingSeconds: Object.fromEntries(candidate.steps.map((step) => [step.id, step.minutes * 60])),
        };
        return { ...candidate, runs: [run, ...candidate.runs] };
      }),
    }));
  }

  function patchRun(recipe: (run: RoutineRun) => RoutineRun) {
    if (!openRun) return;
    update((draft) => ({
      ...draft,
      routines: draft.routines.map((candidate) =>
        candidate.id !== routine.id
          ? candidate
          : {
              ...candidate,
              runs: candidate.runs.map((run) => (run.id === openRun.id ? recipe(run) : run)),
            },
      ),
    }));
  }

  function finishStep(status: "complete" | "skip") {
    if (!openRun?.currentStepId) return;
    patchRun((run) => {
      const stepStatus = { ...run.stepStatus, [run.currentStepId as string]: status };
      const next = routine.steps.find((step) => stepStatus[step.id] === "pending");
      if (next) stepStatus[next.id] = "active";
      return {
        ...run,
        stepStatus,
        currentStepId: next?.id ?? null,
        paused: false,
      };
    });
  }

  return (
    <article className="rounded-2xl border border-line p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{routine.name}</h3>
          <p className="text-sm text-muted">{routine.purpose}</p>
          <p className="mt-1 text-sm">
            Starts {triggerLabel(routine.trigger)} · {routine.scheduleLabel}
          </p>
          <p className="text-sm text-muted">Runs today: {runsToday}. A routine can run more than once a day.</p>
          {habit ? (
            <p className="mt-1 text-sm">
              Linked habit: {habit.name}. The habit records whether this happened. The routine guides the steps.
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted">No linked habit. This routine only guides the steps.</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-full border border-line px-3 py-2" onClick={() => start("on-demand")}>
            Start on demand
          </button>
          {routine.trigger === "schedule" ? (
            <button type="button" className="rounded-full border border-line px-3 py-2" onClick={() => start("schedule")}>
              Start scheduled run
            </button>
          ) : null}
          {routine.trigger === "wake" ? (
            <button type="button" className="rounded-full border border-line px-3 py-2" onClick={() => start("wake")}>
              Start after waking
            </button>
          ) : null}
        </div>
      </div>

      <ol className="mt-4 flex flex-col gap-2">
        {routine.steps.map((step, index) => {
          const status = openRun?.stepStatus[step.id] ?? "pending";
          return (
            <li key={step.id} className="rounded-xl bg-paper px-3 py-2">
              <span className="font-semibold">
                {index + 1}. {step.title}
              </span>
              <span className="ml-2 text-sm text-muted">
                About {step.minutes} min · {statusLabel(status)}
              </span>
            </li>
          );
        })}
      </ol>

      {openRun && currentStep ? (
        <div className="mt-4 rounded-2xl border border-line p-4" aria-live="polite">
          <p className="text-sm text-muted">Current step</p>
          <p className="text-xl font-semibold">{currentStep.title}</p>
          <p className="mt-1 text-3xl font-semibold">
            {formatTime(remaining)}
            {openRun.paused ? " · paused" : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {openRun.paused ? (
              <button
                type="button"
                className="rounded-full bg-accent px-4 py-2 font-semibold text-white"
                onClick={() =>
                  patchRun((run) => ({
                    ...run,
                    paused: false,
                    stepStatus: { ...run.stepStatus, [currentStep.id]: "active" },
                  }))
                }
              >
                Resume
              </button>
            ) : (
              <button
                type="button"
                className="rounded-full border border-line px-4 py-2"
                onClick={() =>
                  patchRun((run) => ({
                    ...run,
                    paused: true,
                    remainingSeconds: { ...run.remainingSeconds, [currentStep.id]: remaining },
                    stepStatus: { ...run.stepStatus, [currentStep.id]: "paused" },
                  }))
                }
              >
                Pause
              </button>
            )}
            <button type="button" className="rounded-full bg-ink px-4 py-2 text-white" onClick={() => finishStep("complete")}>
              Complete step
            </button>
            <button type="button" className="rounded-full border border-line px-4 py-2" onClick={() => finishStep("skip")}>
              Skip step
            </button>
          </div>
        </div>
      ) : null}

      {routine.runs[0] && !runIsOpen(routine.runs[0]) && habit ? (
        <button
          type="button"
          className="mt-3 rounded-full border border-line px-4 py-2"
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
          Mark linked habit done
        </button>
      ) : null}
    </article>
  );
}

function runIsOpen(run: RoutineRun): boolean {
  return Object.values(run.stepStatus).some((status) => status === "pending" || status === "active" || status === "paused");
}

function triggerLabel(trigger: RoutineTrigger): string {
  if (trigger === "wake") return "around waking up";
  if (trigger === "schedule") return "on a schedule";
  return "on demand";
}

function statusLabel(status: StepStatus): string {
  if (status === "active") return "in progress";
  if (status === "paused") return "paused";
  if (status === "complete") return "completed";
  if (status === "skip") return "skipped";
  return "not started";
}

function formatTime(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
