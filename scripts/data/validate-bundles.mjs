import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REQUIRED_ITEM_STRING_FIELDS = [
  "id",
  "source",
  "license",
  "attribution",
  "language",
  "type",
  "text",
  "translation",
  "pos",
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");
const processedDir = path.join(repoRoot, "public", "data", "processed");
const manifestPath = path.join(processedDir, "manifest.json");

const errors = [];
const warnings = [];

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const addError = (message) => {
  errors.push(message);
};

const addWarning = (message) => {
  warnings.push(message);
};

const readJsonFile = async (filePath) => {
  let raw;
  try {
    raw = await readFile(filePath, "utf8");
  } catch (error) {
    addError(`Cannot read file: ${filePath} (${error.message})`);
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    addError(`Invalid JSON: ${filePath} (${error.message})`);
    return null;
  }
};

const ensureFileExists = async (filePath, label) => {
  try {
    await access(filePath);
    return true;
  } catch {
    addError(`${label} does not exist: ${filePath}`);
    return false;
  }
};

const validateItem = ({ item, context, bundleLanguage, bundleLevel, globalItemKeys }) => {
  if (!item || typeof item !== "object") {
    addError(`${context}: item must be an object`);
    return;
  }

  for (const field of REQUIRED_ITEM_STRING_FIELDS) {
    if (!isNonEmptyString(item[field])) {
      addError(`${context}: missing or empty item.${field}`);
    }
  }

  if (!Array.isArray(item.tags) || item.tags.length === 0) {
    addError(`${context}: item.tags must be a non-empty array`);
  } else {
    item.tags.forEach((tag, tagIndex) => {
      if (!isNonEmptyString(tag)) {
        addError(`${context}: item.tags[${tagIndex}] must be a non-empty string`);
      }
    });

    if (!item.tags.includes(bundleLevel)) {
      addWarning(`${context}: item.tags should include bundle level ${bundleLevel}`);
    }
  }

  if (item.language !== bundleLanguage) {
    addError(
      `${context}: item.language (${item.language}) must match bundle language (${bundleLanguage})`
    );
  }

  if (isNonEmptyString(item.id)) {
    const globalKey = `${bundleLanguage}:${item.id}`;
    if (globalItemKeys.has(globalKey)) {
      addError(`${context}: duplicate item id in language scope (${globalKey})`);
    }
    globalItemKeys.add(globalKey);
  }
};

const validateBundle = ({ manifestEntry, bundle, bundlePath, globalItemKeys }) => {
  const label = `${manifestEntry.language}-${manifestEntry.level}`;

  if (!bundle || typeof bundle !== "object") {
    addError(`${label}: bundle must be an object (${bundlePath})`);
    return { units: 0, lessons: 0, items: 0 };
  }

  if (bundle.language !== manifestEntry.language) {
    addError(
      `${label}: bundle.language (${bundle.language}) does not match manifest (${manifestEntry.language})`
    );
  }

  if (bundle.level !== manifestEntry.level) {
    addError(
      `${label}: bundle.level (${bundle.level}) does not match manifest (${manifestEntry.level})`
    );
  }

  if (!Array.isArray(bundle.units) || bundle.units.length === 0) {
    addError(`${label}: units must be a non-empty array`);
    return { units: 0, lessons: 0, items: 0 };
  }

  const unitIds = new Set();
  let lessonCount = 0;
  let itemCount = 0;

  bundle.units.forEach((unit, unitIndex) => {
    const unitContext = `${label}/unit[${unitIndex}]`;

    if (!unit || typeof unit !== "object") {
      addError(`${unitContext}: unit must be an object`);
      return;
    }

    if (!isNonEmptyString(unit.id)) {
      addError(`${unitContext}: missing or empty unit.id`);
    } else if (unitIds.has(unit.id)) {
      addError(`${unitContext}: duplicate unit.id (${unit.id})`);
    } else {
      unitIds.add(unit.id);
    }

    if (!isNonEmptyString(unit.title)) {
      addError(`${unitContext}: missing or empty unit.title`);
    }

    if (!Array.isArray(unit.lessons) || unit.lessons.length === 0) {
      addError(`${unitContext}: lessons must be a non-empty array`);
      return;
    }

    const lessonIds = new Set();

    unit.lessons.forEach((lesson, lessonIndex) => {
      const lessonContext = `${unitContext}/lesson[${lessonIndex}]`;
      lessonCount += 1;

      if (!lesson || typeof lesson !== "object") {
        addError(`${lessonContext}: lesson must be an object`);
        return;
      }

      if (!isNonEmptyString(lesson.id)) {
        addError(`${lessonContext}: missing or empty lesson.id`);
      } else if (lessonIds.has(lesson.id)) {
        addError(`${lessonContext}: duplicate lesson.id (${lesson.id}) within unit`);
      } else {
        lessonIds.add(lesson.id);
      }

      if (!isNonEmptyString(lesson.title)) {
        addError(`${lessonContext}: missing or empty lesson.title`);
      }

      if (!Array.isArray(lesson.items) || lesson.items.length === 0) {
        addError(`${lessonContext}: items must be a non-empty array`);
        return;
      }

      lesson.items.forEach((item, itemIndex) => {
        itemCount += 1;
        validateItem({
          item,
          context: `${lessonContext}/item[${itemIndex}]`,
          bundleLanguage: manifestEntry.language,
          bundleLevel: manifestEntry.level,
          globalItemKeys,
        });
      });
    });
  });

  return {
    units: bundle.units.length,
    lessons: lessonCount,
    items: itemCount,
  };
};

const validateManifest = async () => {
  const manifestExists = await ensureFileExists(manifestPath, "Manifest");
  if (!manifestExists) {
    return null;
  }

  const manifest = await readJsonFile(manifestPath);
  if (!manifest) {
    return null;
  }

  if (!Array.isArray(manifest.bundles) || manifest.bundles.length === 0) {
    addError("manifest.json must contain a non-empty bundles array");
    return null;
  }

  const manifestKeys = new Set();
  const manifestPaths = new Set();

  manifest.bundles.forEach((entry, entryIndex) => {
    const entryContext = `manifest.bundles[${entryIndex}]`;

    if (!entry || typeof entry !== "object") {
      addError(`${entryContext}: entry must be an object`);
      return;
    }

    ["language", "level", "path"].forEach((field) => {
      if (!isNonEmptyString(entry[field])) {
        addError(`${entryContext}: missing or empty ${field}`);
      }
    });

    if (isNonEmptyString(entry.language) && entry.language !== entry.language.toLowerCase()) {
      addWarning(`${entryContext}: language should be lowercase (found ${entry.language})`);
    }

    if (isNonEmptyString(entry.level) && entry.level !== entry.level.toUpperCase()) {
      addWarning(`${entryContext}: level should be uppercase (found ${entry.level})`);
    }

    if (isNonEmptyString(entry.language) && isNonEmptyString(entry.level)) {
      const key = `${entry.language}:${entry.level}`;
      if (manifestKeys.has(key)) {
        addError(`${entryContext}: duplicate manifest language/level (${key})`);
      }
      manifestKeys.add(key);
    }

    if (isNonEmptyString(entry.path)) {
      if (manifestPaths.has(entry.path)) {
        addError(`${entryContext}: duplicate manifest path (${entry.path})`);
      }
      manifestPaths.add(entry.path);
    }
  });

  return manifest;
};

const main = async () => {
  const manifest = await validateManifest();
  if (!manifest) {
    process.exitCode = 1;
    return;
  }

  const globalItemKeys = new Set();
  let totalBundles = 0;
  let totalUnits = 0;
  let totalLessons = 0;
  let totalItems = 0;

  for (const entry of manifest.bundles) {
    if (!isNonEmptyString(entry.language) || !isNonEmptyString(entry.level) || !isNonEmptyString(entry.path)) {
      continue;
    }

    const bundlePath = path.join(processedDir, entry.path);
    const exists = await ensureFileExists(bundlePath, `Bundle ${entry.language}-${entry.level}`);
    if (!exists) {
      continue;
    }

    const bundle = await readJsonFile(bundlePath);
    if (!bundle) {
      continue;
    }

    totalBundles += 1;

    const summary = validateBundle({
      manifestEntry: entry,
      bundle,
      bundlePath,
      globalItemKeys,
    });

    totalUnits += summary.units;
    totalLessons += summary.lessons;
    totalItems += summary.items;
  }

  if (warnings.length > 0) {
    console.warn(`\n[validate:data] warnings (${warnings.length})`);
    warnings.forEach((warning) => console.warn(`- ${warning}`));
  }

  if (errors.length > 0) {
    console.error(`\n[validate:data] errors (${errors.length})`);
    errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
    return;
  }

  console.log("[validate:data] success");
  console.log(
    `[validate:data] bundles=${totalBundles} units=${totalUnits} lessons=${totalLessons} items=${totalItems}`
  );
};

await main();
