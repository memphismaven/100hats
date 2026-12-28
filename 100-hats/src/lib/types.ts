export type HatKind = "work" | "personal";
export type ItemKind = "project" | "task" | "note" | "milestone";
export type ViewId =
  | "todo"
  | "everything"
  | "inbox"
  | "projects"
  | "hats"
  | "priorities"
  | "calendar"
  | "time"
  | "habits"
  | "routines"
  | "notes";

export interface Hat {
  id: string;
  name: string;
  kind: HatKind;
}

export interface CustomField {
  id: string;
  label: string;
  value: string;
}

export interface Item {
  id: string;
  title: string;
  kind: ItemKind;
  parentId: string | null;
  hatIds: string[];
  done: boolean;
  urgent: boolean;
  important: boolean;
  nextAction: boolean;
  dependsOn: string[];
  inInbox: boolean;
  notes: string;
  customFields: CustomField[];
  linkedIds: string[];
  due: string;
}

export interface Contact {
  id: string;
  name: string;
  detail: string;
}

export interface CalendarBlock {
  id: string;
  title: string;
  date: string;
  start: string;
  minutes: number;
  itemId: string | null;
  kind: "event" | "block";
}

export interface Client {
  id: string;
  name: string;
}

export interface TimeEntry {
  id: string;
  clientId: string | null;
  projectId: string | null;
  taskId: string | null;
  minutes: number;
  billable: boolean;
  note: string;
  date: string;
}

export interface Habit {
  id: string;
  name: string;
  repeat: "daily" | "weekly";
  goal: string;
  completions: string[];
  routineId: string | null;
}

export type RoutineTrigger = "on-demand" | "schedule" | "wake";
export type StepStatus = "pending" | "active" | "paused" | "complete" | "skip";

export interface RoutineStep {
  id: string;
  title: string;
  minutes: number;
}

export interface RoutineRun {
  id: string;
  startedAt: string;
  trigger: RoutineTrigger;
  currentStepId: string | null;
  paused: boolean;
  stepStatus: Record<string, StepStatus>;
  remainingSeconds: Record<string, number>;
}

export interface Routine {
  id: string;
  name: string;
  purpose: string;
  trigger: RoutineTrigger;
  scheduleLabel: string;
  habitId: string | null;
  steps: RoutineStep[];
  runs: RoutineRun[];
}

export interface SavedFilter {
  id: string;
  name: string;
  text: string;
  hatId: string;
  projectId: string;
  urgentOnly: boolean;
  importantOnly: boolean;
  noHatOnly: boolean;
  nextActionOnly: boolean;
}

export interface AppState {
  hats: Hat[];
  items: Item[];
  contacts: Contact[];
  blocks: CalendarBlock[];
  clients: Client[];
  timeEntries: TimeEntry[];
  habits: Habit[];
  routines: Routine[];
  filters: SavedFilter[];
  focusItemId: string | null;
}
