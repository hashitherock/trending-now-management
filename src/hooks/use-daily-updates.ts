import { useEffect, useState } from "react";
import { catalog, initialSelection } from "@/lib/trending-catalog";
import { DAILY_STORAGE_KEY, initialDailyState, parseDailyState, publishUpdate, type Replacement } from "@/lib/daily-updates";

export function useDailyUpdates() {
  const [state, setState] = useState(() => initialDailyState(initialSelection));
  const [ids, setIds] = useState(initialSelection);
  const [pairs, setPairs] = useState<Replacement[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    try {
      const restored = parseDailyState(localStorage.getItem(DAILY_STORAGE_KEY), catalog.map((product) => product.id), initialSelection);
      setState(restored);
      setIds(restored.savedIds);
      setPairs(restored.replacements);
    } catch { setStorageError("Browser saving is unavailable. Changes will remain in this session only."); }
    setReady(true);
  }, []);
  function persist(next: typeof state) {
    try {
      localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(next));
      setStorageError("");
    } catch { setStorageError("Browser saving failed. Changes will remain in this session only."); }
    setState(next);
  }
  function save() {
    persist({ ...state, savedIds: [...ids], replacements: [...pairs], savedAt: new Date().toISOString() });
  }
  function publish() {
    persist(publishUpdate(state, ids, pairs, new Date().toISOString()));
    setPairs([]);
  }
  function reset() {
    setIds([...state.savedIds]);
    setPairs([...state.replacements]);
  }
  return { state, ids, setIds, pairs, setPairs, ready, storageError, save, publish, reset };
}