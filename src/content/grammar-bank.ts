// Daily grammar question bank. Ten categories that matter for IELTS
// Writing and Speaking accuracy. Each question has one right option,
// a short rule (shown as a hint) and an explanation (shown after).

export type GrammarCategory =
  | "tenses" | "articles" | "agreement" | "prepositions" | "conditionals"
  | "passive" | "relative" | "comparison" | "countable" | "linking";

export const GRAMMAR_CATEGORIES: { id: GrammarCategory; en: string; id_: string }[] = [
  { id: "tenses", en: "Tenses", id_: "Tenses" },
  { id: "articles", en: "Articles", id_: "Artikel" },
  { id: "agreement", en: "Subject-verb agreement", id_: "Kesesuaian subjek-kata kerja" },
  { id: "prepositions", en: "Prepositions", id_: "Preposisi" },
  { id: "conditionals", en: "Conditionals", id_: "Kalimat pengandaian" },
  { id: "passive", en: "Passive voice", id_: "Kalimat pasif" },
  { id: "relative", en: "Relative clauses", id_: "Klausa relatif" },
  { id: "comparison", en: "Comparisons", id_: "Perbandingan" },
  { id: "countable", en: "Countable and uncountable", id_: "Bisa dan tidak bisa dihitung" },
  { id: "linking", en: "Linking words", id_: "Kata penghubung" },
];

export type GrammarQ = {
  id: string;
  cat: GrammarCategory;
  q: string;
  options: string[];
  answer: number;
  rule: string;
  why: string;
};

type Row = [GrammarCategory, string, string[], number, string, string];

const ROWS: Row[] = [
  ["tenses", "Since 2015, the number of electric cars ___ sharply.", ["rose", "has risen", "is rising", "rises"], 1, "since + point in time → present perfect", "\"Since 2015\" links the past to now, so use has risen."],
  ["tenses", "In the chart, sales ___ in 2010 and then levelled off.", ["have peaked", "peak", "peaked", "had peaking"], 2, "finished past time → past simple", "2010 is a finished time, so peaked."],
  ["tenses", "By 2030, the city ___ two new metro lines.", ["will have built", "builds", "has built", "will build already"], 0, "by + future time → future perfect", "Something completed before a future point takes will have + past participle."],
  ["tenses", "I ___ English for six years, but I still find writing hard.", ["study", "am studying since", "have been studying", "studied since"], 2, "duration up to now → present perfect continuous", "\"For six years\" and still true now → have been studying."],
  ["tenses", "When the alarm went off, everyone ___ quietly.", ["was working", "has worked", "works", "is working"], 0, "action in progress interrupted in the past → past continuous", "The work was in progress when the alarm interrupted it."],
  ["articles", "___ unemployment is a serious problem in many countries.", ["The", "An", "A", "(no article)"], 3, "general uncountable noun → no article", "Talking about unemployment in general, so no article."],
  ["articles", "She is studying at ___ university in Bandung.", ["an", "a", "the", "(no article)"], 1, "a before a consonant sound", "\"University\" starts with a /j/ sound, so a, not an."],
  ["articles", "___ government should invest more in public transport.", ["A", "Government", "The", "An"], 2, "the one institution both sides know → the", "We mean the government of the country, a specific one."],
  ["articles", "It took me ___ hour to finish the task.", ["a", "an", "the", "(no article)"], 1, "an before a vowel sound", "\"Hour\" begins with a vowel sound (silent h)."],
  ["articles", "___ Internet has changed how students learn.", ["An", "A", "The", "(no article)"], 2, "unique things → the", "There is only one Internet, so the."],
  ["agreement", "The number of students ___ increased.", ["have", "has", "are", "were"], 1, "the number of → singular verb", "The subject is \"the number\", which is singular."],
  ["agreement", "A number of students ___ complained about the fees.", ["has", "is", "have", "was"], 2, "a number of → plural verb", "\"A number of\" means many, so plural."],
  ["agreement", "Each of the proposals ___ advantages.", ["have", "has", "are having", "were"], 1, "each of + plural noun → singular verb", "The subject is \"each\", which is singular."],
  ["agreement", "The data from the survey ___ that most people walk to work.", ["shows", "showing", "are show", "is showing that"], 0, "data is usually singular in IELTS writing", "Treat data as one body of information: the data shows."],
  ["agreement", "Neither the teacher nor the students ___ ready.", ["was", "is", "were", "has been"], 2, "neither…nor → verb agrees with the nearer subject", "\"Students\" is nearer and plural, so were."],
  ["prepositions", "There was a sharp increase ___ the price of rice.", ["of", "in", "on", "at"], 1, "increase in + the thing that grows", "An increase in something; an increase of + amount."],
  ["prepositions", "Sales rose ___ 20% to 35%.", ["between", "since", "from", "by"], 2, "from X to Y for start and end values", "Start and end points take from … to."],
  ["prepositions", "Sales rose ___ 15 percentage points.", ["to", "by", "with", "at"], 1, "by + size of the change", "The amount of change takes by."],
  ["prepositions", "Many people are concerned ___ air pollution.", ["for", "on", "about", "with"], 2, "concerned about = worried", "Worried → concerned about."],
  ["prepositions", "The meeting is ___ Monday ___ 9 a.m.", ["on / at", "at / on", "in / at", "on / in"], 0, "on + day, at + clock time", "On Monday, at 9 a.m."],
  ["conditionals", "If the government ___ taxes, people would have more money.", ["cuts", "cut", "will cut", "has cut"], 1, "second conditional: if + past, would + verb", "Imagined situation → past simple after if."],
  ["conditionals", "If you heat ice, it ___.", ["would melt", "melted", "melts", "will be melt"], 2, "zero conditional: facts → present + present", "A general truth uses present simple in both parts."],
  ["conditionals", "If I ___ harder, I would have passed.", ["studied", "had studied", "have studied", "would study"], 1, "third conditional: if + past perfect", "Past regret → had studied."],
  ["conditionals", "Unless we act now, the problem ___ worse.", ["gets", "will get", "would get", "got"], 1, "unless = if not → first conditional", "Real future result → will get."],
  ["conditionals", "If cities ___ more green spaces, residents will be healthier.", ["will create", "would create", "create", "created"], 2, "first conditional: if + present, will + verb", "No will after if in a first conditional."],
  ["passive", "The bridge ___ in 1998.", ["built", "was built", "has built", "is build"], 1, "past passive: was/were + past participle", "The bridge received the action, in the past."],
  ["passive", "Plastic bags ___ in many supermarkets now.", ["are not given", "do not give", "not given", "are not giving"], 0, "present passive: am/is/are + past participle", "Bags don't give anything; they are given."],
  ["passive", "The results ___ next week.", ["will announce", "announce", "will be announced", "are announcing"], 2, "future passive: will be + past participle", "Results are announced by someone."],
  ["passive", "Rice ___ in many parts of Indonesia.", ["grows", "is grown", "is growing by", "grown"], 1, "process descriptions in Task 1 use the passive", "Farmers grow rice → rice is grown."],
  ["passive", "The new policy has ___ by most teachers.", ["welcomed", "been welcomed", "being welcomed", "be welcomed"], 1, "present perfect passive: has been + past participle", "has + been + welcomed."],
  ["relative", "Students ___ live far from campus often arrive late.", ["which", "who", "whose", "what"], 1, "who for people", "Students are people → who."],
  ["relative", "This is the city ___ I grew up.", ["which", "that", "where", "who"], 2, "where for places (in which)", "I grew up in the city → where."],
  ["relative", "The man ___ car was stolen called the police.", ["who", "whose", "which", "that's"], 1, "whose for possession", "His car → whose car."],
  ["relative", "Jakarta, ___ is the capital, has heavy traffic.", ["that", "which", "what", "where"], 1, "non-defining clause (with commas) → which, not that", "Never use that after a comma in a relative clause."],
  ["relative", "The reason ___ I chose this course is its cost.", ["why", "which", "where", "whose"], 0, "the reason why", "Reason → why."],
  ["comparison", "Living in a city is ___ than living in a village.", ["more expensive", "expensiver", "most expensive", "more expensiver"], 0, "long adjectives → more + adjective", "Three-syllable adjective → more expensive."],
  ["comparison", "This is the ___ result we have ever had.", ["better", "best", "most good", "goodest"], 1, "superlative of good → best", "Good, better, best."],
  ["comparison", "Car use fell, ___ bus use doubled.", ["whereas", "despite", "because of", "so that"], 0, "whereas contrasts two clauses", "Two facts in contrast → whereas."],
  ["comparison", "Women spent twice ___ much time on housework as men.", ["so", "as", "more", "than"], 1, "twice as … as", "Fixed pattern: twice as much as."],
  ["comparison", "The more you read, ___ your vocabulary becomes.", ["the richer", "richer", "the more rich", "more richer"], 0, "the + comparative, the + comparative", "Double comparative: the more…, the richer…"],
  ["countable", "We need more ___ about the risks.", ["informations", "information", "an information", "many information"], 1, "information is uncountable", "No plural and no a/an with information."],
  ["countable", "There are too ___ cars in the city centre.", ["much", "many", "little", "less"], 1, "many + plural countable", "Cars can be counted → many."],
  ["countable", "She gave me some useful ___.", ["advices", "advice", "an advice", "advise"], 1, "advice (noun) is uncountable; advise is the verb", "Some advice, never advices."],
  ["countable", "___ people use public transport than ten years ago.", ["Less", "Fewer", "Little", "Much"], 1, "fewer + countable, less + uncountable", "People are countable → fewer."],
  ["countable", "The research ___ carried out over two years.", ["were", "was", "are", "have been"], 1, "research is uncountable → singular verb", "Research takes a singular verb."],
  ["linking", "The plan is cheap. ___, it may not work.", ["However", "Because", "Although", "Despite"], 0, "However starts a new sentence to contrast", "Contrast across two sentences → However."],
  ["linking", "___ the rain, the match continued.", ["Although", "Despite", "However", "Even"], 1, "despite + noun, although + clause", "\"The rain\" is a noun phrase → despite."],
  ["linking", "___ it was expensive, many people bought it.", ["Despite", "In spite", "Although", "However"], 2, "although + subject + verb", "\"It was expensive\" is a clause → although."],
  ["linking", "Prices rose. ___, demand fell.", ["As a result", "In contrast to", "Due to", "Despite"], 0, "As a result links a cause to its effect", "Rising prices caused falling demand."],
  ["linking", "Many students work part-time ___ pay their fees.", ["so that", "in order to", "because of", "due to"], 1, "in order to + base verb for purpose", "Purpose before a verb → in order to."],
];

export const GRAMMAR_BANK: GrammarQ[] = ROWS.map(([cat, q, options, answer, rule, why], i) => ({
  id: `g${i + 1}`, cat, q, options, answer, rule, why,
}));

/** Ten questions for a given day, weighted towards weak categories and past misses. */
export function dailyGrammarSet(seed: string, weak: GrammarCategory[] = [], missed: string[] = []): GrammarQ[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) | 0;
  const rand = () => {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    return h / 0x7fffffff;
  };
  const pool = [...GRAMMAR_BANK].sort(() => rand() - 0.5);
  const picked: GrammarQ[] = [];
  const add = (q?: GrammarQ) => {
    if (q && !picked.includes(q) && picked.length < 10) picked.push(q);
  };
  for (const idq of missed.slice(0, 3)) add(GRAMMAR_BANK.find((q) => q.id === idq));
  for (const cat of weak.slice(0, 2)) pool.filter((q) => q.cat === cat).slice(0, 2).forEach(add);
  // Then cover as many categories as possible.
  for (const cat of GRAMMAR_CATEGORIES) add(pool.find((q) => q.cat === cat.id && !picked.includes(q)));
  pool.forEach(add);
  return picked;
}
