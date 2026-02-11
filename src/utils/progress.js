const STORAGE_KEY = "language-studio-progress";

const defaultProgress = () => ({
  version: 1,
  updatedAt: null,
  items: {},
});

export const loadProgress = () => {
  if (typeof window === "undefined") return defaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultProgress();
    return {
      version: 1,
      updatedAt: parsed.updatedAt ?? null,
      items: parsed.items ?? {},
    };
  } catch (error) {
    console.error("Failed to load progress", error);
    return defaultProgress();
  }
};

export const saveProgress = (progress) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error("Failed to save progress", error);
  }
};

export const makeItemKey = (language, itemId) => `${language}:${itemId}`;

export const flattenBundleItems = (bundle) => {
  if (!bundle?.units?.length) return [];
  return bundle.units.flatMap((unit) =>
    unit.lessons.flatMap((lesson) =>
      lesson.items.map((item) => ({
        ...item,
        unitId: unit.id,
        unitTitle: unit.title,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
      }))
    )
  );
};

const intervals = [
  0,
  6 * 60 * 60 * 1000,
  24 * 60 * 60 * 1000,
  3 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000,
  14 * 24 * 60 * 60 * 1000,
];

export const updateItemProgress = ({ progress, itemKey, correct, now }) => {
  const current = progress.items[itemKey] ?? {
    strength: 0,
    attempts: 0,
    correct: 0,
  };
  const nextStrength = correct
    ? Math.min(intervals.length - 1, (current.strength ?? 0) + 1)
    : Math.max(0, (current.strength ?? 0) - 1);
  const nextDue = new Date(now + intervals[nextStrength]).toISOString();

  return {
    ...progress,
    updatedAt: new Date(now).toISOString(),
    items: {
      ...progress.items,
      [itemKey]: {
        strength: nextStrength,
        attempts: (current.attempts ?? 0) + 1,
        correct: (current.correct ?? 0) + (correct ? 1 : 0),
        lastSeen: new Date(now).toISOString(),
        nextDue,
        lastResult: correct ? "correct" : "incorrect",
      },
    },
  };
};

export const getDueItems = ({ progress, items, language, now }) => {
  if (!items?.length) return [];
  return items.filter((item) => {
    const key = makeItemKey(language, item.id);
    const entry = progress.items?.[key];
    if (!entry?.nextDue) return false;
    return new Date(entry.nextDue).getTime() <= now;
  });
};

export const summarizeProgress = ({ progress, items, language, now }) => {
  const trackedKeys = Object.keys(progress.items ?? {});
  const dueItems = getDueItems({ progress, items, language, now });
  return {
    trackedCount: trackedKeys.length,
    dueCount: dueItems.length,
    dueItems,
  };
};
