import type { AppState, Hat, Item } from "./types";

export function hatById(state: AppState, id: string): Hat | undefined {
  return state.hats.find((hat) => hat.id === id);
}

export function itemHasHat(item: Item, hatId: string): boolean {
  return item.hatIds.includes(hatId);
}

export function visibleInLens(state: AppState, item: Item, lensHatId: string | null): boolean {
  if (!lensHatId) return true;
  if (itemHasHat(item, lensHatId)) return true;
  let parentId = item.parentId;
  while (parentId) {
    const parent = state.items.find((candidate) => candidate.id === parentId);
    if (!parent) return false;
    if (itemHasHat(parent, lensHatId)) return true;
    parentId = parent.parentId;
  }
  return state.items.some(
    (candidate) => candidate.parentId === item.id && visibleInLens(state, candidate, lensHatId),
  );
}

export function childrenOf(state: AppState, parentId: string | null, lensHatId: string | null): Item[] {
  return state.items.filter(
    (item) => item.parentId === parentId && visibleInLens(state, item, lensHatId),
  );
}

export function blockedBy(state: AppState, item: Item): Item[] {
  return item.dependsOn
    .map((id) => state.items.find((candidate) => candidate.id === id))
    .filter((candidate): candidate is Item => Boolean(candidate && !candidate.done));
}

export interface Microburst {
  id: string;
  title: string;
  minutes: number;
  itemId: string;
  parentTitle: string;
}

export function microburstsFor(state: AppState, lensHatId: string | null): Microburst[] {
  const open = state.items.filter(
    (item) =>
      !item.done &&
      item.kind !== "note" &&
      item.kind !== "project" &&
      blockedBy(state, item).length === 0 &&
      visibleInLens(state, item, lensHatId),
  );
  const bursts: Microburst[] = [];
  for (const item of open) {
    const parent = item.parentId ? state.items.find((candidate) => candidate.id === item.parentId) : null;
    const parentTitle = parent?.title ?? (item.inInbox ? "Inbox" : "Everything");
    const pieces = [
      { title: `Start: ${item.title}`, minutes: 5 },
      { title: `Do the next small piece of: ${item.title}`, minutes: 15 },
      { title: `Check and stop: ${item.title}`, minutes: 5 },
    ];
    for (const piece of pieces) {
      bursts.push({
        id: `${item.id}-${piece.minutes}-${piece.title}`,
        title: piece.title,
        minutes: piece.minutes,
        itemId: item.id,
        parentTitle,
      });
    }
  }
  return bursts.slice(0, 12);
}

export function streak(completions: string[]): number {
  if (completions.length === 0) return 0;
  const days = [...new Set(completions)].sort();
  let count = 1;
  for (let index = days.length - 1; index > 0; index -= 1) {
    const current = new Date(`${days[index]}T00:00:00`);
    const previous = new Date(`${days[index - 1]}T00:00:00`);
    const gap = (current.getTime() - previous.getTime()) / 86400000;
    if (gap === 1) count += 1;
    else break;
  }
  const last = days[days.length - 1];
  const today = new Date();
  const stamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  if (last !== stamp) {
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const ystamp = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
    if (last !== ystamp) return 0;
  }
  return count;
}
