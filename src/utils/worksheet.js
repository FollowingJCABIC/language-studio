const BLANK = "____________________________";

const slugify = (value = "") =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createRng = (seed) => {
  let state = Math.abs(Math.trunc(seed)) || 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
};

const shuffle = (items, rng) => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
};

const toLetter = (index) => String.fromCharCode(65 + index);

const formatDate = (dateInput) => {
  const date = new Date(dateInput);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const buildLessonWorksheet = ({ lesson, languageLabel, levelLabel, seed = Date.now() }) => {
  if (!lesson) return null;

  const items = (lesson.items ?? [])
    .filter((item) => item?.text && item?.translation)
    .slice(0, 12);

  if (items.length === 0) return null;

  const rng = createRng(seed + items.length * 97);

  const translationPrompt = shuffle(items, rng);
  const matchingRight = shuffle(
    items.map((item) => ({
      itemId: item.id,
      text: item.translation,
    })),
    rng
  );

  const matchingAnswers = items.map((item, index) => {
    const rightIndex = matchingRight.findIndex((entry) => entry.itemId === item.id);
    return {
      number: index + 1,
      letter: toLetter(rightIndex),
    };
  });

  const generatedOn = new Date().toISOString();
  const worksheetId = [
    slugify(languageLabel),
    slugify(levelLabel),
    slugify(lesson.id),
    formatDate(generatedOn),
  ]
    .filter(Boolean)
    .join("-");

  return {
    worksheetId,
    generatedOn,
    title: `${languageLabel} ${levelLabel} worksheet`,
    lessonTitle: lesson.title,
    sectionA: items.map((item, index) => ({
      number: index + 1,
      prompt: item.text,
      answer: item.translation,
    })),
    sectionB: translationPrompt.map((item, index) => ({
      number: index + 1,
      prompt: item.translation,
      answer: item.text,
    })),
    sectionC: {
      left: items.map((item, index) => ({
        number: index + 1,
        text: item.text,
      })),
      right: matchingRight.map((entry, index) => ({
        letter: toLetter(index),
        text: entry.text,
      })),
      answers: matchingAnswers,
    },
  };
};

export const worksheetToMarkdown = (worksheet, { includeAnswerKey = true } = {}) => {
  if (!worksheet) return "";

  const lines = [];
  lines.push(`# ${worksheet.title}`);
  lines.push(`Lesson: ${worksheet.lessonTitle}`);
  lines.push(`Generated: ${worksheet.generatedOn}`);
  lines.push("");
  lines.push("## Section A: Translate into English");
  worksheet.sectionA.forEach((entry) => {
    lines.push(`${entry.number}. ${entry.prompt} -> ${BLANK}`);
  });
  lines.push("");
  lines.push("## Section B: Translate into the target language");
  worksheet.sectionB.forEach((entry) => {
    lines.push(`${entry.number}. ${entry.prompt} -> ${BLANK}`);
  });
  lines.push("");
  lines.push("## Section C: Match");
  lines.push("Left:");
  worksheet.sectionC.left.forEach((entry) => {
    lines.push(`${entry.number}. ${entry.text}`);
  });
  lines.push("");
  lines.push("Right:");
  worksheet.sectionC.right.forEach((entry) => {
    lines.push(`${entry.letter}. ${entry.text}`);
  });

  if (includeAnswerKey) {
    lines.push("");
    lines.push("## Answer key");
    lines.push("Section A:");
    worksheet.sectionA.forEach((entry) => {
      lines.push(`${entry.number}. ${entry.answer}`);
    });
    lines.push("");
    lines.push("Section B:");
    worksheet.sectionB.forEach((entry) => {
      lines.push(`${entry.number}. ${entry.answer}`);
    });
    lines.push("");
    lines.push("Section C:");
    worksheet.sectionC.answers.forEach((entry) => {
      lines.push(`${entry.number} -> ${entry.letter}`);
    });
  }

  return lines.join("\n");
};

export const downloadWorksheetMarkdown = (worksheet, { includeAnswerKey = true } = {}) => {
  if (!worksheet || typeof document === "undefined") return;

  const text = worksheetToMarkdown(worksheet, { includeAnswerKey });
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${worksheet.worksheetId || "worksheet"}.md`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};
