"use client";

import { useEffect, useState } from "react";
import { seedState } from "./seed";
import type { AppState } from "./types";

const KEY = "100-hats-prototype-v2";

export function useHatsStore() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as AppState;
        setState({ ...seedState(), ...parsed, filters: parsed.filters ?? seedState().filters });
        return;
      } catch {
        window.localStorage.removeItem(KEY);
      }
    }
    setState(seedState());
  }, []);

  useEffect(() => {
    if (!state) return;
    window.localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  function update(recipe: (current: AppState) => AppState) {
    setState((current) => (current ? recipe(current) : current));
  }

  function reset() {
    const next = seedState();
    setState(next);
  }

  return { state, update, reset };
}
