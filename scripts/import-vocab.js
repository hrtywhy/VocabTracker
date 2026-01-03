// Run this script with: node scripts/import-vocab.js
// Make sure to replace YOUR_USER_ID_HERE with your actual Firebase user ID

const { initializeApp } = require("firebase/app");
const { getFirestore, collection, addDoc, Timestamp } = require("firebase/firestore");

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

// IMPORTANT: Replace this with your actual user ID from Firebase Authentication
const USER_ID = "YOUR_USER_ID_HERE";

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
    { word: "enormous", meaning: "sangat besar", contextUse: "The elephant is an enormous animal.", synonyms: ["massive", "huge", "gigantic"], antonyms: ["tiny", "small"], partOfSpeech: "adj", topic: "General", level: "B1" },
    { word: "sculptor", meaning: "pemahat", contextUse: "The sculptor carved a magnificent statue out of marble.", synonyms: ["carver", "artist", "mason"], antonyms: [], partOfSpeech: "noun", topic: "Society", level: "B2" },
    { word: "abandon", meaning: "meninggalkan", contextUse: "They had to abandon the ship due to the storm.", synonyms: ["leave", "forsake", "desert"], antonyms: ["keep", "maintain"], partOfSpeech: "verb", topic: "General", level: "B2" },
    { word: "notorious", meaning: "terkenal (dalam arti negatif)", contextUse: "The area is notorious for pickpockets.", synonyms: ["infamous", "well-known"], antonyms: ["unknown", "reputable"], partOfSpeech: "adj", topic: "Society", level: "C1" },
    { word: "urged", meaning: "mendesak", contextUse: "He urged his friend to take the opportunity.", synonyms: ["pressed", "insisted", "encouraged"], antonyms: ["discouraged"], partOfSpeech: "verb", topic: "General", level: "B2" },
    { word: "scarcity", meaning: "langka", contextUse: "There is a scarcity of clean drinking water in the region.", synonyms: ["shortage", "lack", "dearth"], antonyms: ["abundance", "plenty"], partOfSpeech: "noun", topic: "Environment", level: "C1" },
    { word: "unconvinced", meaning: "tidak yakin", contextUse: "She remained unconvinced by his argument.", synonyms: ["doubtful", "skeptical", "unsure"], antonyms: ["convinced", "certain"], partOfSpeech: "adj", topic: "General", level: "B2" },
    { word: "gruesome", meaning: "menakutkan", contextUse: "The detective discovered a gruesome scene at the crime site.", synonyms: ["horrifying", "ghastly", "macabre"], antonyms: ["pleasant", "beautiful"], partOfSpeech: "adj", topic: "General", level: "C1" },
    { word: "prodigious memory", meaning: "memori yang luar biasa", contextUse: "His prodigious memory helped him excel in school.", synonyms: ["exceptional memory", "remarkable memory"], antonyms: ["poor memory"], partOfSpeech: "phrase", topic: "Education", level: "C2" },
    { word: "convenient", meaning: "nyaman", contextUse: "The location is very convenient for commuting.", synonyms: ["practical", "handy", "suitable"], antonyms: ["inconvenient"], partOfSpeech: "adj", topic: "General", level: "B1" },
    { word: "spill", meaning: "menumpahkan", contextUse: "She spilled coffee on her shirt.", synonyms: ["pour out", "drip", "slosh", "overflow"], antonyms: [], partOfSpeech: "verb", topic: "General", level: "A2" },
    { word: "alleviate", meaning: "meringankan", contextUse: "Measures were taken to alleviate the problem", synonyms: ["relieve", "lessen"], antonyms: ["aggravate", "worsen"], partOfSpeech: "verb", topic: "General", level: "C1" },
    { word: "prominent", meaning: "menonjol; terkemuka", contextUse: "She is a prominent figure in the tech industry", synonyms: ["eminent", "notable", "influential", "well-known"], antonyms: ["obscure", "unknown"], partOfSpeech: "adj", topic: "Society", level: "C1" },
    { word: "destruction", meaning: "kerusakan; kehancuran", contextUse: "The storm caused massive destruction across the region.", synonyms: ["devastation", "ruin", "demolition", "wreckage"], antonyms: ["construction", "creation"], partOfSpeech: "noun", topic: "Environment", level: "B2" },
];

async function importVocabulary() {
    if (USER_ID === "YOUR_USER_ID_HERE") {
        console.error("❌ ERROR: Please replace YOUR_USER_ID_HERE with your actual Firebase user ID!");
        console.log("\nTo find your user ID:");
        console.log("1. Log in to your VocabTracker app");
        console.log("2. Open browser console (F12)");
        console.log("3. Type: localStorage.getItem('firebase:authUser:...')");
        console.log("4. Look for the 'uid' field in the output");
        process.exit(1);
    }

    console.log(`Starting import of ${vocabularyData.length} vocabulary words...`);
    console.log(`User ID: ${USER_ID}\n`);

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
            console.error(`✗ Failed to add ${vocab.word}:`, error.message);
        }
    }

    console.log(`\n${"=".repeat(50)}`);
    console.log(`Import complete!`);
    console.log(`Success: ${successCount}`);
    console.log(`Errors: ${errorCount}`);
    console.log(`${"=".repeat(50)}`);
}

importVocabulary().then(() => {
    console.log("\nScript finished successfully!");
    process.exit(0);
}).catch((error) => {
    console.error("\n❌ Script failed:", error);
    process.exit(1);
});
