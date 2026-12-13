// Practice content for Reading, Listening, Grammar and the mini mock test.
// Listening sets use the browser voice (text to speech) on the script,
// so no audio files are needed.

export type QuestionType = "mcq" | "tfng" | "gap";

export type Question = {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  /** Correct answer. For gaps, alternatives are separated with "|". */
  answer: string;
  explanation: string;
};

export type Skill = "reading" | "listening" | "grammar";

export type PracticeSet = {
  id: string;
  skill: Skill;
  title: string;
  level: string;
  minutes: number;
  intro: string;
  passage?: string[];
  script?: string;
  rules?: string[];
  questions: Question[];
};

export const practiceSets: PracticeSet[] = [
  {
    id: "reading-urban-bees",
    skill: "reading",
    title: "Urban Beekeeping",
    level: "B1 · 6 questions",
    minutes: 8,
    intro: "Read the passage, then answer the questions. True / False / Not Given questions follow IELTS rules.",
    passage: [
      "On the flat roofs of Paris, Berlin and London, small wooden boxes have quietly become part of the skyline. Urban beekeeping, once a hobby for a handful of enthusiasts, has grown into a movement with thousands of registered hives in European cities. Supporters say the hives pollinate parks and gardens, teach residents about food production, and give office workers a reason to step outside.",
      "The trend has not been welcomed by everyone. Researchers in France found that honeybees in cities can outcompete wild bees, which are often better pollinators of native plants. A single hive can contain 50,000 bees, all collecting nectar within a few kilometres. In areas where flowers are limited, the newcomers may leave wild species with too little food.",
      "City authorities have responded in different ways. Some districts of Paris now limit the number of new hives allowed each year and encourage beekeepers to plant more flowers. Others run training courses and inspect hives for disease. The goal, officials say, is not to stop beekeeping but to make it part of a wider plan for urban green space.",
      "For the beekeepers themselves, the appeal is often personal. \"You learn to slow down,\" says one London hobbyist who keeps two hives beside a car park. \"The bees do not care about your emails.\" Most say the honey is a bonus; the real reward is watching a colony through the seasons.",
    ],
    questions: [
      {
        id: "q1",
        type: "tfng",
        prompt: "Urban beekeeping is still limited to a small number of enthusiasts.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "FALSE",
        explanation: "The passage says it \"has grown into a movement with thousands of registered hives\".",
      },
      {
        id: "q2",
        type: "tfng",
        prompt: "Some researchers believe city honeybees can harm wild bee populations.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "TRUE",
        explanation: "French researchers found city honeybees can outcompete wild bees for food.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "What can a single hive contain?",
        options: ["5,000 bees", "15,000 bees", "50,000 bees", "500,000 bees"],
        answer: "50,000 bees",
        explanation: "Paragraph 2 states \"A single hive can contain 50,000 bees\".",
      },
      {
        id: "q4",
        type: "gap",
        prompt: "Some Paris districts limit the number of new ______ allowed each year.",
        answer: "hives",
        explanation: "Paragraph 3: they \"limit the number of new hives allowed each year\".",
      },
      {
        id: "q5",
        type: "tfng",
        prompt: "City officials want to ban urban beekeeping completely.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "FALSE",
        explanation: "Officials say the goal \"is not to stop beekeeping\" but to plan green space better.",
      },
      {
        id: "q6",
        type: "mcq",
        prompt: "According to the London beekeeper, the real reward is",
        options: ["the honey", "watching a colony through the seasons", "meeting other beekeepers", "earning extra money"],
        answer: "watching a colony through the seasons",
        explanation: "Last paragraph: \"the real reward is watching a colony through the seasons\".",
      },
    ],
  },
  {
    id: "reading-night-trains",
    skill: "reading",
    title: "The Return of Night Trains",
    level: "B2 · 7 questions",
    minutes: 10,
    intro: "A longer passage with mixed question types, like a real IELTS Reading section.",
    passage: [
      "For decades, sleeper trains were seen as a relic. Cheap flights made it possible to cross Europe in a couple of hours, and many night services were withdrawn in the 1990s and 2000s. Then, in 2021, Austria's national operator bought a fleet of second-hand sleeping cars and launched new routes linking Vienna with Paris and Amsterdam. The trains were full within weeks.",
      "The revival is being driven by more than nostalgia. Travellers cite the time saved by moving overnight, the reduction in airport stress, and the lower carbon footprint compared with flying. A study by a German environmental group estimated that a night train journey from Berlin to Brussels produces roughly one twentieth of the emissions of the equivalent flight.",
      "Operators still face practical problems. Sleeping cars are expensive to build and maintain, and many are decades old. Track access charges vary widely between countries, and a train crossing four borders needs four sets of safety approvals. Tickets are also hard to buy: a single journey may involve three different booking systems.",
      "Even so, new routes keep appearing. Private companies have announced services between Stockholm and Hamburg, and between Prague and Zurich. Several governments now offer subsidies for cross-border night trains, arguing that they are a public service as well as a business. Whether the model can survive without support remains an open question.",
    ],
    questions: [
      {
        id: "q1",
        type: "tfng",
        prompt: "Flying made it possible to cross Europe much faster than before.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "TRUE",
        explanation: "Paragraph 1: cheap flights made it possible to cross Europe \"in a couple of hours\".",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Austria's national operator launched new routes linking Vienna with",
        options: ["Rome and Madrid", "Paris and Amsterdam", "Berlin and Prague", "London and Brussels"],
        answer: "Paris and Amsterdam",
        explanation: "Paragraph 1 names Paris and Amsterdam.",
      },
      {
        id: "q3",
        type: "gap",
        prompt: "A night train from Berlin to Brussels produces about one ______ of the emissions of a flight.",
        answer: "twentieth|20th",
        explanation: "Paragraph 2: \"roughly one twentieth of the emissions\".",
      },
      {
        id: "q4",
        type: "tfng",
        prompt: "Sleeping cars are cheap to build and maintain.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "FALSE",
        explanation: "Paragraph 3 says they are \"expensive to build and maintain\".",
      },
      {
        id: "q5",
        type: "mcq",
        prompt: "Why are tickets difficult to buy?",
        options: [
          "There are too few trains",
          "Different countries use different booking systems",
          "Prices change every day",
          "Tickets are only sold at stations",
        ],
        answer: "Different countries use different booking systems",
        explanation: "Paragraph 3: a journey \"may involve three different booking systems\".",
      },
      {
        id: "q6",
        type: "tfng",
        prompt: "Several governments give financial support to cross-border night trains.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "TRUE",
        explanation: "Paragraph 4: governments \"offer subsidies\" for cross-border night trains.",
      },
      {
        id: "q7",
        type: "mcq",
        prompt: "The writer's view of the future of night trains is that",
        options: ["it is certain to grow", "it is still uncertain", "it has already failed", "it depends only on prices"],
        answer: "it is still uncertain",
        explanation: "The last sentence calls survival without support \"an open question\".",
      },
    ],
  },
  {
    id: "reading-memory",
    skill: "reading",
    title: "How Memories Form",
    level: "B2 · 6 questions",
    minutes: 8,
    intro: "Academic style passage with sentence completion and multiple choice.",
    passage: [
      "Memory is not a recording. When you remember a conversation, your brain rebuilds it from fragments stored in different regions, and each rebuild can change the result. This is why two people can recall the same event differently and both be sincere.",
      "The process starts with encoding. Attention acts as a filter: information that is unusual, emotional or repeated is more likely to be stored. Sleep then plays a central role. During deep sleep, the hippocampus replays patterns of activity from the day and transfers them to the cortex for long-term storage. Students who sleep after studying consistently perform better on tests than those who study the same material for the same time but stay awake.",
      "Retrieval is the third stage, and it is active rather than passive. Testing yourself strengthens a memory more than re-reading notes, an effect known as the testing effect. Forgetting, meanwhile, is not simply a failure. It allows the brain to discard details that are no longer useful and to generalise from experience. Researchers argue that a memory system which kept everything would be far less efficient.",
      "Understanding this has practical consequences. Spacing study sessions over days, mixing different topics, and explaining ideas in your own words all take advantage of how memory actually works. The most comfortable method, re-reading, is often the least effective.",
    ],
    questions: [
      {
        id: "q1",
        type: "tfng",
        prompt: "Memory works like a video recording of events.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "FALSE",
        explanation: "The first line says \"Memory is not a recording\".",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Which information is more likely to be stored?",
        options: ["Boring details", "Information that is unusual or emotional", "Information read many times", "Numbers and dates"],
        answer: "Information that is unusual or emotional",
        explanation: "Paragraph 2 lists unusual, emotional or repeated information.",
      },
      {
        id: "q3",
        type: "gap",
        prompt: "During deep sleep, the ______ replays patterns of activity from the day.",
        answer: "hippocampus",
        explanation: "Paragraph 2: \"the hippocampus replays patterns of activity\".",
      },
      {
        id: "q4",
        type: "tfng",
        prompt: "Forgetting is always a sign that memory has failed.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "FALSE",
        explanation: "Paragraph 3 says forgetting \"is not simply a failure\" and can be useful.",
      },
      {
        id: "q5",
        type: "mcq",
        prompt: "The 'testing effect' means that",
        options: [
          "tests make students anxious",
          "testing yourself strengthens memory more than re-reading",
          "tests should be easy",
          "students forget during tests",
        ],
        answer: "testing yourself strengthens memory more than re-reading",
        explanation: "Paragraph 3 defines the testing effect exactly this way.",
      },
      {
        id: "q6",
        type: "gap",
        prompt: "Spacing study sessions over ______ is recommended.",
        answer: "days|several days",
        explanation: "Last paragraph: \"Spacing study sessions over days\".",
      },
    ],
  },
  {
    id: "listening-course",
    skill: "listening",
    title: "Booking a Language Course",
    level: "B1 · 6 questions",
    minutes: 8,
    intro: "Press Play and listen once. You can listen twice, as in the real test. Then complete the notes.",
    script:
      "Good morning, Riverside Language Centre. How can I help? Hi, I would like to book a summer course in Spanish. Of course. We run courses in July and August. The July course starts on the third of July. And how long does it last? Four weeks, Monday to Friday, three hours each morning. What is the price? Nine hundred and fifty pounds, including materials. There is a discount of ten per cent if you pay before the first of June. Good. Is there a placement test? Yes, a short test online, about twenty minutes. It helps us put you in the right group. Can I pay by card? Yes, but not online. You can pay by card at reception, or by bank transfer. I will come to reception then. What is the address? Fourteen Mill Road, next to the library. Thanks. One more thing, is there parking? There is no car park, but there is a bus stop right outside.",
    questions: [
      {
        id: "q1",
        type: "gap",
        prompt: "Course starts on the ______ of July.",
        answer: "third|3rd|3",
        explanation: "The agent says \"the third of July\".",
      },
      {
        id: "q2",
        type: "gap",
        prompt: "The course lasts ______ weeks.",
        answer: "four|4",
        explanation: "\"Four weeks, Monday to Friday\".",
      },
      {
        id: "q3",
        type: "gap",
        prompt: "Price including materials: £______.",
        answer: "950|nine hundred and fifty",
        explanation: "\"Nine hundred and fifty pounds, including materials\".",
      },
      {
        id: "q4",
        type: "gap",
        prompt: "Discount if paid before the first of ______.",
        answer: "june",
        explanation: "\"before the first of June\".",
      },
      {
        id: "q5",
        type: "gap",
        prompt: "The placement test takes about ______ minutes.",
        answer: "twenty|20",
        explanation: "\"about twenty minutes\".",
      },
      {
        id: "q6",
        type: "gap",
        prompt: "Address: ______ Mill Road.",
        answer: "fourteen|14",
        explanation: "\"Fourteen Mill Road, next to the library\".",
      },
    ],
  },
  {
    id: "listening-museum",
    skill: "listening",
    title: "City Museum Tour",
    level: "B1 · 6 questions",
    minutes: 8,
    intro: "A short talk. Listen for practical details: times, places and rules.",
    script:
      "Welcome to the City Museum. Before we start, a few practical points. The tour lasts about ninety minutes and covers three floors. Photography is allowed, but please do not use a flash in the sculpture gallery, because the light damages the stone. We begin in the Roman room on the ground floor, where you can see coins found in the river. From there we go upstairs to the textile collection. The lift is at the back of the hall, beside the shop. The cafe on the second floor closes at four, so if you want coffee, it is better to go before the end of the tour. Toilets are next to the cafe. Finally, the special exhibition on maps is not included in the tour. Tickets are six pounds, or three pounds for students, and the last entry is at half past four. Please stay with the group until we finish. The museum closes at six.",
    questions: [
      {
        id: "q1",
        type: "mcq",
        prompt: "How long does the tour last?",
        options: ["30 minutes", "60 minutes", "90 minutes", "2 hours"],
        answer: "90 minutes",
        explanation: "\"The tour lasts about ninety minutes\".",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What is not allowed in the sculpture gallery?",
        options: ["Talking", "Flash photography", "Touching the stone", "Drinking water"],
        answer: "Flash photography",
        explanation: "\"please do not use a flash in the sculpture gallery\".",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Where is the lift?",
        options: ["Next to the cafe", "At the front entrance", "At the back of the hall, beside the shop", "On the second floor"],
        answer: "At the back of the hall, beside the shop",
        explanation: "\"The lift is at the back of the hall, beside the shop\".",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "When does the cafe close?",
        options: ["Three o'clock", "Four o'clock", "Half past four", "Six o'clock"],
        answer: "Four o'clock",
        explanation: "\"The cafe on the second floor closes at four\".",
      },
      {
        id: "q5",
        type: "mcq",
        prompt: "How much is a student ticket for the maps exhibition?",
        options: ["£3", "£4", "£6", "Free"],
        answer: "£3",
        explanation: "\"Tickets are six pounds, or three pounds for students\".",
      },
      {
        id: "q6",
        type: "mcq",
        prompt: "What time is the last entry to the special exhibition?",
        options: ["4:00", "4:30", "5:00", "6:00"],
        answer: "4:30",
        explanation: "\"the last entry is at half past four\".",
      },
    ],
  },
  {
    id: "grammar-articles",
    skill: "grammar",
    title: "Articles & Quantifiers",
    level: "B1 · 6 questions",
    minutes: 5,
    intro: "Articles cause many small errors in IELTS Writing. Check the rule, then answer.",
    rules: [
      "Use a/an for one non-specific countable noun: a study, an increase.",
      "Use the when the reader knows which one: the chart above, the government.",
      "No article for general plurals and uncountable nouns: Cities are crowded. Water is essential.",
    ],
    questions: [
      {
        id: "q1",
        type: "mcq",
        prompt: "______ number of cars in the city rose sharply.",
        options: ["A", "An", "The", "No article"],
        answer: "The",
        explanation: "A specific number shown in the chart, so \"the\".",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Many people prefer to live in ______ large cities.",
        options: ["a", "the", "some", "no article"],
        answer: "no article",
        explanation: "General plural noun after \"in\": no article.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Education is ______ important part of personal development.",
        options: ["a", "an", "the", "no article"],
        answer: "an",
        explanation: "\"important\" starts with a vowel sound: an.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "There is ______ evidence that exercise improves mood.",
        options: ["a", "many", "much", "few"],
        answer: "much",
        explanation: "\"evidence\" is uncountable, so \"much\" (or \"a lot of\").",
      },
      {
        id: "q5",
        type: "mcq",
        prompt: "The graph shows ______ percentage of households with internet access.",
        options: ["a", "an", "the", "no article"],
        answer: "the",
        explanation: "A specific percentage from the graph: the.",
      },
      {
        id: "q6",
        type: "mcq",
        prompt: "______ information in the report is out of date.",
        options: ["A", "An", "The", "Many"],
        answer: "The",
        explanation: "Specific information in a specific report: the.",
      },
    ],
  },
  {
    id: "grammar-conditionals",
    skill: "grammar",
    title: "Conditionals",
    level: "B2 · 6 questions",
    minutes: 5,
    intro: "Conditional sentences score well in Writing Task 2 when used accurately.",
    rules: [
      "Zero: If + present, present. General truths.",
      "First: If + present, will + verb. Real future possibility.",
      "Second: If + past, would + verb. Unreal or unlikely present.",
      "Third: If + had + past participle, would have + past participle. Unreal past.",
    ],
    questions: [
      {
        id: "q1",
        type: "mcq",
        prompt: "If governments ______ more in public transport, traffic would fall.",
        options: ["invest", "invested", "will invest", "had invested"],
        answer: "invested",
        explanation: "Second conditional: if + past simple, would + verb.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "If students sleep after studying, they ______ better on tests.",
        options: ["performed", "would perform", "perform", "had performed"],
        answer: "perform",
        explanation: "Zero conditional: general truth, both verbs in present.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "If the city had built more bike lanes, fewer people ______ by car.",
        options: ["would travel", "would have travelled", "will travel", "travelled"],
        answer: "would have travelled",
        explanation: "Third conditional: if + had + past participle, would have + past participle.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "Unless we act now, the situation ______ worse.",
        options: ["gets", "got", "will get", "would get"],
        answer: "will get",
        explanation: "\"Unless\" = if not, first conditional with a real future result.",
      },
      {
        id: "q5",
        type: "mcq",
        prompt: "If I ______ you, I would take the exam in June.",
        options: ["am", "was", "were", "will be"],
        answer: "were",
        explanation: "Second conditional uses \"were\" for all persons: If I were you.",
      },
      {
        id: "q6",
        type: "mcq",
        prompt: "Provided that the data ______ reliable, the conclusion is valid.",
        options: ["is", "will be", "were", "had been"],
        answer: "is",
        explanation: "\"Provided that\" works like \"if\" in a zero/first conditional.",
      },
    ],
  },
  {
    id: "grammar-linking",
    skill: "grammar",
    title: "Linking Words",
    level: "B2 · 6 questions",
    minutes: 5,
    intro: "Cohesion is 25% of your Writing score. Learn the punctuation of each linker.",
    rules: [
      "However and Therefore start a new sentence, followed by a comma.",
      "Although and whereas join two ideas inside one sentence.",
      "In addition and moreover add a similar idea; nevertheless adds a contrast.",
    ],
    questions: [
      {
        id: "q1",
        type: "mcq",
        prompt: "The plan is expensive. ______, it is the only realistic option.",
        options: ["Therefore", "However", "Moreover", "Because"],
        answer: "However",
        explanation: "The second idea contrasts with the first: However, ...",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "______ the weather was bad, the event was a success.",
        options: ["Although", "However", "Therefore", "Despite"],
        answer: "Although",
        explanation: "Although + clause: Although the weather was bad, ...",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Cities offer more jobs, ______ rural areas are cheaper to live in.",
        options: ["whereas", "therefore", "moreover", "so"],
        answer: "whereas",
        explanation: "Whereas contrasts two facts in one sentence.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "The course is free. ______, it is available online.",
        options: ["Moreover", "Nevertheless", "Whereas", "Unless"],
        answer: "Moreover",
        explanation: "A second positive point: Moreover, ...",
      },
      {
        id: "q5",
        type: "mcq",
        prompt: "The evidence is weak. ______, the conclusion may still be correct.",
        options: ["Nevertheless", "Therefore", "In addition", "For example"],
        answer: "Nevertheless",
        explanation: "A concession: despite the weak evidence, the conclusion may hold.",
      },
      {
        id: "q6",
        type: "mcq",
        prompt: "Sales rose in spring. ______, they fell sharply in summer.",
        options: ["However", "Similarly", "In addition", "Because"],
        answer: "However",
        explanation: "The direction changes, so a contrast linker is needed.",
      },
    ],
  },
  {
    id: "reading-noise",
    skill: "reading",
    title: "Why Cities Are Getting Quieter",
    level: "B2 · 8 questions",
    minutes: 11,
    intro: "Mixed question types with a longer academic passage.",
    passage: [
      "For most of the twentieth century, cities grew louder. Traffic, construction and aircraft noise rose steadily, and by the 1970s complaints about noise had become one of the most common reasons for contacting local authorities. Since then, however, measurements in several European cities have shown a slow decline in average daytime noise levels, even as the number of vehicles has increased.",
      "Part of the explanation is technical. Modern engines and tyres are quieter than their predecessors, and electric vehicles remove the engine sound almost entirely. Road surfaces have improved too: porous asphalt absorbs sound instead of reflecting it, and can reduce traffic noise by several decibels. Buildings themselves have changed. Double glazing, required by building regulations in many countries since the 1980s, keeps street noise out of homes far more effectively than single glass.",
      "Regulation has played a role as well. Night flights are restricted at many airports, and lorries are banned from some city centres at night. Speed limits of 30 kilometres per hour, now common in residential areas, reduce both the number and the severity of crashes, and produce less noise than 50 kilometres per hour on the same street.",
      "Not everyone benefits equally. Noise levels remain high in poorer neighbourhoods, which are more often built beside major roads and railways, and quiet courtyards and parks are unevenly distributed. Researchers also warn that lower average noise does not always mean less annoyance: intermittent sounds, such as a single motorbike at night, disturb sleep more than steady background noise. The quiet city, in other words, is not yet a fair one.",
    ],
    questions: [
      { id: "q1", type: "tfng", prompt: "Average daytime noise in some European cities has fallen since the 1970s.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "TRUE", explanation: "Paragraph 1: measurements show \"a slow decline in average daytime noise levels\"." },
      { id: "q2", type: "tfng", prompt: "The number of vehicles in European cities has decreased.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "Paragraph 1 says noise fell \"even as the number of vehicles has increased\"." },
      { id: "q3", type: "mcq", prompt: "What does porous asphalt do?", options: ["Reflects sound", "Absorbs sound", "Increases tyre noise", "Makes roads smoother"], answer: "Absorbs sound", explanation: "Paragraph 2: \"porous asphalt absorbs sound instead of reflecting it\"." },
      { id: "q4", type: "gap", prompt: "Double glazing keeps street noise out of ______ more effectively.", answer: "homes|houses", explanation: "Paragraph 2: it \"keeps street noise out of homes\"." },
      { id: "q5", type: "mcq", prompt: "Why are 30 km/h limits quieter than 50 km/h?", options: ["Cars use electric engines", "Fewer cars drive at night", "They reduce speed and crashes", "They only apply to lorries"], answer: "They reduce speed and crashes", explanation: "Paragraph 3 links the limit to fewer, less severe crashes and less noise." },
      { id: "q6", type: "tfng", prompt: "Night flights are restricted at many airports.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "TRUE", explanation: "Paragraph 3 gives this as an example of regulation." },
      { id: "q7", type: "gap", prompt: "Noise levels stay high in poorer neighbourhoods, often built beside major roads and ______.", answer: "railways|railway lines", explanation: "Paragraph 4: \"beside major roads and railways\"." },
      { id: "q8", type: "mcq", prompt: "What do researchers say about lower average noise?", options: ["It always means less annoyance", "Intermittent sounds can still disturb sleep", "It improves sleep for everyone", "It is easy to measure fairly"], answer: "Intermittent sounds can still disturb sleep", explanation: "Paragraph 4 warns that a single motorbike at night disturbs sleep more than steady noise." },
    ],
  },
  {
    id: "reading-multitasking",
    skill: "reading",
    title: "The Truth About Multitasking",
    level: "B2 · 7 questions",
    minutes: 9,
    intro: "Short academic passage on attention and productivity.",
    passage: [
      "The human brain does not really do two demanding tasks at once. What feels like multitasking is usually rapid switching: attention moves from one task to the other and back, and each switch carries a small cost. Psychologists call this the switching cost, and it grows with the complexity of the tasks involved.",
      "In one well-known experiment, students who wrote an essay while answering messages took significantly longer and produced weaker work than students who finished the essay first. The total time lost was not caused by the messages themselves, which took only a few minutes, but by the effort of returning to the original task. Similar studies of office workers found that after an interruption it can take more than twenty minutes to return to the same level of concentration.",
      "Multitasking is not equally damaging for everyone. Simple, well-practised activities, such as walking while talking, are handled easily because one of them is automatic. The problem appears when both tasks need the same mental resources, for example reading a report while following a meeting. Age matters too: older adults tend to switch more slowly, although they are often better at ignoring irrelevant information.",
      "Some researchers argue that the real skill is not doing more at once but choosing what to ignore. They recommend grouping similar tasks, turning off notifications during focused work, and writing down an interrupting thought instead of acting on it immediately. The aim is not to eliminate distraction, which is impossible, but to make the return cheaper.",
    ],
    questions: [
      { id: "q1", type: "tfng", prompt: "The brain can genuinely perform two demanding tasks at the same time.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "The first line says the brain does not really do two demanding tasks at once." },
      { id: "q2", type: "mcq", prompt: "What is the 'switching cost'?", options: ["The price of new software", "The mental effort of changing tasks", "The time spent answering messages", "A type of office training"], answer: "The mental effort of changing tasks", explanation: "Paragraph 1 defines it as a small cost each time attention moves." },
      { id: "q3", type: "gap", prompt: "Students who answered messages took longer and produced ______ work.", answer: "weaker|worse", explanation: "Paragraph 2: \"produced weaker work\"." },
      { id: "q4", type: "tfng", prompt: "The time lost in the experiment was mainly caused by the messages themselves.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "The passage says the loss came from the effort of returning to the task, not the messages." },
      { id: "q5", type: "gap", prompt: "After an interruption, it can take more than ______ minutes to concentrate again.", answer: "twenty|20", explanation: "Paragraph 2: \"more than twenty minutes\"." },
      { id: "q6", type: "mcq", prompt: "When is multitasking least harmful?", options: ["When both tasks are new", "When one task is automatic", "When the tasks are similar", "When there is no deadline"], answer: "When one task is automatic", explanation: "Paragraph 3: simple, practised activities are handled easily because one is automatic." },
      { id: "q7", type: "mcq", prompt: "What do researchers recommend?", options: ["Eliminating all distraction", "Working on many tasks at once", "Writing down interrupting thoughts", "Avoiding all notifications permanently"], answer: "Writing down interrupting thoughts", explanation: "Last paragraph suggests noting an interrupting thought instead of acting on it." },
    ],
  },
  {
    id: "listening-library",
    skill: "listening",
    title: "Library Induction",
    level: "B1 · 8 questions",
    minutes: 10,
    intro: "A library welcome talk. Listen for times, floors and rules.",
    script:
      "Welcome to the Northside Library. This short talk covers what you need for your first week. The library opens at eight thirty on weekdays and at ten on Saturdays. On Sundays we are closed. Your membership card is free if you live in the city. Bring proof of address, such as a utility bill, and a photo identity document. You can join at the desk on the ground floor. Books can be borrowed for three weeks. You can renew them online twice, but after that you must bring them back. If a book is late, the fine is twenty pence per day, up to a maximum of five pounds. The quiet study room is on the second floor, next to the local history collection. It cannot be booked; you simply take a seat. Group study rooms can be booked for two hours at a time, and you book them at the desk or through the website. Printing costs ten pence per page in black and white and thirty pence in colour. The printers are beside the computers on the first floor. Finally, there is a free conversation club every Thursday at six in the evening in the meeting room. It is open to all levels, and you do not need to register.",
    questions: [
      { id: "q1", type: "gap", prompt: "The library opens at ______ on weekdays.", answer: "eight thirty|8:30|8.30", explanation: "\"The library opens at eight thirty on weekdays\"." },
      { id: "q2", type: "gap", prompt: "On Saturdays it opens at ______.", answer: "ten|10|10:00", explanation: "\"and at ten on Saturdays\"." },
      { id: "q3", type: "mcq", prompt: "What do you need to join?", options: ["A student card", "Proof of address and photo ID", "A letter from an employer", "A library card from another city"], answer: "Proof of address and photo ID", explanation: "\"proof of address... and a photo identity document\"." },
      { id: "q4", type: "gap", prompt: "Books can be borrowed for ______ weeks.", answer: "three|3", explanation: "\"Books can be borrowed for three weeks\"." },
      { id: "q5", type: "mcq", prompt: "How many times can you renew a book online?", options: ["Once", "Twice", "Three times", "Unlimited"], answer: "Twice", explanation: "\"You can renew them online twice\"." },
      { id: "q6", type: "mcq", prompt: "Where is the quiet study room?", options: ["Ground floor", "First floor", "Second floor", "In the meeting room"], answer: "Second floor", explanation: "\"The quiet study room is on the second floor\"." },
      { id: "q7", type: "gap", prompt: "Colour printing costs ______ pence per page.", answer: "thirty|30", explanation: "\"thirty pence in colour\"." },
      { id: "q8", type: "mcq", prompt: "When is the conversation club?", options: ["Tuesday at six", "Thursday at six", "Thursday at eight", "Saturday at ten"], answer: "Thursday at six", explanation: "\"every Thursday at six in the evening\"." },
    ],
  },
  {
    id: "listening-ticket",
    skill: "listening",
    title: "Changing a Train Ticket",
    level: "B1 · 8 questions",
    minutes: 9,
    intro: "A phone conversation about a ticket change. Listen for prices, times and conditions.",
    script:
      "Good afternoon, National Rail customer service. Hello, I have a ticket to Manchester for Friday but I need to travel on Saturday instead. That is fine. Can I have your booking reference? Yes, it is M R four seven two nine. Thank you. Your ticket is an off-peak return, so the change fee is ten pounds. If you had an advance ticket, the fee would be fifteen pounds and you would also pay any difference in fare. Is there a train on Saturday morning? There is one at seven fifteen, one at eight forty and one at ten past nine. The eight forty is the fastest, arriving at eleven twenty. Let us do the eight forty. That is confirmed. The new ticket will be sent by email within fifteen minutes. Please travel with the same card you used to book. One more thing, can I take a bicycle? Yes, but you must reserve a space, and there are only four spaces on that train. There is no charge. And is there a buffet car? There is no buffet on Saturday services, but you can buy drinks from the trolley. Perfect, thank you.",
    questions: [
      { id: "q1", type: "gap", prompt: "Booking reference: MR ______.", answer: "4729", explanation: "The reference is spelled M R four seven two nine." },
      { id: "q2", type: "mcq", prompt: "What type of ticket does the caller have?", options: ["Advance single", "Off-peak return", "Anytime return", "Season ticket"], answer: "Off-peak return", explanation: "\"Your ticket is an off-peak return\"." },
      { id: "q3", type: "gap", prompt: "The change fee is £______.", answer: "ten|10", explanation: "\"the change fee is ten pounds\"." },
      { id: "q4", type: "mcq", prompt: "What would an advance ticket fee be?", options: ["£5", "£10", "£15", "£20"], answer: "£15", explanation: "\"the fee would be fifteen pounds\"." },
      { id: "q5", type: "mcq", prompt: "Which train does the caller choose?", options: ["7:15", "8:40", "9:10", "11:20"], answer: "8:40", explanation: "The caller picks \"the eight forty\", the fastest." },
      { id: "q6", type: "gap", prompt: "The new ticket arrives by email within ______ minutes.", answer: "fifteen|15", explanation: "\"within fifteen minutes\"." },
      { id: "q7", type: "mcq", prompt: "What must you do to take a bicycle?", options: ["Pay £4", "Reserve a space", "Remove the front wheel", "Travel in first class"], answer: "Reserve a space", explanation: "\"you must reserve a space\", free of charge." },
      { id: "q8", type: "tfng", prompt: "There is a buffet car on Saturday services.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "\"There is no buffet on Saturday services\"." },
    ],
  },
];

export const writingPrompts = [
  {
    id: "task2-education",
    task: "Task 2 · Opinion essay",
    minutes: 40,
    minWords: 250,
    prompt:
      "Some people believe that university education should be free for all students, while others think students should pay at least part of the cost. Discuss both views and give your own opinion.",
    hints: [
      "Write at least 250 words.",
      "State your position clearly in the introduction and conclusion.",
      "Use one paragraph for each view, then a paragraph for your opinion.",
    ],
  },
  {
    id: "task2-cities",
    task: "Task 2 · Problem and solution",
    minutes: 40,
    minWords: 250,
    prompt:
      "Traffic congestion is a serious problem in many large cities. What are the main causes of this problem, and what measures could governments take to reduce it?",
    hints: [
      "Write at least 250 words.",
      "Give one or two causes, then matching solutions.",
      "Support each idea with a concrete example.",
    ],
  },
  {
    id: "task1-chart",
    task: "Task 1 · Data description",
    minutes: 20,
    minWords: 150,
    prompt:
      "The table shows the percentage of households with internet access in four countries in 2000 and 2020: Country A 20% → 92%; Country B 35% → 88%; Country C 5% → 60%; Country D 45% → 95%. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    hints: [
      "Write at least 150 words.",
      "Start with one sentence that paraphrases the prompt.",
      "Group the countries: high growth versus already high in 2000.",
      "Do not give opinions or reasons.",
    ],
  },
];

export const mockListening = {
  title: "Section 1 · University Orientation",
  minutes: 10,
  script:
    "Hello and welcome to Northfield University. My name is Sarah and I run the student support office. This short talk explains your first week. Registration takes place on Monday in the Main Hall, between nine and twelve. Please bring your passport and your acceptance letter. If you arrive after twelve, go to the support office on the second floor instead. Your student card will be ready on Tuesday. You can collect it from the library desk, not from the office. The card gives you access to the library, the sports centre and the computer rooms. On Wednesday morning there is a tour of the campus, starting at ten o'clock outside the cafe. In the afternoon you will meet your tutor; the time is on your timetable, which you can download from the student website. Classes begin on Thursday. The first week is introductory, so you do not need to buy textbooks yet. If you have a question about money, the finance office is in building four. It opens at half past eight and closes at four, and it is closed for lunch between twelve and one. Finally, the international society is holding a welcome dinner on Friday at seven in the evening. Tickets cost five pounds and you can buy them at the support office. Bring your student card to get in.",
  questions: [
    { id: "m1", type: "gap" as QuestionType, prompt: "Registration is on Monday from 9:00 to ______.", answer: "twelve|12|12:00", explanation: "\"between nine and twelve\"." },
    { id: "m2", type: "gap" as QuestionType, prompt: "Bring your passport and your ______ letter.", answer: "acceptance", explanation: "\"your passport and your acceptance letter\"." },
    { id: "m3", type: "mcq" as QuestionType, prompt: "Where can you collect your student card?", options: ["The Main Hall", "The support office", "The library desk", "Building four"], answer: "The library desk", explanation: "\"collect it from the library desk, not from the office\"." },
    { id: "m4", type: "mcq" as QuestionType, prompt: "The campus tour starts at", options: ["9:00", "10:00", "12:00", "2:00"], answer: "10:00", explanation: "\"starting at ten o'clock outside the cafe\"." },
    { id: "m5", type: "gap" as QuestionType, prompt: "Classes begin on ______.", answer: "thursday", explanation: "\"Classes begin on Thursday\"." },
    { id: "m6", type: "mcq" as QuestionType, prompt: "Do students need to buy textbooks before the first week?", options: ["Yes, all of them", "Only for languages", "No, not yet", "Only after registration"], answer: "No, not yet", explanation: "\"you do not need to buy textbooks yet\"." },
    { id: "m7", type: "mcq" as QuestionType, prompt: "The finance office is in", options: ["the Main Hall", "building four", "the library", "the sports centre"], answer: "building four", explanation: "\"the finance office is in building four\"." },
    { id: "m8", type: "gap" as QuestionType, prompt: "The finance office closes for lunch from 12:00 to ______.", answer: "one|1|1:00", explanation: "\"closed for lunch between twelve and one\"." },
    { id: "m9", type: "mcq" as QuestionType, prompt: "The welcome dinner is on", options: ["Wednesday", "Thursday", "Friday", "Saturday"], answer: "Friday", explanation: "\"on Friday at seven in the evening\"." },
    { id: "m10", type: "gap" as QuestionType, prompt: "Dinner tickets cost £______.", answer: "five|5", explanation: "\"Tickets cost five pounds\"." },
  ],
};

export const mockReading = {
  title: "Academic Reading · The Paperless Office",
  minutes: 20,
  passage: [
    "For thirty years, technology companies promised that computers would end the use of paper in offices. The prediction seemed reasonable: email replaced letters, files moved online, and printers became cheaper and faster. Yet global paper consumption for printing has remained surprisingly stable, and in some countries it has grown.",
    "One explanation lies in human behaviour. Reading on paper is often faster for long documents, and many people remember more of what they read in print. Studies of office workers found that most print a document at least once before a meeting, usually because they expect to write notes on it. Printing is also social: a document handed across a desk carries a kind of authority that a shared link does not.",
    "A second explanation is organisational. Digital systems promise savings, but changing them is expensive. A hospital that has stored records on paper for decades must scan, label and verify millions of pages before it can close its archive. In the meantime it runs two systems, which is more expensive than either one alone. Small businesses often find that the cost of new software and training is higher than the price of paper.",
    "There are signs of change. Several governments now require electronic filing for tax and legal documents, and some banks have stopped sending paper statements by default. Where printing is charged to the department that uses it, consumption falls quickly. The paperless office may arrive after all, but slowly, and for economic reasons rather than environmental ones.",
  ],
  questions: [
    { id: "r1", type: "tfng" as QuestionType, prompt: "Global printing on paper has fallen sharply in the last thirty years.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "The passage says consumption \"has remained surprisingly stable, and in some countries it has grown\"." },
    { id: "r2", type: "tfng" as QuestionType, prompt: "Many people remember more when they read a long text in print.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "TRUE", explanation: "Paragraph 2: \"many people remember more of what they read in print\"." },
    { id: "r3", type: "tfng" as QuestionType, prompt: "Most office workers print documents only for legal reasons.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "They print before meetings, to write notes; legal reasons are not mentioned." },
    { id: "r4", type: "mcq" as QuestionType, prompt: "Why is changing to digital records expensive for a hospital?", options: ["Paper is more expensive than software", "Old records must be scanned and checked", "Staff refuse to use computers", "Printers need replacing"], answer: "Old records must be scanned and checked", explanation: "Paragraph 3: it must \"scan, label and verify millions of pages\"." },
    { id: "r5", type: "tfng" as QuestionType, prompt: "Running paper and digital systems at the same time costs more than using only one.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "TRUE", explanation: "\"which is more expensive than either one alone\"." },
    { id: "r6", type: "gap" as QuestionType, prompt: "Some banks have stopped sending paper ______ by default.", answer: "statements", explanation: "Paragraph 4: \"paper statements by default\"." },
    { id: "r7", type: "mcq" as QuestionType, prompt: "What happens when printing is charged to the department that uses it?", options: ["Printing becomes faster", "Consumption falls quickly", "Staff print more at home", "Paper becomes cheaper"], answer: "Consumption falls quickly", explanation: "Paragraph 4: \"consumption falls quickly\"." },
    { id: "r8", type: "tfng" as QuestionType, prompt: "Governments in several countries now accept electronic tax documents.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "TRUE", explanation: "Paragraph 4: \"Several governments now require electronic filing for tax and legal documents\"." },
    { id: "r9", type: "mcq" as QuestionType, prompt: "What kind of authority does a printed document have, according to the passage?", options: ["Legal authority", "A social authority that a link lacks", "Financial authority", "No authority at all"], answer: "A social authority that a link lacks", explanation: "Paragraph 2 contrasts a document handed across a desk with a shared link." },
    { id: "r10", type: "mcq" as QuestionType, prompt: "The writer believes the paperless office will arrive", options: ["within five years", "only if laws change", "slowly, mainly for economic reasons", "never"], answer: "slowly, mainly for economic reasons", explanation: "The final sentence gives exactly this view." },
    { id: "r11", type: "gap" as QuestionType, prompt: "Small businesses find that software and training cost more than ______.", answer: "paper", explanation: "\"higher than the price of paper\"." },
    { id: "r12", type: "mcq" as QuestionType, prompt: "Which reason for printing is NOT mentioned?", options: ["Writing notes on the document", "Reading long documents faster", "Saving files for backup", "Sharing a document in a meeting"], answer: "Saving files for backup", explanation: "Backup printing is not mentioned in the passage." },
    { id: "r13", type: "tfng" as QuestionType, prompt: "The passage argues that environmental concern is the main reason offices are going paperless.", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: "FALSE", explanation: "The last line says \"for economic reasons rather than environmental ones\"." },
  ],
};

export const learnLessons = [
  {
    id: "format",
    title: "IELTS test format in 10 minutes",
    minutes: 10,
    goal: "Know exactly what happens on test day, section by section.",
    sections: [
      { heading: "Listening (30 min, 40 questions)", body: "Four recordings, played once. Section 1 is a everyday conversation, Section 2 a monologue, Sections 3 and 4 are academic. Write answers on the question paper, then transfer them." },
      { heading: "Reading (60 min, 40 questions)", body: "Three long passages, increasing difficulty. No extra time to transfer answers, so write them on the answer sheet as you go." },
      { heading: "Writing (60 min, 2 tasks)", body: "Task 1: describe data in 150 words, 20 minutes. Task 2: an essay of 250 words, 40 minutes. Task 2 is worth twice as much, so do it second but leave enough time." },
      { heading: "Speaking (11-14 min)", body: "Three parts: interview, a 2-minute talk from a cue card with 1 minute preparation, then a discussion. It can be on a different day." },
    ],
    tips: ["Your overall band is the average of the four skills, rounded to the nearest half band.", "Academic and General Training differ in Reading and Writing Task 1."],
  },
  {
    id: "reading-types",
    title: "Reading question types and how to beat them",
    minutes: 12,
    goal: "Recognise each question type and know the right method.",
    sections: [
      { heading: "True / False / Not Given", body: "TRUE means the passage agrees. FALSE means it disagrees. NOT GIVEN means there is no information. If you find yourself arguing with the passage, it is probably NOT GIVEN." },
      { heading: "Matching headings", body: "Read the first and last sentence of each paragraph first. The heading describes the whole paragraph, not one detail." },
      { heading: "Sentence completion", body: "Answers come in order. Use the word limit exactly, and copy spelling from the passage." },
      { heading: "Multiple choice", body: "Read the question stem first, then locate the relevant sentence. Wrong options often repeat words from the passage with a small change." },
    ],
    tips: ["Never spend more than 90 seconds on one question.", "Leave NOT GIVEN questions until the end if you are unsure."],
  },
  {
    id: "listening-traps",
    title: "Listening: the five common traps",
    minutes: 10,
    goal: "Stop losing marks on details you actually heard.",
    sections: [
      { heading: "Corrections", body: "Speakers often change their mind: \"Monday... sorry, Tuesday\". The second answer is the real one." },
      { heading: "Spelling", body: "Names and places are spelled out. Write them as you hear them, letter by letter." },
      { heading: "Numbers", body: "Watch for teens and tens: thirteen versus thirty. Also prices with discounts." },
      { heading: "Word limits", body: "If it says NO MORE THAN TWO WORDS, an article or number can make your answer wrong." },
      { heading: "Distractors", body: "All four options may be mentioned. Listen for the one that answers the question." },
    ],
    tips: ["Read the questions before each recording starts.", "Check grammar: a gap after \"a\" needs a singular noun."],
  },
  {
    id: "writing-task2",
    title: "Writing Task 2: a structure that scores 7",
    minutes: 15,
    goal: "Write a clear four-paragraph essay under time pressure.",
    sections: [
      { heading: "Introduction (40 words)", body: "Paraphrase the question, then state your position in one sentence. Do not copy the prompt." },
      { heading: "Body 1 (90 words)", body: "One main idea, explained, with an example. Start with a topic sentence." },
      { heading: "Body 2 (90 words)", body: "A second idea, or the opposing view if the question asks for discussion. Keep it balanced." },
      { heading: "Conclusion (40 words)", body: "Restate your position in new words. No new ideas." },
    ],
    tips: ["Answer the whole question: if it asks for both views and your opinion, give all three.", "Spend 3 minutes planning before writing."],
  },
  {
    id: "writing-task1",
    title: "Writing Task 1: describe, do not explain",
    minutes: 12,
    goal: "Summarise data accurately with the right language of change.",
    sections: [
      { heading: "Structure", body: "Introduction (paraphrase), overview of the main trends, then two paragraphs of detail grouped logically." },
      { heading: "Language of change", body: "rose, fell, doubled, halved, remained stable, peaked at, dropped sharply. Add adverbs: slightly, steadily, dramatically." },
      { heading: "Comparisons", body: "Use while and whereas: \"Country A rose steadily, whereas Country C remained flat until 2010\"." },
      { heading: "What to avoid", body: "No opinions, no reasons, no conclusion. Never describe every single number." },
    ],
    tips: ["Always write an overview: it is required for band 6 and above.", "Check the tense: past for finished years, future for projections."],
  },
  {
    id: "speaking",
    title: "Speaking Part 2: the 2-minute talk",
    minutes: 10,
    goal: "Speak for two minutes without stopping.",
    sections: [
      { heading: "Use the minute", body: "Write 4-5 keywords, not sentences. One keyword per bullet on the card." },
      { heading: "Structure the talk", body: "What, when, who, why it mattered, how you feel now. This gives you five mini-topics." },
      { heading: "Buy time naturally", body: "\"That's an interesting question...\", \"Let me think for a second...\". Then answer." },
      { heading: "If you go blank", body: "Describe the place, the weather, the people. Keep talking about the same topic." },
    ],
    tips: ["Record yourself on your phone and listen once.", "Aim for 1 minute 50 seconds to 2 minutes."],
  },
  {
    id: "cohesion",
    title: "Cohesion: linking ideas like a band 7 writer",
    minutes: 8,
    goal: "Connect sentences without sounding like a textbook.",
    sections: [
      { heading: "Do not overuse", body: "One linker per sentence looks mechanical. Vary them and sometimes use none." },
      { heading: "Reference words", body: "Use this, these, such, the former, the latter to point back instead of repeating nouns." },
      { heading: "Paragraph logic", body: "Each paragraph should make one point. If it makes two, split it." },
    ],
    tips: ["Learn 6 linkers well rather than 20 badly.", "Check that every However really contrasts."],
  },
  {
    id: "common-errors",
    title: "The 8 errors that lower your writing band",
    minutes: 8,
    goal: "Fix the mistakes examiners see most often.",
    sections: [
      { heading: "Articles", body: "\"the government\", \"a rise\", but \"society\" and \"education\" without an article." },
      { heading: "Subject-verb agreement", body: "\"The number of cars has risen\", not \"have risen\"." },
      { heading: "Countable nouns", body: "\"informations\", \"advices\", \"researches\" are wrong. Use pieces of information, advice, research." },
      { heading: "Prepositions", body: "an increase in, a decrease in, a solution to, depend on, responsible for." },
      { heading: "Word form", body: "\"economic\" (adjective) versus \"economy\" (noun) versus \"economically\" (adverb)." },
    ],
    tips: ["Keep the last 3 minutes to check articles and plurals.", "Short clear sentences score better than long broken ones."],
  },
];

export type SpeakingPrompt = {
  id: string;
  part: 1 | 2 | 3;
  title: string;
  cue: string;
  questions: string[];
  prepSeconds: number;
  speakSeconds: number;
};

export const speakingPrompts: SpeakingPrompt[] = [
  {
    id: "p1-hometown",
    part: 1,
    title: "Hometown",
    cue: "Part 1 interview: answer each question in two or three sentences.",
    questions: [
      "Where is your hometown?",
      "What do you like most about it?",
      "Has it changed much in recent years?",
      "Would you like to live there in the future?",
    ],
    prepSeconds: 0,
    speakSeconds: 60,
  },
  {
    id: "p1-study",
    part: 1,
    title: "Work and study",
    cue: "Part 1 interview: keep answers natural and specific.",
    questions: [
      "Do you work or are you a student?",
      "What do you enjoy about it?",
      "Why did you choose this subject or job?",
      "What would you like to do in the next few years?",
    ],
    prepSeconds: 0,
    speakSeconds: 60,
  },
  {
    id: "p2-place",
    part: 2,
    title: "A place to study",
    cue: "Describe a place where you like to study or work. You should say: where it is, what it looks like, what you do there, and explain why you like it.",
    questions: ["Describe a place where you like to study or work."],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "p2-person",
    part: 2,
    title: "A person who encouraged you",
    cue: "Describe a person who encouraged you to do something. You should say: who they are, how you know them, what they encouraged you to do, and explain how you felt about it.",
    questions: ["Describe a person who encouraged you to do something."],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "p2-skill",
    part: 2,
    title: "A skill you want to learn",
    cue: "Describe a skill you would like to learn. You should say: what it is, why you want to learn it, how you would learn it, and explain how it would change your life.",
    questions: ["Describe a skill you would like to learn."],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "p3-education",
    part: 3,
    title: "Education and society",
    cue: "Part 3 discussion: give an opinion, a reason and an example.",
    questions: [
      "Should university education be free for everyone?",
      "How has online learning changed education?",
      "Do exams measure ability fairly?",
      "What skills should schools teach that they do not teach now?",
    ],
    prepSeconds: 0,
    speakSeconds: 120,
  },
];
