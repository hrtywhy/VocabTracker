export type DailyWord = {
  word: string;
  meaning: string;
  example: string;
  level: "A2" | "B1" | "B2" | "C1";
  topic: string;
  partOfSpeech: "noun" | "verb" | "adj" | "adv";
};

// Curated common IELTS vocabulary (A2-C1). Bundled locally so daily words work offline.
export const DAILY_WORDS: DailyWord[] = [
  { word: "resilient", meaning: "able to recover quickly from difficulty", example: "Children are often more resilient than adults expect.", level: "C1", topic: "Personality", partOfSpeech: "adj" },
  { word: "alleviate", meaning: "to make a problem or pain less severe", example: "The new policy aims to alleviate traffic congestion.", level: "B2", topic: "Society", partOfSpeech: "verb" },
  { word: "substantial", meaning: "large in amount, value, or importance", example: "The project received substantial government funding.", level: "B2", topic: "General", partOfSpeech: "adj" },
  { word: "compelling", meaning: "very interesting or convincing", example: "She made a compelling argument for change.", level: "B2", topic: "Communication", partOfSpeech: "adj" },
  { word: "deteriorate", meaning: "to become worse over time", example: "Air quality can deteriorate during hot weather.", level: "B2", topic: "Environment", partOfSpeech: "verb" },
  { word: "abundant", meaning: "existing in large quantities", example: "The region has abundant natural resources.", level: "B2", topic: "Environment", partOfSpeech: "adj" },
  { word: "acquire", meaning: "to gain or obtain something", example: "Students acquire new vocabulary through reading.", level: "B1", topic: "Education", partOfSpeech: "verb" },
  { word: "adapt", meaning: "to change to suit new conditions", example: "Animals adapt to survive in harsh climates.", level: "B1", topic: "Nature", partOfSpeech: "verb" },
  { word: "adequate", meaning: "enough for a particular purpose", example: "The room was small but adequate for one person.", level: "B2", topic: "General", partOfSpeech: "adj" },
  { word: "advocate", meaning: "to publicly support an idea or policy", example: "Doctors advocate regular exercise for good health.", level: "B2", topic: "Society", partOfSpeech: "verb" },
  { word: "affordable", meaning: "not too expensive for most people", example: "The city needs more affordable housing.", level: "B1", topic: "Economy", partOfSpeech: "adj" },
  { word: "allocate", meaning: "to give time, money, or resources for a purpose", example: "Schools should allocate more time to reading.", level: "B2", topic: "Education", partOfSpeech: "verb" },
  { word: "ambiguous", meaning: "having more than one possible meaning", example: "The instructions were ambiguous and confused everyone.", level: "C1", topic: "Communication", partOfSpeech: "adj" },
  { word: "anticipate", meaning: "to expect something to happen", example: "We anticipate a rise in demand next year.", level: "B2", topic: "General", partOfSpeech: "verb" },
  { word: "approach", meaning: "a way of dealing with something", example: "The school adopted a new approach to teaching.", level: "B1", topic: "Education", partOfSpeech: "noun" },
  { word: "assess", meaning: "to judge or evaluate something", example: "Teachers assess students through exams and projects.", level: "B2", topic: "Education", partOfSpeech: "verb" },
  { word: "awareness", meaning: "knowledge or understanding of a situation", example: "The campaign raised awareness of mental health.", level: "B1", topic: "Health", partOfSpeech: "noun" },
  { word: "beneficial", meaning: "having a good or helpful effect", example: "Regular sleep is beneficial for memory.", level: "B2", topic: "Health", partOfSpeech: "adj" },
  { word: "biodiversity", meaning: "the variety of plants and animals in a place", example: "Protecting forests helps preserve biodiversity.", level: "B2", topic: "Environment", partOfSpeech: "noun" },
  { word: "brief", meaning: "lasting only a short time", example: "The manager gave a brief introduction.", level: "A2", topic: "General", partOfSpeech: "adj" },
  { word: "candidate", meaning: "a person being considered for a job or position", example: "Each candidate was interviewed for thirty minutes.", level: "B1", topic: "Work", partOfSpeech: "noun" },
  { word: "capacity", meaning: "the maximum amount something can contain or do", example: "The stadium has a capacity of 60,000 people.", level: "B2", topic: "General", partOfSpeech: "noun" },
  { word: "challenge", meaning: "something difficult that tests ability", example: "Learning a new language is a rewarding challenge.", level: "A2", topic: "Education", partOfSpeech: "noun" },
  { word: "collaborate", meaning: "to work together with others", example: "The two companies collaborated on the research.", level: "B2", topic: "Work", partOfSpeech: "verb" },
  { word: "commute", meaning: "to travel regularly between home and work", example: "Many people commute by train to avoid traffic.", level: "B1", topic: "Transport", partOfSpeech: "verb" },
  { word: "consequence", meaning: "a result or effect of an action", example: "Pollution has serious consequences for health.", level: "B1", topic: "Environment", partOfSpeech: "noun" },
  { word: "conserve", meaning: "to protect something from waste or damage", example: "We should conserve water during dry seasons.", level: "B2", topic: "Environment", partOfSpeech: "verb" },
  { word: "consistent", meaning: "always behaving or happening in a similar way", example: "Consistent practice leads to steady improvement.", level: "B2", topic: "Education", partOfSpeech: "adj" },
  { word: "consume", meaning: "to use up a resource or eat/drink something", example: "Modern households consume a lot of electricity.", level: "B1", topic: "Environment", partOfSpeech: "verb" },
  { word: "contribute", meaning: "to help cause or add to something", example: "Everyone can contribute to a cleaner city.", level: "B1", topic: "Society", partOfSpeech: "verb" },
  { word: "controversial", meaning: "causing public disagreement", example: "The proposal was controversial among residents.", level: "B2", topic: "Society", partOfSpeech: "adj" },
  { word: "convenient", meaning: "easy to use or suiting your plans", example: "Online banking is convenient for busy people.", level: "B1", topic: "Technology", partOfSpeech: "adj" },
  { word: "crucial", meaning: "extremely important", example: "Sleep is crucial for concentration.", level: "B2", topic: "Health", partOfSpeech: "adj" },
  { word: "curious", meaning: "eager to learn or know something", example: "Curious students ask thoughtful questions.", level: "A2", topic: "Personality", partOfSpeech: "adj" },
  { word: "decline", meaning: "to become smaller or worse", example: "The number of bees has declined in recent years.", level: "B2", topic: "Environment", partOfSpeech: "verb" },
  { word: "demonstrate", meaning: "to show clearly by giving proof or example", example: "The study demonstrates the benefits of exercise.", level: "B2", topic: "Education", partOfSpeech: "verb" },
  { word: "diverse", meaning: "including many different types", example: "The city has a diverse population.", level: "B2", topic: "Society", partOfSpeech: "adj" },
  { word: "efficient", meaning: "working well without wasting time or energy", example: "Public transport is often more efficient than driving.", level: "B1", topic: "Technology", partOfSpeech: "adj" },
  { word: "eliminate", meaning: "to remove something completely", example: "The program aims to eliminate waste.", level: "B2", topic: "General", partOfSpeech: "verb" },
  { word: "emerge", meaning: "to appear or become known", example: "New trends emerge quickly on social media.", level: "B2", topic: "Society", partOfSpeech: "verb" },
  { word: "emphasis", meaning: "special importance given to something", example: "The course places emphasis on practical skills.", level: "B2", topic: "Education", partOfSpeech: "noun" },
  { word: "enhance", meaning: "to improve the quality or value of something", example: "Good lighting can enhance a room's atmosphere.", level: "B2", topic: "General", partOfSpeech: "verb" },
  { word: "enormous", meaning: "very large in size or amount", example: "The internet has had an enormous impact on communication.", level: "B1", topic: "Technology", partOfSpeech: "adj" },
  { word: "estimate", meaning: "to make an approximate calculation", example: "Scientists estimate the population at one million.", level: "B1", topic: "General", partOfSpeech: "verb" },
  { word: "evidence", meaning: "facts or signs that show something is true", example: "There is strong evidence that exercise reduces stress.", level: "B1", topic: "Health", partOfSpeech: "noun" },
  { word: "expand", meaning: "to become larger or include more", example: "The company plans to expand into new markets.", level: "B1", topic: "Work", partOfSpeech: "verb" },
  { word: "expenditure", meaning: "the amount of money spent", example: "Government expenditure on health has increased.", level: "C1", topic: "Economy", partOfSpeech: "noun" },
  { word: "flexible", meaning: "able to change easily to suit conditions", example: "Flexible working hours can improve morale.", level: "B1", topic: "Work", partOfSpeech: "adj" },
  { word: "flourish", meaning: "to grow or develop well", example: "Plants flourish in warm, sunny conditions.", level: "C1", topic: "Nature", partOfSpeech: "verb" },
  { word: "fundamental", meaning: "forming the base or most important part", example: "Trust is fundamental to a good relationship.", level: "B2", topic: "General", partOfSpeech: "adj" },
  { word: "genuine", meaning: "real and sincere", example: "She showed genuine concern for her friend.", level: "B2", topic: "Personality", partOfSpeech: "adj" },
  { word: "gradual", meaning: "happening slowly over time", example: "There was a gradual improvement in his writing.", level: "B2", topic: "General", partOfSpeech: "adj" },
  { word: "hesitate", meaning: "to pause before doing something", example: "Do not hesitate to ask for help.", level: "B1", topic: "Communication", partOfSpeech: "verb" },
  { word: "impact", meaning: "a strong effect on something", example: "Technology has a major impact on education.", level: "B1", topic: "Technology", partOfSpeech: "noun" },
  { word: "implement", meaning: "to put a plan into action", example: "The city will implement the new rules next month.", level: "B2", topic: "Society", partOfSpeech: "verb" },
  { word: "incentive", meaning: "something that encourages a person to act", example: "Tax incentives encourage people to recycle.", level: "B2", topic: "Economy", partOfSpeech: "noun" },
  { word: "inevitable", meaning: "certain to happen and impossible to avoid", example: "Some change is inevitable in any career.", level: "B2", topic: "General", partOfSpeech: "adj" },
  { word: "influence", meaning: "the power to affect how someone thinks or acts", example: "Parents have a strong influence on their children.", level: "B1", topic: "Society", partOfSpeech: "noun" },
  { word: "initiative", meaning: "a new plan to solve a problem or improve something", example: "The school launched an initiative to reduce plastic.", level: "B2", topic: "Society", partOfSpeech: "noun" },
  { word: "innovative", meaning: "using new ideas or methods", example: "The company is known for its innovative designs.", level: "B2", topic: "Technology", partOfSpeech: "adj" },
  { word: "insight", meaning: "a deep understanding of something", example: "The book gives insight into daily life in the past.", level: "B2", topic: "Education", partOfSpeech: "noun" },
  { word: "invest", meaning: "to put money or effort into something for future benefit", example: "The government will invest in public transport.", level: "B1", topic: "Economy", partOfSpeech: "verb" },
  { word: "isolate", meaning: "to separate something from others", example: "Patients with the illness were isolated.", level: "B2", topic: "Health", partOfSpeech: "verb" },
  { word: "justify", meaning: "to give a good reason for something", example: "Can you justify the cost of this project?", level: "B2", topic: "Communication", partOfSpeech: "verb" },
  { word: "maintain", meaning: "to keep something in good condition", example: "It is important to maintain a healthy diet.", level: "B1", topic: "Health", partOfSpeech: "verb" },
  { word: "mandatory", meaning: "required by rule or law", example: "Wearing a helmet is mandatory for cyclists.", level: "B2", topic: "Society", partOfSpeech: "adj" },
  { word: "migrate", meaning: "to move from one place to another", example: "Many birds migrate south for the winter.", level: "B1", topic: "Nature", partOfSpeech: "verb" },
  { word: "moderate", meaning: "average in amount; not extreme", example: "Moderate exercise is good for most people.", level: "B2", topic: "Health", partOfSpeech: "adj" },
  { word: "monitor", meaning: "to watch and check something over time", example: "Doctors monitor the patient's progress.", level: "B2", topic: "Health", partOfSpeech: "verb" },
  { word: "motivate", meaning: "to give someone a reason to do something", example: "Good teachers motivate students to learn.", level: "B1", topic: "Education", partOfSpeech: "verb" },
  { word: "neglect", meaning: "to fail to give proper care or attention", example: "Do not neglect your sleep before the exam.", level: "B2", topic: "Health", partOfSpeech: "verb" },
  { word: "notion", meaning: "an idea or belief about something", example: "The notion that success is easy is misleading.", level: "C1", topic: "General", partOfSpeech: "noun" },
  { word: "obstacle", meaning: "something that makes progress difficult", example: "Lack of time is a common obstacle to study.", level: "B2", topic: "General", partOfSpeech: "noun" },
  { word: "obvious", meaning: "easy to see or understand", example: "It was obvious that she had practiced a lot.", level: "A2", topic: "General", partOfSpeech: "adj" },
  { word: "outcome", meaning: "the final result of a process or event", example: "The outcome of the meeting was positive.", level: "B2", topic: "Work", partOfSpeech: "noun" },
  { word: "participate", meaning: "to take part in an activity", example: "All students are encouraged to participate.", level: "B1", topic: "Education", partOfSpeech: "verb" },
  { word: "persuade", meaning: "to make someone agree to do something", example: "He persuaded his friend to join the class.", level: "B1", topic: "Communication", partOfSpeech: "verb" },
  { word: "potential", meaning: "the possibility to develop or succeed", example: "The student has great potential in science.", level: "B2", topic: "Education", partOfSpeech: "noun" },
  { word: "practical", meaning: "useful and suitable for real situations", example: "The course offers practical advice for beginners.", level: "B1", topic: "Education", partOfSpeech: "adj" },
  { word: "predict", meaning: "to say what will happen in the future", example: "It is hard to predict the weather accurately.", level: "B1", topic: "General", partOfSpeech: "verb" },
  { word: "preserve", meaning: "to keep something safe from harm or loss", example: "We must preserve historic buildings.", level: "B2", topic: "Society", partOfSpeech: "verb" },
  { word: "prioritize", meaning: "to decide what is most important", example: "You should prioritize tasks with deadlines.", level: "B2", topic: "Work", partOfSpeech: "verb" },
  { word: "promote", meaning: "to help something grow or become popular", example: "The campaign promotes healthy eating.", level: "B1", topic: "Health", partOfSpeech: "verb" },
  { word: "pursue", meaning: "to follow a goal or activity over time", example: "She decided to pursue a career in medicine.", level: "B2", topic: "Work", partOfSpeech: "verb" },
  { word: "rapid", meaning: "happening very quickly", example: "The city has seen rapid population growth.", level: "B1", topic: "Society", partOfSpeech: "adj" },
  { word: "reasonable", meaning: "fair, sensible, and not extreme", example: "The prices are reasonable for the quality.", level: "B1", topic: "General", partOfSpeech: "adj" },
  { word: "recognize", meaning: "to know something because you have seen it before", example: "I did not recognize him with his new haircut.", level: "A2", topic: "General", partOfSpeech: "verb" },
  { word: "reduce", meaning: "to make something smaller or less", example: "Turning off lights helps reduce energy use.", level: "A2", topic: "Environment", partOfSpeech: "verb" },
  { word: "relevant", meaning: "connected to what is being discussed", example: "Please include only relevant details in your answer.", level: "B2", topic: "Communication", partOfSpeech: "adj" },
  { word: "reliable", meaning: "able to be trusted or depended on", example: "She is a reliable friend who keeps promises.", level: "B1", topic: "Personality", partOfSpeech: "adj" },
  { word: "reluctant", meaning: "not willing to do something", example: "He was reluctant to speak in front of the class.", level: "B2", topic: "Personality", partOfSpeech: "adj" },
  { word: "remote", meaning: "far away; or done from a distance", example: "Remote work has become common since 2020.", level: "B1", topic: "Work", partOfSpeech: "adj" },
  { word: "resident", meaning: "a person who lives in a place", example: "Local residents complained about the noise.", level: "B1", topic: "Society", partOfSpeech: "noun" },
  { word: "restrict", meaning: "to limit something", example: "The library restricts food and drinks.", level: "B2", topic: "Society", partOfSpeech: "verb" },
  { word: "rural", meaning: "relating to the countryside", example: "Rural areas often have less public transport.", level: "B1", topic: "Society", partOfSpeech: "adj" },
  { word: "significant", meaning: "important or large enough to be noticed", example: "There was a significant increase in sales.", level: "B2", topic: "General", partOfSpeech: "adj" },
  { word: "solution", meaning: "a way to solve a problem", example: "We need a practical solution to this issue.", level: "A2", topic: "General", partOfSpeech: "noun" },
  { word: "stable", meaning: "not likely to change or fail suddenly", example: "A stable income helps families plan ahead.", level: "B2", topic: "Economy", partOfSpeech: "adj" },
  { word: "sufficient", meaning: "enough for what is needed", example: "The evidence was not sufficient to prove the claim.", level: "B2", topic: "General", partOfSpeech: "adj" },
  { word: "sustainable", meaning: "able to continue without harming the environment", example: "Cycling is a sustainable form of transport.", level: "B2", topic: "Environment", partOfSpeech: "adj" },
  { word: "tendency", meaning: "a habit of behaving in a certain way", example: "He has a tendency to arrive late.", level: "B2", topic: "Personality", partOfSpeech: "noun" },
  { word: "transform", meaning: "to change something completely", example: "The internet has transformed how we learn.", level: "B2", topic: "Technology", partOfSpeech: "verb" },
  { word: "trend", meaning: "a general direction of change", example: "There is a growing trend toward remote work.", level: "B1", topic: "Society", partOfSpeech: "noun" },
  { word: "unique", meaning: "one of a kind; unlike anything else", example: "Every student has a unique learning style.", level: "B1", topic: "General", partOfSpeech: "adj" },
  { word: "urban", meaning: "relating to a city or town", example: "Urban parks improve quality of life.", level: "B1", topic: "Society", partOfSpeech: "adj" },
  { word: "valuable", meaning: "worth a lot or very useful", example: "Feedback from teachers is valuable.", level: "A2", topic: "Education", partOfSpeech: "adj" },
  { word: "visible", meaning: "able to be seen", example: "The stars were clearly visible that night.", level: "B1", topic: "General", partOfSpeech: "adj" },
  { word: "vulnerable", meaning: "easy to hurt or harm", example: "Young children are vulnerable to infections.", level: "B2", topic: "Health", partOfSpeech: "adj" },
  { word: "widespread", meaning: "found or happening over a large area", example: "The use of smartphones is widespread.", level: "B2", topic: "Technology", partOfSpeech: "adj" },
  { word: "withdraw", meaning: "to take something back or remove yourself", example: "She decided to withdraw from the course.", level: "B2", topic: "General", partOfSpeech: "verb" },
  { word: "worthwhile", meaning: "worth the time or effort spent", example: "Learning vocabulary every day is worthwhile.", level: "B2", topic: "Education", partOfSpeech: "adj" },
  { word: "acknowledge", meaning: "to accept or admit something is true", example: "The company acknowledged the mistake.", level: "B2", topic: "Communication", partOfSpeech: "verb" },
  { word: "boost", meaning: "to increase or improve something", example: "A good breakfast can boost your energy.", level: "B1", topic: "Health", partOfSpeech: "verb" },
  { word: "capture", meaning: "to catch or record something", example: "The photo captures the beauty of the sunset.", level: "B1", topic: "General", partOfSpeech: "verb" },
  { word: "decline", meaning: "a decrease in amount or quality", example: "There has been a decline in newspaper sales.", level: "B2", topic: "Society", partOfSpeech: "noun" },
  { word: "expose", meaning: "to show something or put someone in contact with it", example: "Travel exposes people to different cultures.", level: "B2", topic: "Society", partOfSpeech: "verb" },
  { word: "feasible", meaning: "possible to do easily or conveniently", example: "It is not feasible to finish the work in one day.", level: "C1", topic: "Work", partOfSpeech: "adj" },
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getDailyWords(dateKey: string, count = 5): DailyWord[] {
  const total = DAILY_WORDS.length;
  const start = hashString(dateKey) % total;
  const picked: DailyWord[] = [];
  for (let i = 0; i < count && i < total; i++) {
    picked.push(DAILY_WORDS[(start + i * 13) % total]); // step coprime with list size to spread levels/topics
  }
  return picked;
}
