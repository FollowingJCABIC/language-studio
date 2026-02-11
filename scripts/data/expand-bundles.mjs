import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");
const processedDir = path.join(repoRoot, "public", "data", "processed");
const manifestPath = path.join(processedDir, "manifest.json");

const UNIT_COUNTS = {
  fr: 2,
  it: 3,
};

const TOPICS = {
  it: {
    A1: [
      {
        tag: "cafe",
        unitTitle: "Cafe Basics",
        noun: "il caffe",
        nounEn: "coffee",
        place: "il bar",
        placeEn: "the cafe",
        activity: "ordinare",
        activityEn: "ordering",
        person: "il cameriere",
        personEn: "the waiter",
        time: "la mattina",
        timeEn: "in the morning",
      },
      {
        tag: "family",
        unitTitle: "Family Introductions",
        noun: "la famiglia",
        nounEn: "family",
        place: "la casa",
        placeEn: "home",
        activity: "presentare",
        activityEn: "introducing people",
        person: "mia sorella",
        personEn: "my sister",
        time: "la sera",
        timeEn: "in the evening",
      },
      {
        tag: "routine",
        unitTitle: "Daily Routine",
        noun: "la routine",
        nounEn: "routine",
        place: "la scuola",
        placeEn: "school",
        activity: "studiare",
        activityEn: "studying",
        person: "il professore",
        personEn: "the teacher",
        time: "ogni giorno",
        timeEn: "every day",
      },
    ],
    A2: [
      {
        tag: "city",
        unitTitle: "City Navigation",
        noun: "la mappa",
        nounEn: "map",
        place: "il centro",
        placeEn: "city center",
        activity: "trovare",
        activityEn: "finding places",
        person: "la guida",
        personEn: "the guide",
        time: "nel pomeriggio",
        timeEn: "in the afternoon",
      },
      {
        tag: "errands",
        unitTitle: "Errands and Services",
        noun: "la prenotazione",
        nounEn: "booking",
        place: "l'ufficio",
        placeEn: "the office",
        activity: "confermare",
        activityEn: "confirming",
        person: "l'impiegato",
        personEn: "the clerk",
        time: "oggi",
        timeEn: "today",
      },
      {
        tag: "travel",
        unitTitle: "Travel Plans",
        noun: "il biglietto",
        nounEn: "ticket",
        place: "la stazione",
        placeEn: "the station",
        activity: "partire",
        activityEn: "departing",
        person: "il controllore",
        personEn: "the ticket inspector",
        time: "domani",
        timeEn: "tomorrow",
      },
    ],
    B1: [
      {
        tag: "projects",
        unitTitle: "Project Coordination",
        noun: "il progetto",
        nounEn: "project",
        place: "l'ufficio",
        placeEn: "the office",
        activity: "organizzare",
        activityEn: "organizing",
        person: "il collega",
        personEn: "the colleague",
        time: "questa settimana",
        timeEn: "this week",
      },
      {
        tag: "opinions",
        unitTitle: "Media and Opinions",
        noun: "l'articolo",
        nounEn: "article",
        place: "la redazione",
        placeEn: "the newsroom",
        activity: "discutere",
        activityEn: "discussing",
        person: "il redattore",
        personEn: "the editor",
        time: "stasera",
        timeEn: "this evening",
      },
      {
        tag: "health",
        unitTitle: "Health Habits",
        noun: "la salute",
        nounEn: "health",
        place: "la palestra",
        placeEn: "the gym",
        activity: "allenarsi",
        activityEn: "training",
        person: "il medico",
        personEn: "the doctor",
        time: "ogni settimana",
        timeEn: "every week",
      },
    ],
    B2: [
      {
        tag: "negotiation",
        unitTitle: "Negotiation Practice",
        noun: "la proposta",
        nounEn: "proposal",
        place: "la riunione",
        placeEn: "the meeting",
        activity: "negoziare",
        activityEn: "negotiating",
        person: "il cliente",
        personEn: "the client",
        time: "a breve",
        timeEn: "soon",
      },
      {
        tag: "policy",
        unitTitle: "Public Services",
        noun: "la procedura",
        nounEn: "procedure",
        place: "il comune",
        placeEn: "city hall",
        activity: "verificare",
        activityEn: "verifying",
        person: "il funzionario",
        personEn: "the official",
        time: "entro venerdi",
        timeEn: "by Friday",
      },
      {
        tag: "culture",
        unitTitle: "Cultural Events",
        noun: "la mostra",
        nounEn: "exhibition",
        place: "il museo",
        placeEn: "the museum",
        activity: "presentare",
        activityEn: "presenting",
        person: "il curatore",
        personEn: "the curator",
        time: "questo mese",
        timeEn: "this month",
      },
    ],
    C1: [
      {
        tag: "strategy",
        unitTitle: "Strategic Communication",
        noun: "la strategia",
        nounEn: "strategy",
        place: "il consiglio",
        placeEn: "the board",
        activity: "argomentare",
        activityEn: "arguing clearly",
        person: "la direzione",
        personEn: "leadership",
        time: "nel lungo periodo",
        timeEn: "in the long term",
      },
      {
        tag: "research",
        unitTitle: "Research Discussion",
        noun: "l'analisi",
        nounEn: "analysis",
        place: "il laboratorio",
        placeEn: "the lab",
        activity: "dimostrare",
        activityEn: "demonstrating",
        person: "il ricercatore",
        personEn: "the researcher",
        time: "nel prossimo trimestre",
        timeEn: "next quarter",
      },
      {
        tag: "leadership",
        unitTitle: "Leadership Decisions",
        noun: "la priorita",
        nounEn: "priority",
        place: "il dipartimento",
        placeEn: "the department",
        activity: "coordinare",
        activityEn: "coordinating",
        person: "il team",
        personEn: "the team",
        time: "ogni fase",
        timeEn: "in every phase",
      },
    ],
  },
  fr: {
    A1: [
      {
        tag: "cafe",
        unitTitle: "Cafe Basics",
        noun: "le cafe",
        nounEn: "coffee",
        place: "le cafe du coin",
        placeEn: "the neighborhood cafe",
        activity: "commander",
        activityEn: "ordering",
        person: "le serveur",
        personEn: "the waiter",
        time: "le matin",
        timeEn: "in the morning",
      },
      {
        tag: "family",
        unitTitle: "Family Introductions",
        noun: "la famille",
        nounEn: "family",
        place: "la maison",
        placeEn: "home",
        activity: "presenter",
        activityEn: "introducing people",
        person: "mon frere",
        personEn: "my brother",
        time: "le soir",
        timeEn: "in the evening",
      },
    ],
    A2: [
      {
        tag: "city",
        unitTitle: "City Logistics",
        noun: "le plan",
        nounEn: "map",
        place: "le centre-ville",
        placeEn: "the city center",
        activity: "trouver",
        activityEn: "finding places",
        person: "la receptionniste",
        personEn: "the receptionist",
        time: "cet apres-midi",
        timeEn: "this afternoon",
      },
      {
        tag: "travel",
        unitTitle: "Travel Planning",
        noun: "le billet",
        nounEn: "ticket",
        place: "la gare",
        placeEn: "the station",
        activity: "partir",
        activityEn: "departing",
        person: "le controleur",
        personEn: "the ticket inspector",
        time: "demain matin",
        timeEn: "tomorrow morning",
      },
    ],
    B1: [
      {
        tag: "projects",
        unitTitle: "Work Meetings",
        noun: "le projet",
        nounEn: "project",
        place: "la reunion",
        placeEn: "the meeting",
        activity: "organiser",
        activityEn: "organizing",
        person: "la collegue",
        personEn: "the colleague",
        time: "cette semaine",
        timeEn: "this week",
      },
      {
        tag: "media",
        unitTitle: "Media Discussion",
        noun: "l'article",
        nounEn: "article",
        place: "la redaction",
        placeEn: "the newsroom",
        activity: "analyser",
        activityEn: "analyzing",
        person: "le redacteur",
        personEn: "the editor",
        time: "ce soir",
        timeEn: "this evening",
      },
    ],
    B2: [
      {
        tag: "negotiation",
        unitTitle: "Professional Negotiation",
        noun: "la proposition",
        nounEn: "proposal",
        place: "la table ronde",
        placeEn: "the roundtable",
        activity: "negocier",
        activityEn: "negotiating",
        person: "le client",
        personEn: "the client",
        time: "dans les prochains jours",
        timeEn: "in the coming days",
      },
      {
        tag: "civic",
        unitTitle: "Civic Debate",
        noun: "la mesure",
        nounEn: "measure",
        place: "la mairie",
        placeEn: "city hall",
        activity: "defendre",
        activityEn: "defending",
        person: "la commission",
        personEn: "the committee",
        time: "avant vendredi",
        timeEn: "before Friday",
      },
    ],
    C1: [
      {
        tag: "policy",
        unitTitle: "Policy Analysis",
        noun: "la strategie",
        nounEn: "strategy",
        place: "le conseil",
        placeEn: "the board",
        activity: "argumenter",
        activityEn: "arguing clearly",
        person: "la direction",
        personEn: "leadership",
        time: "a long terme",
        timeEn: "in the long term",
      },
      {
        tag: "research",
        unitTitle: "Research Communication",
        noun: "l'analyse",
        nounEn: "analysis",
        place: "le laboratoire",
        placeEn: "the lab",
        activity: "demontrer",
        activityEn: "demonstrating",
        person: "la chercheuse",
        personEn: "the researcher",
        time: "au prochain trimestre",
        timeEn: "next quarter",
      },
    ],
  },
};

const buildLessonTemplates = ({ language, topic }) => {
  if (language === "it") {
    return [
      {
        title: `${topic.unitTitle}: Core Vocabulary`,
        items: [
          { type: "word", text: topic.noun, translation: topic.nounEn, pos: "noun" },
          { type: "word", text: topic.place, translation: topic.placeEn, pos: "noun" },
          { type: "word", text: topic.activity, translation: topic.activityEn, pos: "verb" },
          {
            type: "phrase",
            text: `Parlo con ${topic.person}.`,
            translation: `I speak with ${topic.personEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Studio ${topic.noun} ${topic.time}.`,
            translation: `I study ${topic.nounEn} ${topic.timeEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Uso ${topic.place} per praticare ${topic.activity}.`,
            translation: `I use ${topic.placeEn} to practice ${topic.activityEn}.`,
            pos: "phrase",
          },
        ],
      },
      {
        title: `${topic.unitTitle}: Useful Questions`,
        items: [
          {
            type: "phrase",
            text: `Dove si trova ${topic.place}?`,
            translation: `Where is ${topic.placeEn}?`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Quando inizi ${topic.activity}?`,
            translation: `When do you start ${topic.activityEn}?`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Con chi discuti di ${topic.noun}?`,
            translation: `Who do you discuss ${topic.nounEn} with?`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Quanto tempo dedichi a ${topic.activity}?`,
            translation: `How much time do you dedicate to ${topic.activityEn}?`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Puoi spiegare ${topic.noun} in modo semplice?`,
            translation: `Can you explain ${topic.nounEn} in a simple way?`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Perche scegli ${topic.place}?`,
            translation: `Why do you choose ${topic.placeEn}?`,
            pos: "phrase",
          },
        ],
      },
      {
        title: `${topic.unitTitle}: Everyday Responses`,
        items: [
          {
            type: "phrase",
            text: `Di solito inizio ${topic.activity} ${topic.time}.`,
            translation: `I usually start ${topic.activityEn} ${topic.timeEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Preferisco ${topic.place} perche e pratico.`,
            translation: `I prefer ${topic.placeEn} because it is practical.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Ne parlo spesso con ${topic.person}.`,
            translation: `I often talk about it with ${topic.personEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Vorrei migliorare in ${topic.activity}.`,
            translation: `I would like to improve in ${topic.activityEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Ho bisogno di piu pratica su ${topic.noun}.`,
            translation: `I need more practice on ${topic.nounEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `Possiamo rivedere tutto con calma.`,
            translation: `We can review everything calmly.`,
            pos: "phrase",
          },
        ],
      },
      {
        title: `${topic.unitTitle}: Mini Dialogues`,
        items: [
          {
            type: "phrase",
            text: `A: Parliamo di ${topic.noun} oggi.`,
            translation: `A: Let's talk about ${topic.nounEn} today.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `B: Va bene, iniziamo ${topic.time}.`,
            translation: `B: Sounds good, let's start ${topic.timeEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `A: Ci vediamo a ${topic.place}.`,
            translation: `A: Let's meet at ${topic.placeEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `B: Perfetto, porto le note su ${topic.noun}.`,
            translation: `B: Perfect, I will bring notes on ${topic.nounEn}.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `A: Chiediamo anche a ${topic.person}.`,
            translation: `A: Let's ask ${topic.personEn} too.`,
            pos: "phrase",
          },
          {
            type: "phrase",
            text: `B: Ottima idea, cosi pratichiamo meglio.`,
            translation: `B: Great idea, that way we practice better.`,
            pos: "phrase",
          },
        ],
      },
    ];
  }

  return [
    {
      title: `${topic.unitTitle}: Core Vocabulary`,
      items: [
        { type: "word", text: topic.noun, translation: topic.nounEn, pos: "noun" },
        { type: "word", text: topic.place, translation: topic.placeEn, pos: "noun" },
        { type: "word", text: topic.activity, translation: topic.activityEn, pos: "verb" },
        {
          type: "phrase",
          text: `Je parle avec ${topic.person}.`,
          translation: `I speak with ${topic.personEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `J'etudie ${topic.noun} ${topic.time}.`,
          translation: `I study ${topic.nounEn} ${topic.timeEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `J'utilise ${topic.place} pour pratiquer ${topic.activity}.`,
          translation: `I use ${topic.placeEn} to practice ${topic.activityEn}.`,
          pos: "phrase",
        },
      ],
    },
    {
      title: `${topic.unitTitle}: Useful Questions`,
      items: [
        {
          type: "phrase",
          text: `Ou se trouve ${topic.place} ?`,
          translation: `Where is ${topic.placeEn}?`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `Quand commences-tu ${topic.activity} ?`,
          translation: `When do you start ${topic.activityEn}?`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `Avec qui discutes-tu de ${topic.noun} ?`,
          translation: `Who do you discuss ${topic.nounEn} with?`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `Combien de temps consacres-tu a ${topic.activity} ?`,
          translation: `How much time do you dedicate to ${topic.activityEn}?`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `Peux-tu expliquer ${topic.noun} simplement ?`,
          translation: `Can you explain ${topic.nounEn} simply?`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `Pourquoi choisis-tu ${topic.place} ?`,
          translation: `Why do you choose ${topic.placeEn}?`,
          pos: "phrase",
        },
      ],
    },
    {
      title: `${topic.unitTitle}: Everyday Responses`,
      items: [
        {
          type: "phrase",
          text: `En general, je commence ${topic.activity} ${topic.time}.`,
          translation: `In general, I start ${topic.activityEn} ${topic.timeEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `Je prefere ${topic.place} parce que c'est pratique.`,
          translation: `I prefer ${topic.placeEn} because it is practical.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `J'en parle souvent avec ${topic.person}.`,
          translation: `I often talk about it with ${topic.personEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `Je veux progresser en ${topic.activity}.`,
          translation: `I want to improve in ${topic.activityEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `J'ai besoin de plus de pratique sur ${topic.noun}.`,
          translation: `I need more practice on ${topic.nounEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `On peut revoir tout cela calmement.`,
          translation: `We can review all this calmly.`,
          pos: "phrase",
        },
      ],
    },
    {
      title: `${topic.unitTitle}: Mini Dialogues`,
      items: [
        {
          type: "phrase",
          text: `A: Parlons de ${topic.noun} aujourd'hui.`,
          translation: `A: Let's talk about ${topic.nounEn} today.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `B: D'accord, on commence ${topic.time}.`,
          translation: `B: Agreed, we start ${topic.timeEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `A: On se retrouve a ${topic.place}.`,
          translation: `A: We will meet at ${topic.placeEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `B: Parfait, j'apporte des notes sur ${topic.noun}.`,
          translation: `B: Perfect, I will bring notes on ${topic.nounEn}.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `A: Invitons aussi ${topic.person}.`,
          translation: `A: Let's invite ${topic.personEn} too.`,
          pos: "phrase",
        },
        {
          type: "phrase",
          text: `B: Bonne idee, on progressera plus vite.`,
          translation: `B: Good idea, we will progress faster.`,
          pos: "phrase",
        },
      ],
    },
  ];
};

const buildGeneratedUnit = ({ language, level, topic, unitIndex }) => {
  const lessons = buildLessonTemplates({ language, topic }).map((lessonTemplate, lessonIndex) => {
    const lessonId = `${language}_${level.toLowerCase()}_gen_u${unitIndex + 1}_l${lessonIndex + 1}`;
    const items = lessonTemplate.items.map((itemTemplate, itemIndex) => ({
      id: `${lessonId}_i${itemIndex + 1}`,
      source: "curated",
      license: "Proprietary (app-owned)",
      attribution: "Created in-house",
      language,
      type: itemTemplate.type,
      text: itemTemplate.text,
      translation: itemTemplate.translation,
      pos: itemTemplate.pos,
      tags: [level, topic.tag],
    }));

    return {
      id: lessonId,
      title: lessonTemplate.title,
      items,
    };
  });

  return {
    id: `${language}_${level.toLowerCase()}_gen_u${unitIndex + 1}`,
    title: `Expansion: ${topic.unitTitle}`,
    lessons,
  };
};

const summarizeBundle = (bundle) => {
  const lessonCount = bundle.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
  const itemCount = bundle.units.reduce(
    (sum, unit) => sum + unit.lessons.reduce((inner, lesson) => inner + lesson.items.length, 0),
    0
  );

  return {
    units: bundle.units.length,
    lessons: lessonCount,
    items: itemCount,
  };
};

const run = async () => {
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const bundles = manifest.bundles ?? [];

  if (bundles.length === 0) {
    throw new Error("Manifest has no bundles.");
  }

  for (const entry of bundles) {
    const language = entry.language;
    const level = entry.level;
    const bundlePath = path.join(processedDir, entry.path);
    const bundle = JSON.parse(await readFile(bundlePath, "utf8"));

    const targetUnitCount = UNIT_COUNTS[language] ?? 2;
    const topics = TOPICS[language]?.[level] ?? [];

    if (topics.length < targetUnitCount) {
      throw new Error(
        `Not enough topics for ${language}-${level}. Needed ${targetUnitCount}, found ${topics.length}.`
      );
    }

    const existingUnits = (bundle.units ?? []).filter((unit) => !unit.id.includes("_gen_"));
    const generatedUnits = topics
      .slice(0, targetUnitCount)
      .map((topic, unitIndex) => buildGeneratedUnit({ language, level, topic, unitIndex }));

    bundle.units = [...existingUnits, ...generatedUnits];
    await writeFile(bundlePath, `${JSON.stringify(bundle, null, 2)}\n`, "utf8");

    const summary = summarizeBundle(bundle);
    console.log(
      `[expand:data] ${language}-${level}: units=${summary.units} lessons=${summary.lessons} items=${summary.items}`
    );
  }

  console.log("[expand:data] completed");
};

run().catch((error) => {
  console.error(`[expand:data] failed: ${error.message}`);
  process.exitCode = 1;
});
