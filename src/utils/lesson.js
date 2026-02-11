const shuffle = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const normalizeAnswer = (value) => {
  if (!value) return "";
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

const buildChoiceOptions = (items, answer, count = 4) => {
  const pool = Array.from(
    new Set(items.map((item) => item.translation).filter(Boolean))
  );
  const options = new Set([answer]);
  while (options.size < Math.min(count, pool.length)) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    options.add(pick);
  }
  return shuffle([...options]);
};

const isTypeCandidate = (item) => {
  if (!item?.text || !item?.translation) return false;
  if (item.translation.includes("/")) return false;
  if (item.text.length > 32) return false;
  return true;
};

export const buildLessonActivities = (lesson, languageLabel) => {
  const items = lesson?.items ?? [];
  const safeItems = items.filter((item) => item.text && item.translation);
  const activities = [];

  safeItems.forEach((item, index) => {
    const baseId = `${item.id}-${index}`;
    activities.push({
      id: `${baseId}-card`,
      type: "flashcard",
      prompt: item.text,
      answer: item.translation,
      item,
      instruction: "Reveal the meaning",
    });

    const options = buildChoiceOptions(safeItems, item.translation, 4);
    if (options.length > 1) {
      activities.push({
        id: `${baseId}-choice`,
        type: "choice",
        prompt: item.text,
        answer: item.translation,
        options,
        item,
        instruction: "Choose the English meaning",
      });
    }
  });

  const typeCandidates = safeItems.filter(isTypeCandidate);
  typeCandidates.slice(0, Math.min(6, typeCandidates.length)).forEach((item, index) => {
    activities.push({
      id: `${item.id}-type-${index}`,
      type: "type",
      prompt: item.translation,
      answer: item.text,
      item,
      instruction: `Type it in ${languageLabel}`,
    });
  });

  return activities;
};
