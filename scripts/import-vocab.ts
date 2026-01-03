import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, Timestamp } from "firebase/firestore";

// Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyDWLN9BFXFCLnJlHqpkqQqOqcqRKUkCuGU",
    authDomain: "vocabtracker-c9f0d.firebaseapp.com",
    projectId: "vocabtracker-c9f0d",
    storageBucket: "vocabtracker-c9f0d.firebasestorage.app",
    messagingSenderId: "1041086033933",
    appId: "1:1041086033933:web:5e2e3f3d7a3a8b8b8b8b8b"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Vocabulary data to import
const vocabularyData = [
    { word: "therefore", meaning: "oleh karena itu", contextUse: "The project was delayed; therefore, the deadline was extended.", synonyms: ["thus", "hence", "consequently"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "B2" },
    { word: "although", meaning: "meskipun", contextUse: "Although it was raining, they decided to continue the hike.", synonyms: ["even though", "though", "albeit"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "B1" },
    { word: "meanwhile", meaning: "sementara itu", contextUse: "She was preparing dinner; meanwhile, her brother was setting the table.", synonyms: ["at the same time", "concurrently", "in the meantime"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "B2" },
    { word: "nevertheless", meaning: "walaupun demikian", contextUse: "The task was challenging; nevertheless, they managed to complete it on time.", synonyms: ["however", "nonetheless", "still"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "C1" },
    { word: "moreover", meaning: "selain itu", contextUse: "The book is informative; moreover, it's very engaging to read.", synonyms: ["furthermore", "additionally", "also"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "B2" },
    { word: "despite", meaning: "meskipun", contextUse: "She completed the marathon despite feeling unwell.", synonyms: ["in spite of", "even though"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "B2" },
    { word: "nonetheless", meaning: "walaupun demikian", contextUse: "The weather was terrible; nonetheless, they enjoyed the trip.", synonyms: ["nevertheless", "however", "even so"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "C1" },
    { word: "indeed", meaning: "memang", contextUse: "Indeed, your efforts are commendable.", synonyms: ["truly", "certainly", "in fact"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "B2" },
    { word: "desire to read", meaning: "keinginan untuk membaca/minat baca", contextUse: "Her desire to read books grew after visiting the library.", synonyms: ["interest in reading", "craving for knowledge"], antonyms: [], partOfSpeech: "phrase", topic: "Education", level: "B1" },
    { word: "foster", meaning: "mengasuh", contextUse: "The teacher fostered creativity in her students.", synonyms: ["nurture", "encourage", "promote"], antonyms: [], partOfSpeech: "verb", topic: "Education", level: "C1" },
    { word: "indelibly etched", meaning: "terukir secara mendalam", contextUse: "That memory is indelibly etched in my mind.", synonyms: ["permanently engraved", "deeply imprinted"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "C2" },
    { word: "diminutive", meaning: "kecil", contextUse: "The diminutive kitten played with a ball of yarn.", synonyms: ["tiny", "small", "petite"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "C1" },
    { word: "dreaded", meaning: "sesuatu yang sangat ditakuti", contextUse: "The dreaded exam finally arrived.", synonyms: ["feared", "terrifying", "ominous"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "B2" },
    { word: "plethora", meaning: "kebanyakan", contextUse: "He has a plethora of ideas for the project.", synonyms: ["abundance", "excess", "profusion"], antonyms: [], partOfSpeech: "noun", topic: "General", level: "C1" },
    { word: "sightseeing", meaning: "bertamasya", contextUse: "We spent the weekend sightseeing in Paris.", synonyms: ["touring", "exploring", "visiting"], antonyms: [], partOfSpeech: "noun", topic: "General", level: "A2" },
    { word: "on the outskirt of my city", meaning: "pinggiran kotaku", contextUse: "There's a beautiful park on the outskirts of my city.", synonyms: ["suburbs", "periphery", "edge"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "B1" },
    { word: "by and large", meaning: "umumnya", contextUse: "By and large, the event was successful despite some issues.", synonyms: ["generally", "overall", "mostly"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "C1" },
    { word: "whereas", meaning: "sebaliknya", contextUse: "He enjoys hiking, whereas she prefers swimming.", synonyms: ["while", "but", "although"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "B2" },
    { word: "to sum up", meaning: "sebagai kesimpulan", contextUse: "To sum up, the results were better than expected.", synonyms: ["in conclusion", "in summary", "to summarize"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "B2" },
    { word: "merely", meaning: "hanya", contextUse: "She was merely trying to help.", synonyms: ["only", "simply", "just"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "B2" },
    { word: "enormous", meaning: "sangat besar", contextUse: "The elephant is an enormous animal.", synonyms: ["massive", "huge", "gigantic"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "B1" },
    { word: "sculptor", meaning: "pemahat", contextUse: "The sculptor carved a magnificent statue out of marble.", synonyms: ["carver", "artist", "mason"], antonyms: [], partOfSpeech: "noun", topic: "Society", level: "B2" },
    { word: "abandon", meaning: "meninggalkan", contextUse: "They had to abandon the ship due to the storm.", synonyms: ["leave", "forsake", "desert"], antonyms: [], partOfSpeech: "verb", topic: "General", level: "B2" },
    { word: "notorious", meaning: "terkenal", contextUse: "The area is notorious for pickpockets.", synonyms: ["infamous", "well-known"], antonyms: [], partOfSpeech: "adj", topic: "Society", level: "C1" },
    { word: "urged", meaning: "mendesak", contextUse: "He urged his friend to take the opportunity.", synonyms: ["pressed", "insisted", "encouraged"], antonyms: [], partOfSpeech: "verb", topic: "General", level: "B2" },
    { word: "scarcity", meaning: "langka", contextUse: "There is a scarcity of clean drinking water in the region.", synonyms: ["shortage", "lack", "dearth"], antonyms: [], partOfSpeech: "noun", topic: "Environment", level: "C1" },
    { word: "unconvinced", meaning: "tidak yakin", contextUse: "She remained unconvinced by his argument.", synonyms: ["doubtful", "skeptical", "unsure"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "B2" },
    { word: "gruesome", meaning: "menakutkan", contextUse: "The detective discovered a gruesome scene at the crime site.", synonyms: ["horrifying", "ghastly", "macabre"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "C1" },
    { word: "prodigious memory", meaning: "memori yang luar biasa", contextUse: "His prodigious memory helped him excel in school.", synonyms: ["exceptional memory", "remarkable memory"], antonyms: [], partOfSpeech: "phrase", topic: "Education", level: "C2" },
    { word: "convenient", meaning: "nyaman", contextUse: "The location is very convenient for commuting.", synonyms: ["practical", "handy", "suitable"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "B1" },
    { word: "spill", meaning: "menumpahkan", contextUse: "She spilled coffee on her shirt.", synonyms: ["pour out", "drip", "slosh", "overflow"], antonyms: [], partOfSpeech: "verb", topic: "General", level: "A2" },
    { word: "exasperating situation", meaning: "keadaan yang membuat frustasi", contextUse: "It was an exasperating situation when the team missed the deadline.", synonyms: ["frustrating", "aggravating"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "C1" },
    { word: "fully realize", meaning: "benar-benar mengerti", contextUse: "He didn't fully realize the importance of teamwork until he faced a crisis.", synonyms: ["completely understand", "grasp"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "B2" },
    { word: "heal lots of things", meaning: "memperbaiki keadaan", contextUse: "Good communication can heal lots of things in a relationship.", synonyms: ["mend", "improve", "fix"], antonyms: [], partOfSpeech: "phrase", topic: "Health", level: "B2" },
    { word: "impossible person", meaning: "orang yang susah diajak kerjasama", contextUse: "Working with an impossible person drained everyone's energy.", synonyms: ["uncooperative", "difficult"], antonyms: [], partOfSpeech: "phrase", topic: "Society", level: "B2" },
    { word: "pay the consequences", meaning: "menerima akibat", contextUse: "If you skip your responsibilities, you'll pay the consequences later.", synonyms: ["face the consequences", "bear the cost"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "B2" },
    { word: "fills his glass up", meaning: "menghabiskan kesabaran seseorang", contextUse: "The constant interruptions finally filled his glass up, and he snapped.", synonyms: ["push to the limit", "exhaust patience"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "C1" },
    { word: "do routine", meaning: "mengulang hal yang sama", contextUse: "He got bored doing the same routine every single day.", synonyms: ["follow a routine", "repeat tasks"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "A2" },
    { word: "lousy performances", meaning: "penampilan buruk", contextUse: "The team was criticized for their lousy performances in the finals.", synonyms: ["poor", "subpar", "bad"], antonyms: [], partOfSpeech: "phrase", topic: "General", level: "B2" },
    { word: "rammed earth", meaning: "tanah padat", contextUse: "The rammed earth walls of the building provide excellent insulation, keeping the interior cool in summer and warm in winter", synonyms: ["compressed earth"], antonyms: [], partOfSpeech: "phrase", topic: "Technology", level: "C1" },
    { word: "mud", meaning: "lumpur", contextUse: "After the storm, the hiking trail was covered in thick mud.", synonyms: ["sludge", "muck", "clay", "mire", "dirt"], antonyms: [], partOfSpeech: "noun", topic: "Environment", level: "A2" },
    { word: "susceptible from erosion", meaning: "rentan terhadap erosi", contextUse: "The sandy cliffs are highly susceptible to erosion, especially during heavy rains.", synonyms: ["vulnerable to degradation", "prone to wearing away", "easily eroded", "exposed to erosion", "fragile"], antonyms: [], partOfSpeech: "phrase", topic: "Environment", level: "C1" },
    { word: "co-presently", meaning: "saat ini", contextUse: "The team members worked co-presently on the project, ensuring seamless collaboration.", synonyms: ["simultaneously", "concurrently", "together", "at the same time", "in tandem"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "C2" },
    { word: "didactic", meaning: "bersifat mendidik", contextUse: "The novel has a didactic tone, offering readers profound lessons about compassion and resilience.", synonyms: ["educational", "instructive", "pedagogical", "moralizing", "preachy"], antonyms: [], partOfSpeech: "adj", topic: "Education", level: "C2" },
    { word: "murky", meaning: "suram", contextUse: "The water in the pond was murky and unclear.", synonyms: ["gloomy", "obscure", "unclear"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "B2" },
    { word: "breakages", meaning: "kerusakan", contextUse: "The company reported several breakages during shipping.", synonyms: ["damage", "fractures", "ruptures"], antonyms: [], partOfSpeech: "noun", topic: "General", level: "B2" },
    { word: "excursion", meaning: "tamasya", contextUse: "The school organized an excursion to the museum.", synonyms: ["trip", "outing", "journey"], antonyms: [], partOfSpeech: "noun", topic: "General", level: "B1" },
    { word: "refuge", meaning: "perlindungan, tempat berlindung", contextUse: "The cave provided refuge from the storm.", synonyms: ["shelter", "haven", "sanctuary"], antonyms: [], partOfSpeech: "noun", topic: "General", level: "B2" },
    { word: "decay", meaning: "pembusukan, kerusakan, kemunduran", contextUse: "The decay of the abandoned building was evident from the collapsed roof.", synonyms: ["deterioration", "decomposition", "rot", "decline"], antonyms: [], partOfSpeech: "noun", topic: "Environment", level: "B2" },
    { word: "extinction", meaning: "kepunahan, pemusnahan, punahnya", contextUse: "Many species are facing extinction due to deforestation.", synonyms: ["annihilation", "eradication", "disappearance", "extermination"], antonyms: [], partOfSpeech: "noun", topic: "Environment", level: "C1" },
    { word: "padded", meaning: "berlapis, empuk, diberi bantalan", contextUse: "He wore a padded jacket to keep warm in the winter", synonyms: ["cushioned", "softened", "reinforced"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "B1" },
    { word: "overindulging", meaning: "berlebihan dalam memanjakan diri, terlalu banyak mengonsumsi", contextUse: "He regretted overindulging in sweets during the holidays", synonyms: ["overconsuming", "excessive", "overdoing", "bingeing"], antonyms: [], partOfSpeech: "verb", topic: "Health", level: "C1" },
    { word: "germs", meaning: "kuman, mikroba, bakteri", contextUse: "Washing your hands helps prevent the spread of germs", synonyms: ["bacteria", "microorganisms", "pathogens", "viruses"], antonyms: [], partOfSpeech: "noun", topic: "Health", level: "B1" },
    { word: "planlessly", meaning: "tanpa rencana, sembarangan", contextUse: "He wandered planlessly through the city", synonyms: ["aimlessly", "randomly", "unsystematically", "haphazardly"], antonyms: [], partOfSpeech: "adv", topic: "General", level: "C1" },
    { word: "refute", meaning: "menyangkal, membantah, menolak dengan bukti", contextUse: "The scientist refuted the false claims with strong evidence", synonyms: ["disprove", "rebut", "contradict", "deny"], antonyms: [], partOfSpeech: "verb", topic: "General", level: "C1" },
    { word: "dire", meaning: "gawat, parah, mengerikan, mendesak", contextUse: "The country is facing a dire economic crisis", synonyms: ["urgent", "severe", "terrible", "critical"], antonyms: [], partOfSpeech: "adj", topic: "Society", level: "C1" },
    { word: "wanderers", meaning: "pengembara, pengelana, orang yang berkeliaran", contextUse: "The desert was home to many wanderers searching for water.", synonyms: ["nomads", "drifters", "roamers", "vagabonds"], antonyms: [], partOfSpeech: "noun", topic: "General", level: "B2" },
    { word: "irate", meaning: "marah, geram, murka", contextUse: "The irate customer demanded a refund immediately", synonyms: ["furious", "angry", "enraged", "outraged"], antonyms: [], partOfSpeech: "adj", topic: "General", level: "C1" },
    { word: "alleviate", meaning: "meringankan", contextUse: "Measures were taken to alleviate the problem", synonyms: ["relieve", "lessen"], antonyms: ["aggravate"], partOfSpeech: "verb", topic: "General", level: "C1" },
    { word: "prominent", meaning: "menonjol; terkemuka", contextUse: "She is a prominent figure in the tech industry", synonyms: ["eminent", "notable", "influential", "well-known"], antonyms: ["obscure"], partOfSpeech: "adj", topic: "Society", level: "C1" },
    { word: "rowing", meaning: "mendayung", contextUse: "He is a rowing athlete.", synonyms: ["crew", "sculling"], antonyms: [], partOfSpeech: "noun", topic: "General", level: "B1" },
    { word: "luminary", meaning: "tokoh terkenal; orang berpengaruh", contextUse: "Several scientific luminaries attended the conference.", synonyms: ["notable", "celebrity", "dignitary", "icon"], antonyms: [], partOfSpeech: "noun", topic: "Society", level: "C2" },
    { word: "whisperer", meaning: "pawang; orang yang ahli menenangkan atau mengendalikan sesuatu", contextUse: "He's known as a 'cat whisperer' because he can calm any cat.", synonyms: ["tamer", "handler", "expert", "charmer"], antonyms: [], partOfSpeech: "noun", topic: "General", level: "C1" },
    { word: "destruction", meaning: "kerusakan; kehancuran", contextUse: "The storm caused massive destruction across the region.", synonyms: ["devastation", "ruin", "demolition", "wreckage"], antonyms: [], partOfSpeech: "noun", topic: "Environment", level: "B2" },
];

// Your user ID - replace with actual user ID
const USER_ID = "YOUR_USER_ID_HERE"; // You need to replace this with your actual Firebase user ID

async function importVocabulary() {
    console.log(`Starting import of ${vocabularyData.length} vocabulary words...`);

    const now = Timestamp.now();
    let successCount = 0;
    let errorCount = 0;

    for (const vocab of vocabularyData) {
        try {
            await addDoc(collection(db, "vocabularies"), {
                ...vocab,
                createdBy: USER_ID,
                reviewCount: 0,
                lastReviewedAt: null,
                nextReviewAt: now,
                mastery: "new",
                createdAt: now,
                updatedAt: now,
            });
            successCount++;
            console.log(`✓ Added: ${vocab.word}`);
        } catch (error) {
            errorCount++;
            console.error(`✗ Failed to add ${vocab.word}:`, error);
        }
    }

    console.log(`\nImport complete!`);
    console.log(`Success: ${successCount}`);
    console.log(`Errors: ${errorCount}`);
}

importVocabulary().then(() => {
    console.log("Script finished");
    process.exit(0);
}).catch((error) => {
    console.error("Script failed:", error);
    process.exit(1);
});
