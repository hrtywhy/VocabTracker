// Learn hub content: question-type drills, Editor's Challenges, transcription
// sentences and the study roadmap. All passages and scripts are original.
// Listening scripts are read aloud by the browser voice, like the practice sets.

import type { PracticeSet } from "@/content/ielts";

/* ------------------------------------------------------------------ */
/* Drills: one IELTS question type per set                              */
/* ------------------------------------------------------------------ */

export type Drill = {
  set: PracticeSet;
  questionType: string;
  level: 1 | 2 | 3;
  cefr: "A2" | "B1" | "B2" | "C1";
};

const TFNG_RULES = [
  "TRUE: the passage says the same thing, often in different words.",
  "FALSE: the passage says the opposite.",
  "NOT GIVEN: the passage doesn't say. Don't use your own knowledge.",
  "Watch words like always, all, never and only: they often make a statement FALSE.",
];
const COMPLETION_RULES = [
  "Check the word limit first. Going over it makes the answer wrong.",
  "Predict the kind of word you need (noun, number, adjective) before you look.",
  "Copy the spelling exactly from the passage or recording.",
];

export const drills: Drill[] = [
  {
    questionType: "True / False / Not Given",
    level: 1,
    cefr: "B1",
    set: {
      id: "drill-tfng-vertical-farms",
      skill: "reading",
      title: "Vertical Farms",
      level: "B1 · 7 questions",
      minutes: 9,
      intro: "Read the passage. Decide if each statement agrees with the information (TRUE), contradicts it (FALSE), or isn't covered (NOT GIVEN).",
      rules: TFNG_RULES,
      passage: [
        "In a former warehouse on the edge of Singapore, lettuce grows in stacked trays under pink LED lights. Vertical farms like this one grow crops indoors, in layers, without soil. Supporters say they use up to 95 percent less water than traditional fields because the water is recycled through the system.",
        "The farms also avoid many of the risks of outdoor agriculture. There are no storms, droughts or pests to destroy a harvest, so a crop can be planned to the day. Because the farms are close to city shops, vegetables can be sold within hours of being picked.",
        "Energy is the main problem. Lights and air conditioning run day and night, and in countries where electricity comes from coal, the carbon cost can be higher than that of importing vegetables. Several large vertical farming companies in Europe and the United States closed between 2022 and 2024 after energy prices rose.",
        "For now, most vertical farms grow leafy greens and herbs, which are light, grow quickly and sell at high prices. Growing staple crops such as wheat or rice indoors remains far too expensive.",
      ],
      questions: [
        { id: "q1", type: "tfng", prompt: "Vertical farms grow crops without soil.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "TRUE", explanation: "Paragraph 1: they grow crops \"indoors, in layers, without soil\"." },
        { id: "q2", type: "tfng", prompt: "Vertical farms use no water at all.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "They use up to 95% less water, which still means some water." },
        { id: "q3", type: "tfng", prompt: "The farm in Singapore was built by a government agency.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "NOT GIVEN", explanation: "The passage never says who built it." },
        { id: "q4", type: "tfng", prompt: "Harvests in vertical farms can be planned precisely.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "TRUE", explanation: "Paragraph 2: \"a crop can be planned to the day\"." },
        { id: "q5", type: "tfng", prompt: "Vertical farms always have a lower carbon cost than imported vegetables.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "Paragraph 3: with coal power, the carbon cost \"can be higher\". 'Always' makes it false." },
        { id: "q6", type: "tfng", prompt: "Some vertical farming companies closed after energy became more expensive.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "TRUE", explanation: "Paragraph 3: several closed \"after energy prices rose\"." },
        { id: "q7", type: "tfng", prompt: "Rice is now grown cheaply in vertical farms.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "Paragraph 4: growing rice indoors \"remains far too expensive\"." },
      ],
    },
  },
  {
    questionType: "Matching headings",
    level: 2,
    cefr: "B1",
    set: {
      id: "drill-headings-bicycle",
      skill: "reading",
      title: "The Story of the Bicycle",
      level: "B1 · 4 questions",
      minutes: 8,
      intro: "Choose the best heading for each paragraph. There are more headings than paragraphs.",
      rules: [
        "Read the headings first, then read each paragraph for its main idea, not its details.",
        "A heading that matches one detail is usually a trap. It must cover the whole paragraph.",
        "Do the easiest paragraphs first, then choose from the headings that are left.",
      ],
      passage: [
        "A. The first machine that looked like a bicycle appeared in Germany in 1817. It had two wheels and a wooden frame, but no pedals: riders pushed it along with their feet. Its inventor, Karl Drais, hoped it would replace horses, which had become expensive to feed after a series of poor harvests.",
        "B. Pedals arrived in the 1860s, fixed directly to the front wheel. To go faster, makers made the front wheel bigger and bigger, producing the famous 'penny-farthing'. It was fast but dangerous: a rider sat high above the ground, and a small stone could throw them over the handlebars.",
        "C. The 'safety bicycle' of the 1880s solved this problem. It had two wheels of equal size and a chain that drove the back wheel, much like a modern bike. Air-filled rubber tyres, added a few years later, made the ride far more comfortable.",
        "D. Cheap, safe bicycles changed daily life. Workers could live further from factories, and young people could travel to nearby towns without a horse or a train ticket. In many countries the bicycle also gave women a new freedom of movement, and clothing styles changed to make riding easier.",
      ],
      questions: (["A", "B", "C", "D"] as const).map((p, i) => ({
        id: `q${i + 1}`,
        type: "mcq" as const,
        prompt: `Paragraph ${p}`,
        options: [
          "A design that lowered the risk of riding",
          "How the bicycle changed society",
          "A machine with no way to pedal",
          "The rise of bicycle racing",
          "Speed at a dangerous price",
          "Why bicycles became expensive",
        ],
        answer: [
          "A machine with no way to pedal",
          "Speed at a dangerous price",
          "A design that lowered the risk of riding",
          "How the bicycle changed society",
        ][i],
        explanation: [
          "Paragraph A's main idea: the first machine had \"no pedals\". Horses are only a detail.",
          "Paragraph B: the penny-farthing \"was fast but dangerous\".",
          "Paragraph C: the 'safety bicycle' \"solved this problem\" of danger.",
          "Paragraph D: bicycles \"changed daily life\" for workers, young people and women.",
        ][i],
      })),
    },
  },
  {
    questionType: "Sentence completion",
    level: 2,
    cefr: "B2",
    set: {
      id: "drill-completion-sleep",
      skill: "reading",
      title: "Sleep and Memory",
      level: "B2 · 6 questions",
      minutes: 8,
      intro: "Complete each sentence with ONE WORD OR A NUMBER from the passage.",
      rules: COMPLETION_RULES,
      passage: [
        "Scientists have long suspected that sleep helps us remember. Recent studies suggest the effect is strongest during deep sleep, when the brain replays the day's experiences and moves important information from short-term to long-term storage.",
        "In one experiment, students learned a list of word pairs in the evening. Half then slept for eight hours; the other half stayed awake. The next morning, the students who had slept recalled around 20 percent more pairs.",
        "Naps can help too. A nap of about 20 minutes improved alertness, while a longer nap of 90 minutes, which included deep sleep, improved memory for facts learned earlier that day.",
        "Researchers warn that the benefits disappear if sleep is cut short. Staying up late to study, a habit common among students before exams, may therefore reduce how much they remember.",
      ],
      questions: [
        { id: "q1", type: "gap", prompt: "The memory effect is strongest during ______ sleep.", answer: "deep", explanation: "Paragraph 1: \"strongest during deep sleep\"." },
        { id: "q2", type: "gap", prompt: "During sleep, information moves from short-term to long-term ______.", answer: "storage", explanation: "Paragraph 1: \"from short-term to long-term storage\"." },
        { id: "q3", type: "gap", prompt: "In the experiment, students learned word ______ in the evening.", answer: "pairs", explanation: "Paragraph 2: \"a list of word pairs\"." },
        { id: "q4", type: "gap", prompt: "Students who slept recalled about ______ percent more.", answer: "20|twenty", explanation: "Paragraph 2: \"around 20 percent more pairs\"." },
        { id: "q5", type: "gap", prompt: "A 20-minute nap improved ______.", answer: "alertness", explanation: "Paragraph 3: a 20-minute nap \"improved alertness\"." },
        { id: "q6", type: "gap", prompt: "Staying up late before ______ may reduce memory.", answer: "exams|exam", explanation: "Paragraph 4: \"a habit common among students before exams\"." },
      ],
    },
  },
  {
    questionType: "Multiple choice",
    level: 3,
    cefr: "B2",
    set: {
      id: "drill-mcq-microplastics",
      skill: "reading",
      title: "Microplastics in Rivers",
      level: "B2 · 5 questions",
      minutes: 8,
      intro: "Choose the correct answer for each question.",
      rules: [
        "Find the part of the passage the question is about, then read it closely.",
        "Wrong options often repeat words from the passage but change the meaning.",
        "Rule out options you can prove wrong before you choose.",
      ],
      passage: [
        "Microplastics are pieces of plastic smaller than five millimetres. Most do not start small: they break off larger items such as bottles, bags and synthetic clothing as these are worn down by sun, water and washing.",
        "Rivers carry a large share of these particles to the sea. A 2023 survey of 30 European rivers found microplastics in every sample, with the highest levels downstream of large cities and wastewater treatment plants.",
        "Treatment plants remove most particles from wastewater, but the plastic does not disappear. It collects in sludge, which in many countries is spread on farmland as fertiliser, allowing particles to wash back into rivers when it rains.",
        "Scientists still do not know how harmful microplastics are to human health. What is clearer is the effect on river life: small fish and insects that swallow particles eat less real food and grow more slowly.",
      ],
      questions: [
        { id: "q1", type: "mcq", prompt: "Where do most microplastics come from?", options: ["Factories that make tiny plastic beads", "Larger plastic items that break down", "Plastic dumped directly into the sea", "Natural materials in rivers"], answer: "Larger plastic items that break down", explanation: "Paragraph 1: \"they break off larger items\"." },
        { id: "q2", type: "mcq", prompt: "Where did the 2023 survey find the highest levels?", options: ["In mountain streams", "Close to the sea", "Downstream of cities and treatment plants", "Equally in every river"], answer: "Downstream of cities and treatment plants", explanation: "Paragraph 2 names these places. Microplastics were in every sample, but not at equal levels." },
        { id: "q3", type: "mcq", prompt: "What happens to plastic removed by treatment plants?", options: ["It is burned", "It ends up in sludge that can return to rivers", "It is recycled into bottles", "It dissolves in water"], answer: "It ends up in sludge that can return to rivers", explanation: "Paragraph 3: it collects in sludge spread on farmland, then washes back when it rains." },
        { id: "q4", type: "mcq", prompt: "What does the writer say about human health?", options: ["Microplastics are proven to be harmless", "The risk is not yet known", "Microplastics cause serious disease", "Only children are affected"], answer: "The risk is not yet known", explanation: "Paragraph 4: scientists \"still do not know how harmful\" they are." },
        { id: "q5", type: "mcq", prompt: "How are small fish affected?", options: ["They grow faster", "They eat less real food", "They leave the river", "They are not affected"], answer: "They eat less real food", explanation: "Paragraph 4: they \"eat less real food and grow more slowly\"." },
      ],
    },
  },
  {
    questionType: "Form completion",
    level: 1,
    cefr: "A2",
    set: {
      id: "drill-form-gym",
      skill: "listening",
      title: "Joining a Gym",
      level: "A2 · 8 questions",
      minutes: 7,
      intro: "Listen to a phone call and complete the form. Write ONE WORD AND/OR A NUMBER for each answer.",
      rules: [...COMPLETION_RULES, "Names are often spelled out. Write the letters as you hear them."],
      script:
        "Good morning, Riverside Gym. How can I help? Hi, I'd like to join the gym. Of course. Can I take your surname? Yes, it's Harlow. H, A, R, L, O, W. Thank you. And your first name? Maya. Lovely. What's your date of birth? The fourteenth of March, two thousand and one. Which membership would you like? We have off-peak, which is twenty-two pounds a month, and full-time, which is thirty-five. Off-peak, please. I usually come in the afternoon. No problem. Off-peak covers weekdays until four o'clock. And how did you hear about us? A friend recommended you. Great. Finally, is there anything we should know, such as an injury? I hurt my knee last year, so I'd like to avoid running. I'll note that for your trainer. Your first session is on Thursday at two.",
      questions: [
        { id: "q1", type: "gap", prompt: "Surname: ______", answer: "harlow", explanation: "She spells it: H, A, R, L, O, W." },
        { id: "q2", type: "gap", prompt: "Date of birth: 14 ______ 2001", answer: "march", explanation: "\"The fourteenth of March, two thousand and one.\"" },
        { id: "q3", type: "gap", prompt: "Membership type: ______", answer: "off-peak|off peak|offpeak", explanation: "\"Off-peak, please.\"" },
        { id: "q4", type: "gap", prompt: "Cost per month: £______", answer: "22|twenty-two|twenty two", explanation: "Off-peak is \"twenty-two pounds a month\"." },
        { id: "q5", type: "gap", prompt: "Off-peak ends on weekdays at ______", answer: "4|four|4pm|4 pm|four oclock|4:00", explanation: "\"Off-peak covers weekdays until four o'clock.\"" },
        { id: "q6", type: "gap", prompt: "Heard about the gym from a ______", answer: "friend", explanation: "\"A friend recommended you.\"" },
        { id: "q7", type: "gap", prompt: "Injury: ______", answer: "knee", explanation: "\"I hurt my knee last year.\"" },
        { id: "q8", type: "gap", prompt: "First session: ______ at 2 pm", answer: "thursday", explanation: "\"Your first session is on Thursday at two.\"" },
      ],
    },
  },
  {
    questionType: "Singular or plural",
    level: 1,
    cefr: "B1",
    set: {
      id: "drill-plural-homestay",
      skill: "listening",
      title: "Booking a Homestay",
      level: "B1 · 6 questions",
      minutes: 6,
      intro: "Complete the notes with ONE WORD AND/OR A NUMBER. Check singular and plural carefully: a missing -s is marked wrong.",
      rules: ["Listen for the -s at the end of nouns.", "Look at the words around the gap: 'two', 'a' and 'some' tell you singular or plural.", ...COMPLETION_RULES.slice(0, 1)],
      script:
        "Hello, Greenway Homestays. Hi, I'm arriving in Brisbane next month and I need a homestay. Certainly. How long will you stay? Twelve weeks. And do you have any dietary needs? I don't eat nuts. Noted. Most of our families live in the suburbs, so you'll need to take two buses to the language school. That's fine. Is there anything you'd like in your room? A desk, please, and a lamp. No problem. The weekly price includes breakfast and dinner, and towels and sheets are provided. Great, thank you.",
      questions: [
        { id: "q1", type: "gap", prompt: "Length of stay: ______ weeks", answer: "12|twelve", explanation: "\"Twelve weeks.\"" },
        { id: "q2", type: "gap", prompt: "Doesn't eat: ______", answer: "nuts", explanation: "\"I don't eat nuts.\" Plural." },
        { id: "q3", type: "gap", prompt: "Travel to school: two ______", answer: "buses", explanation: "\"take two buses\". 'Two' means plural." },
        { id: "q4", type: "gap", prompt: "In the room: a desk and a ______", answer: "lamp", explanation: "\"A desk, please, and a lamp.\" 'A' means singular." },
        { id: "q5", type: "gap", prompt: "Price includes breakfast and ______", answer: "dinner", explanation: "\"includes breakfast and dinner\"." },
        { id: "q6", type: "gap", prompt: "Provided: towels and ______", answer: "sheets", explanation: "\"towels and sheets are provided\". Plural." },
      ],
    },
  },
  {
    questionType: "Multiple choice",
    level: 2,
    cefr: "B1",
    set: {
      id: "drill-mcq-campus",
      skill: "listening",
      title: "A Campus Tour",
      level: "B1 · 5 questions",
      minutes: 7,
      intro: "Listen to a student guide and choose the correct answer.",
      rules: [
        "Read the questions before the recording starts and underline the key words.",
        "The speaker often mentions more than one option. Listen for the one that answers the question.",
        "Answers come in the same order as the questions.",
      ],
      script:
        "Welcome to Northfield University. I'm Tom, and I'll be showing you around today. We're starting here at the main library, which is open twenty-four hours a day during exam periods, and until midnight for the rest of the year. If you need a quiet place, go to the third floor. The ground floor is for group work, so it can get noisy. Next to the library is the sports centre. Students can use the gym free of charge, but you'll need to book the swimming pool online, and there's a small fee for that. Opposite the sports centre is the student union building. That's where you'll find the careers office. They help with CVs and part-time jobs, and I'd recommend booking an appointment in your first term rather than waiting until your final year. Finally, a word about food. The main cafeteria closes at seven, so if you have evening classes, use the café in the science building, which stays open until nine.",
      questions: [
        { id: "q1", type: "mcq", prompt: "During exam periods, the library is open", options: ["until midnight", "twenty-four hours a day", "until nine", "only on weekdays"], answer: "twenty-four hours a day", explanation: "\"open twenty-four hours a day during exam periods\". Midnight is for the rest of the year." },
        { id: "q2", type: "mcq", prompt: "Where should students go for quiet study?", options: ["The ground floor", "The second floor", "The third floor", "The student union"], answer: "The third floor", explanation: "\"If you need a quiet place, go to the third floor.\"" },
        { id: "q3", type: "mcq", prompt: "What do students have to pay for?", options: ["Using the gym", "Using the swimming pool", "Joining the library", "Visiting the careers office"], answer: "Using the swimming pool", explanation: "The gym is free; the pool has \"a small fee\"." },
        { id: "q4", type: "mcq", prompt: "When does Tom suggest visiting the careers office?", options: ["In the first term", "In the final year", "Before arriving", "During exams"], answer: "In the first term", explanation: "\"booking an appointment in your first term rather than waiting until your final year\"." },
        { id: "q5", type: "mcq", prompt: "Which place stays open latest in the evening?", options: ["The main cafeteria", "The café in the science building", "The sports centre", "The student union"], answer: "The café in the science building", explanation: "The cafeteria closes at seven; the café \"stays open until nine\"." },
      ],
    },
  },
  {
    questionType: "Sentence completion",
    level: 3,
    cefr: "B2",
    set: {
      id: "drill-completion-coral",
      skill: "listening",
      title: "Lecture: Coral Reefs",
      level: "B2 · 6 questions",
      minutes: 7,
      intro: "Listen to part of a lecture. Complete each sentence with ONE WORD ONLY.",
      rules: COMPLETION_RULES,
      script:
        "Today I want to look at coral reefs, which cover less than one percent of the ocean floor but support around a quarter of all marine species. Corals are animals, not plants, but they depend on tiny algae that live inside them. The algae produce food through photosynthesis and give corals their colour. When the water becomes too warm, corals push the algae out and turn white. This is known as bleaching. A bleached coral is not dead, but if high temperatures continue for several weeks, it may starve. Reefs also protect coastlines. They reduce the energy of waves by up to ninety-seven percent, which helps prevent erosion. Some researchers are now growing heat-resistant corals in laboratories and planting them on damaged reefs.",
      questions: [
        { id: "q1", type: "gap", prompt: "Reefs support around a ______ of all marine species.", answer: "quarter", explanation: "\"support around a quarter of all marine species\"." },
        { id: "q2", type: "gap", prompt: "Corals depend on tiny ______ that live inside them.", answer: "algae", explanation: "\"they depend on tiny algae\"." },
        { id: "q3", type: "gap", prompt: "When the water is too warm, corals turn ______.", answer: "white", explanation: "\"corals push the algae out and turn white\"." },
        { id: "q4", type: "gap", prompt: "If high temperatures last for several ______, a coral may starve.", answer: "weeks", explanation: "\"continue for several weeks\"." },
        { id: "q5", type: "gap", prompt: "By reducing wave energy, reefs help prevent ______.", answer: "erosion", explanation: "\"which helps prevent erosion\"." },
        { id: "q6", type: "gap", prompt: "Heat-resistant corals are grown in ______.", answer: "laboratories|labs", explanation: "\"growing heat-resistant corals in laboratories\"." },
      ],
    },
  },
];

export const findDrill = (id: string | null) => drills.find((d) => d.set.id === id) ?? null;

/* ------------------------------------------------------------------ */
/* Editor's Challenge                                                   */
/* Errors are written {wrong|right|why}. Everything else is correct.    */
/* ------------------------------------------------------------------ */

export type EditorChallenge = {
  id: string;
  level: number;
  title: string;
  focus: string;
  task: string;
  text: string;
};

export const editorChallenges: EditorChallenge[] = [
  {
    id: "online-learning",
    level: 1,
    title: "Online learning",
    focus: "Articles and countable nouns",
    task: "Task 2: Is online learning as effective as classroom learning?",
    text:
      "Nowadays, online learning is {a|an|Use 'an' before a vowel sound: an important.} important part of education. Many universities offer {course|courses|After 'many', a countable noun must be plural.} that students can take from home, and this gives them more {freedoms|freedom|'Freedom' is uncountable here, so it has no plural.}. However, studying alone requires {the discipline|discipline|No article: we mean discipline in general, not a specific one.}. Without {teacher|a teacher|A singular countable noun needs an article.} in the room, some learners find it hard to stay motivated. In my opinion, the best approach combines online lessons with regular face-to-face {meeting|meetings|'Regular' meetings happen many times, so the noun is plural.}.",
  },
  {
    id: "working-from-home",
    level: 2,
    title: "Working from home",
    focus: "Subject–verb agreement and tense",
    task: "Task 2: Working from home has more advantages than disadvantages. Do you agree?",
    text:
      "Since 2020, the number of people who work from home {have|has|The subject is 'the number', which is singular.} grown sharply. Many employees {says|say|'Employees' is plural, so the verb has no -s.} that they save time because they {doesn't|don't|The plural subject 'they' takes 'don't'.} have to commute. Last year, my company {allows|allowed|'Last year' is finished time, so use the past simple.} staff to work remotely three days a week. Since then, productivity {rose|has risen|'Since then' connects the past to now, so use the present perfect.}, but some managers {worries|worry|The plural subject 'managers' takes 'worry'.} that teamwork is becoming weaker.",
  },
  {
    id: "technology-and-study",
    level: 3,
    title: "Technology and study",
    focus: "Word forms",
    task: "Task 2: Has technology made studying easier or harder?",
    text:
      "Technology has had a {significance|significant|An adjective is needed before the noun 'impact'.} impact on how students learn. Smartphones allow learners to find information {instant|instantly|An adverb is needed to describe how they find it.}, which makes research more {efficiency|efficient|After 'makes research more', an adjective is needed.}. However, constant notifications can be a serious {distract|distraction|After 'a serious', a noun is needed.}. Schools should teach students to use their devices {responsibility|responsibly|An adverb is needed to describe how they use devices.} and to think {critical|critically|An adverb is needed after the verb 'think'.} about what they read online.",
  },
  {
    id: "traffic",
    level: 4,
    title: "Traffic in cities",
    focus: "Prepositions and collocations",
    task: "Task 2: What can governments do to reduce traffic in cities?",
    text:
      "Many large cities suffer {of|from|We say 'suffer from' a problem.} heavy traffic, and this has a negative effect {to|on|We say 'an effect on' something.} people's health. One solution is to invest {on|in|We say 'invest in' something.} public transport. When buses are cheap and reliable, fewer people depend {of|on|We say 'depend on'.} their cars. Governments could also {make|take|The collocation is 'take steps'.} steps to reduce traffic, for example by charging drivers who enter the city centre {in|at|We say 'at peak times'.} peak times.",
  },
];

export type EditorToken =
  | { kind: "word"; text: string; index: number }
  | { kind: "error"; wrong: string; right: string; why: string; index: number }
  | { kind: "space"; text: string };

/** Split a challenge into clickable tokens. Each word and each error is one token. */
export function tokenizeChallenge(text: string): EditorToken[] {
  const out: EditorToken[] = [];
  let index = 0;
  const re = /\{([^|}]*)\|([^|}]*)\|([^}]*)\}/g;
  let last = 0;
  const pushPlain = (chunk: string) => {
    for (const part of chunk.split(/(\s+)/)) {
      if (!part) continue;
      // Whitespace and punctuation that follows an error ("rose," → "rose" + ",") are not clickable.
      if (/^\s+$/.test(part) || /^[.,;:!?)]+$/.test(part)) out.push({ kind: "space", text: part });
      else out.push({ kind: "word", text: part, index: index++ });
    }
  };
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    pushPlain(text.slice(last, m.index));
    out.push({ kind: "error", wrong: m[1], right: m[2], why: m[3], index: index++ });
    last = m.index + m[0].length;
  }
  pushPlain(text.slice(last));
  return out;
}

/* ------------------------------------------------------------------ */
/* Transcription challenge                                              */
/* ------------------------------------------------------------------ */

export type Transcription = {
  id: string;
  level: number;
  cefr: "A2" | "B1" | "B2" | "C1";
  title: string;
  sentence: string;
  words: { word: string; meaning: string; id: string }[];
};

export const transcriptions: Transcription[] = [
  { id: "t1", level: 1, cefr: "A2", title: "A walk to work", sentence: "I usually take the bus to work, but today I walked because the weather was lovely.", words: [{ word: "usually", meaning: "most of the time", id: "biasanya" }, { word: "lovely", meaning: "very pleasant", id: "indah, menyenangkan" }] },
  { id: "t2", level: 1, cefr: "B1", title: "The last train", sentence: "Could you tell me what time the last train to the airport leaves?", words: [{ word: "could you tell me", meaning: "a polite way to start a question; the word order after it is like a statement", id: "bisakah Anda memberi tahu saya" }] },
  { id: "t3", level: 2, cefr: "B1", title: "Plastic bags", sentence: "Plastic bags are cheap to produce, but they take hundreds of years to break down.", words: [{ word: "produce", meaning: "to make, especially in large amounts", id: "memproduksi" }, { word: "break down", meaning: "to decay into smaller parts", id: "terurai" }] },
  { id: "t4", level: 2, cefr: "B1", title: "Staying active", sentence: "Regular exercise improves your mood and helps you sleep better at night.", words: [{ word: "regular", meaning: "happening often, at even intervals", id: "rutin" }, { word: "mood", meaning: "how you feel at a particular time", id: "suasana hati" }] },
  { id: "t5", level: 3, cefr: "B2", title: "A new library", sentence: "The council has decided to build a new library in the city centre next year.", words: [{ word: "council", meaning: "the group of people who run a town or city", id: "dewan kota" }] },
  { id: "t6", level: 3, cefr: "B2", title: "Remote work", sentence: "Many experts believe that remote work will remain popular for the foreseeable future.", words: [{ word: "remote work", meaning: "working away from the office, usually from home", id: "kerja jarak jauh" }, { word: "for the foreseeable future", meaning: "for as long as we can predict", id: "untuk waktu yang dapat diperkirakan" }] },
  { id: "t7", level: 3, cefr: "B2", title: "House prices", sentence: "Rising house prices have made it difficult for young people to buy their first home.", words: [{ word: "rising", meaning: "going up", id: "naik, meningkat" }] },
  { id: "t8", level: 4, cefr: "C1", title: "A failed scheme", sentence: "Despite considerable investment, the scheme failed to achieve its original objectives.", words: [{ word: "considerable", meaning: "large in size or amount", id: "cukup besar" }, { word: "scheme", meaning: "an official plan or programme", id: "program, skema" }, { word: "objectives", meaning: "goals you want to achieve", id: "tujuan" }] },
  { id: "t9", level: 4, cefr: "C1", title: "Who pays most", sentence: "Critics argue that the policy disproportionately affects households on lower incomes.", words: [{ word: "disproportionately", meaning: "more than is fair or expected", id: "secara tidak proporsional" }, { word: "households", meaning: "people living together in one home", id: "rumah tangga" }] },
  { id: "t10", level: 4, cefr: "C1", title: "Screen time", sentence: "The findings suggest a strong correlation between screen time and reduced concentration.", words: [{ word: "findings", meaning: "the results of research", id: "temuan" }, { word: "correlation", meaning: "a connection between two things that change together", id: "korelasi" }] },
];

export const normalizeWords = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

export type DiffPart = { word: string; status: "ok" | "missing" | "extra" };

/** Word-level diff (LCS) between the target sentence and what was typed. */
export function diffWords(target: string, typed: string): { parts: DiffPart[]; correct: number; total: number } {
  const a = normalizeWords(target);
  const b = normalizeWords(typed);
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const parts: DiffPart[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { parts.push({ word: a[i], status: "ok" }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { parts.push({ word: a[i], status: "missing" }); i++; }
    else { parts.push({ word: b[j], status: "extra" }); j++; }
  }
  while (i < a.length) parts.push({ word: a[i++], status: "missing" });
  while (j < b.length) parts.push({ word: b[j++], status: "extra" });
  return { parts, correct: dp[0][0], total: a.length };
}

/* ------------------------------------------------------------------ */
/* Roadmap                                                              */
/* ------------------------------------------------------------------ */

export type RoadmapStep =
  | { kind: "lesson"; id: string; label: string }
  | { kind: "drill"; id: string; label: string }
  | { kind: "editor"; id: string; label: string }
  | { kind: "trans"; level: number; label: string }
  | { kind: "practice"; skill: "reading" | "listening" | "writing" | "speaking" | "grammar"; label: string }
  | { kind: "mock"; label: string };

export type RoadmapStage = { band: string; goal: string; steps: RoadmapStep[] };

export const roadmap: Record<"listening" | "reading" | "writing" | "speaking", RoadmapStage[]> = {
  listening: [
    {
      band: "Band 5 to 6",
      goal: "Catch exact details: names, numbers and spelling.",
      steps: [
        { kind: "lesson", id: "format", label: "Learn the test format" },
        { kind: "drill", id: "drill-form-gym", label: "Drill: form completion" },
        { kind: "drill", id: "drill-plural-homestay", label: "Drill: singular or plural" },
        { kind: "trans", level: 1, label: "Transcribe two level 1 sentences" },
      ],
    },
    {
      band: "Band 6 to 7",
      goal: "Ignore distractors and follow a longer talk.",
      steps: [
        { kind: "lesson", id: "listening-traps", label: "Lesson: the five common traps" },
        { kind: "drill", id: "drill-mcq-campus", label: "Drill: multiple choice" },
        { kind: "trans", level: 3, label: "Transcribe level 3 sentences" },
        { kind: "practice", skill: "listening", label: "Do a full Listening practice set" },
      ],
    },
    {
      band: "Band 7+",
      goal: "Follow academic lectures and spell technical words.",
      steps: [
        { kind: "drill", id: "drill-completion-coral", label: "Drill: lecture sentence completion" },
        { kind: "trans", level: 4, label: "Transcribe level 4 sentences" },
        { kind: "mock", label: "Take the mini mock test" },
      ],
    },
  ],
  reading: [
    {
      band: "Band 5 to 6",
      goal: "Scan quickly and handle True / False / Not Given.",
      steps: [
        { kind: "lesson", id: "reading-types", label: "Lesson: Reading question types" },
        { kind: "drill", id: "drill-tfng-vertical-farms", label: "Drill: True / False / Not Given" },
        { kind: "drill", id: "drill-completion-sleep", label: "Drill: sentence completion" },
      ],
    },
    {
      band: "Band 6 to 7",
      goal: "Read for the main idea and spot paraphrase.",
      steps: [
        { kind: "drill", id: "drill-headings-bicycle", label: "Drill: matching headings" },
        { kind: "drill", id: "drill-mcq-microplastics", label: "Drill: multiple choice" },
        { kind: "practice", skill: "reading", label: "Do a full Reading practice set" },
      ],
    },
    {
      band: "Band 7+",
      goal: "Keep accuracy under time pressure.",
      steps: [
        { kind: "practice", skill: "reading", label: "Finish a Reading set within the time" },
        { kind: "mock", label: "Take the mini mock test" },
      ],
    },
  ],
  writing: [
    {
      band: "Band 5 to 6",
      goal: "Write clear, accurate sentences with a plan.",
      steps: [
        { kind: "lesson", id: "writing-task2", label: "Lesson: a Task 2 structure that works" },
        { kind: "editor", id: "online-learning", label: "Editor's Challenge: articles and nouns" },
        { kind: "editor", id: "working-from-home", label: "Editor's Challenge: verbs and tense" },
        { kind: "practice", skill: "writing", label: "Write and check one Task 2 essay" },
      ],
    },
    {
      band: "Band 6 to 7",
      goal: "Link ideas smoothly and describe data accurately.",
      steps: [
        { kind: "lesson", id: "cohesion", label: "Lesson: cohesion and linking" },
        { kind: "lesson", id: "writing-task1", label: "Lesson: Task 1, describe don't explain" },
        { kind: "editor", id: "technology-and-study", label: "Editor's Challenge: word forms" },
        { kind: "practice", skill: "grammar", label: "Grammar practice set" },
      ],
    },
    {
      band: "Band 7+",
      goal: "Use precise vocabulary and natural collocations.",
      steps: [
        { kind: "lesson", id: "common-errors", label: "Lesson: the 8 errors that lower your band" },
        { kind: "editor", id: "traffic", label: "Editor's Challenge: prepositions and collocations" },
        { kind: "practice", skill: "writing", label: "Write a timed essay and beat your last band" },
      ],
    },
  ],
  speaking: [
    {
      band: "Band 5 to 6",
      goal: "Answer fully, without long pauses.",
      steps: [
        { kind: "lesson", id: "speaking", label: "Lesson: the Part 2 talk" },
        { kind: "practice", skill: "speaking", label: "Record a Part 1 answer" },
        { kind: "trans", level: 2, label: "Transcribe level 2 sentences" },
      ],
    },
    {
      band: "Band 6 to 7",
      goal: "Speak for two minutes and organise your ideas.",
      steps: [
        { kind: "practice", skill: "speaking", label: "Record a Part 2 cue card" },
        { kind: "lesson", id: "cohesion", label: "Lesson: linking ideas" },
      ],
    },
    {
      band: "Band 7+",
      goal: "Discuss abstract topics with flexible language.",
      steps: [
        { kind: "practice", skill: "speaking", label: "Record a Part 3 discussion" },
        { kind: "trans", level: 4, label: "Transcribe level 4 sentences" },
      ],
    },
  ],
};
