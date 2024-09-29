"use client";

import { useState } from "react";

/** The field being dragged to a new place, and the field whose "…" menu is open. */
export function useFieldHandles(
  onMove: (fromKey: string, toKey: string) => void,
  onRemove: (key: string) => void,
) {
  const [draggedKey, setDraggedKey] = useState<string | null>(null);
  const [menuKey, setMenuKey] = useState<string | null>(null);

  function dropOn(key: string) {
    if (draggedKey) onMove(draggedKey, key);
    setDraggedKey(null);
  }

  function remove(key: string) {
    onRemove(key);
    setMenuKey(null);
  }

  return {
    draggedKey,
    menuKey,
    startDrag: setDraggedKey,
    dropOn,
    endDrag: () => setDraggedKey(null),
    toggleMenu: (key: string) => setMenuKey((open) => (open === key ? null : key)),
    remove,
  };
}
