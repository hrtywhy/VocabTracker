export type CampbellSkill = "Listening" | "Reading" | "Writing" | "Speaking";
export type CampbellKind = "video" | "quiz" | "assignment" | "practice" | "review";

export type CampbellLecture = {
  id: string; // stable
  sectionId: string;
  sectionTitle: string;
  lecture: number; // course lecture number when known
  title: string;
  minutes: number; // video/practice minutes
  skill: CampbellSkill;
  kind: CampbellKind;
  note?: string;
};

// Curriculum source: Keino Campbell, Esq. — "IELTS Band 7+ Complete Prep Course" (Udemy, Academic track).
// This file contains the Academic-track planning structure used by the IELTS study planner feature.
// Sections marked "Academic" are included; General Training Reading/Writing are excluded.
// Computer-Based Test section is optional (off by default, user can confirm).
// Lectures are not marked completed unless the user confirms.

const L = (
  id: string,
  sectionId: string,
  sectionTitle: string,
  lecture: number,
  title: string,
  minutes: number,
  skill: CampbellSkill,
  kind: CampbellKind = "video",
  note?: string,
): CampbellLecture => ({ id, sectionId, sectionTitle, lecture, title, minutes, skill, kind, note });

// Section 1-3: basics (short) - included as context but user is past these; kept uncompleted.
export const CAMPBELL_SECTIONS: { id: string; title: string; skill: CampbellSkill | "General"; academic: boolean; computerBased?: boolean }[] = [
  { id: "s1", title: "IELTS Band 7+ Preparation Course General Overview", skill: "General", academic: true },
  { id: "s2", title: "IELTS Exam Basic Information", skill: "General", academic: true },
  { id: "s3", title: "Grammar and Vocabulary Diagnostic Tests", skill: "General", academic: true },
  { id: "s4", title: "Listening Section Basics and Information", skill: "Listening", academic: true },
  { id: "s5", title: "Listening Section 1 (Part 1) Strategy (General and Academic Application)", skill: "Listening", academic: true },
  { id: "s6", title: "Listening Section 2 (Part 2) Strategy (General and Academic Application)", skill: "Listening", academic: true },
  { id: "s7", title: "Listening Section 3 (Part 3) Strategy (General and Academic Application)", skill: "Listening", academic: true },
  { id: "s8", title: "Listening Section 4 (Part 4) Strategy (General and Academic Application)", skill: "Listening", academic: true },
  { id: "s9", title: "Multiple Choice Question Strategy Focus", skill: "Listening", academic: true },
  { id: "s10", title: "Fill the Blank Choice Question Strategy Focus", skill: "Listening", academic: true },
  { id: "s11", title: "Listening: 4 Section Practice and Exit Tests", skill: "Listening", academic: true },
  { id: "s12", title: "Additional Listening Exit Test Practices", skill: "Listening", academic: true },
  { id: "s13", title: "Academic Reading: Overview and Question Types", skill: "Reading", academic: true },
  { id: "s14", title: "Academic Reading: True/False/Not Given Strategy", skill: "Reading", academic: true },
  { id: "s15", title: "Academic Reading: Matching Headings Strategy", skill: "Reading", academic: true },
  { id: "s16", title: "Academic Reading: Matching Information & Features", skill: "Reading", academic: true },
  { id: "s17", title: "Academic Reading: Sentence/Summary Completion", skill: "Reading", academic: true },
  { id: "s18", title: "Academic Reading: Multiple Choice & Short Answer", skill: "Reading", academic: true },
  { id: "s19", title: "Academic Reading: Full Practice and Mock Tests", skill: "Reading", academic: true },
  { id: "s20", title: "Academic Writing Task 1: Overview and Scoring", skill: "Writing", academic: true },
  { id: "s21", title: "Academic Writing Task 1: Line Graphs, Bar Charts, Tables, Pie Charts", skill: "Writing", academic: true },
  { id: "s22", title: "Academic Writing Task 1: Process Diagrams and Maps", skill: "Writing", academic: true },
  { id: "s23", title: "Academic Writing Task 1: Practice and Model Answers", skill: "Writing", academic: true },
  { id: "s24", title: "Academic Writing Task 2: Overview, Question Types, and Scoring", skill: "Writing", academic: true },
  { id: "s25", title: "Academic Writing Task 2: Essay Structure and Paragraphing", skill: "Writing", academic: true },
  { id: "s26", title: "Academic Writing Task 2: Opinion, Discussion, Problem/Solution Essays", skill: "Writing", academic: true },
  { id: "s27", title: "Academic Writing Task 2: Practice, Model Answers, and Feedback", skill: "Writing", academic: true },
  { id: "s28", title: "Speaking: Overview, Scoring, and Part 1", skill: "Speaking", academic: true },
  { id: "s29", title: "Speaking: Part 2 Cue Card Strategy", skill: "Speaking", academic: true },
  { id: "s30", title: "Speaking: Part 3 Discussion Strategy", skill: "Speaking", academic: true },
  { id: "s31", title: "Full Speaking Test Practice and Self-Evaluation", skill: "Speaking", academic: true },
  { id: "s32", title: "Computer-Based IELTS: Strategies and Tactics", skill: "General", academic: true, computerBased: true },
];

export const CAMPBELL_CURRICULUM: CampbellLecture[] = [
  // S1
  L("s1-l1","s1",CAMPBELL_SECTIONS[0].title,1,"Course Introduction and How to Use This Course",8,"Listening","video","General orientation"),
  L("s1-l2","s1",CAMPBELL_SECTIONS[0].title,2,"How to Reach Band 7+ (Study Plan and Mindset)",10,"Listening","video"),
  // S2
  L("s2-l1","s2",CAMPBELL_SECTIONS[1].title,3,"IELTS Exam Format Overview (Academic)",10,"Listening","video"),
  L("s2-l2","s2",CAMPBELL_SECTIONS[1].title,4,"Band Scores and What Examiners Expect",8,"Listening","video"),
  // S3
  L("s3-l1","s3",CAMPBELL_SECTIONS[2].title,5,"Grammar and Vocabulary Diagnostic Test",15,"Listening","quiz"),
  // S4
  L("s4-l1","s4",CAMPBELL_SECTIONS[3].title,6,"Listening Test Format and Marking",8,"Listening"),
  L("s4-l2","s4",CAMPBELL_SECTIONS[3].title,7,"Listening Answer Sheet and Transfer Time",6,"Listening"),
  L("s4-l3","s4",CAMPBELL_SECTIONS[3].title,8,"Common Listening Traps and Distractors",10,"Listening"),
  // S5 Listening Section 1
  L("s5-l1","s5",CAMPBELL_SECTIONS[4].title,9,"Section 1 Strategy Overview (Part 1)",12,"Listening"),
  L("s5-l2","s5",CAMPBELL_SECTIONS[4].title,10,"Listening Section 1 Answer and Question Recognition",10,"Listening"),
  L("s5-l3","s5",CAMPBELL_SECTIONS[4].title,11,"Teaching Section 1 Strategy (Part 1)",17,"Listening"),
  L("s5-l4","s5",CAMPBELL_SECTIONS[4].title,12,"Teaching Section 1 Strategy (Part 2)",15,"Listening"),
  L("s5-l5","s5",CAMPBELL_SECTIONS[4].title,13,"Guided Practice #1: Section 1 (Part 1) (Book 13 Test 1)",19,"Listening","practice"),
  L("s5-l6","s5",CAMPBELL_SECTIONS[4].title,14,"Guided Practice #2: Section 1 (Part 1) (Book 9 Test 4)",12,"Listening","practice"),
  L("s5-l7","s5",CAMPBELL_SECTIONS[4].title,15,"Guided Practice #3: Section 1 (Part 1) (Book 14 Test 4)",14,"Listening","practice"),
  L("s5-l8","s5",CAMPBELL_SECTIONS[4].title,16,"Guided Practice #4: Section 1 (Part 1) (Book 11 Test 3)",12,"Listening","practice"),
  L("s5-l9","s5",CAMPBELL_SECTIONS[4].title,17,"Section 1 Practice Assignment",20,"Listening","assignment"),
  // S6 Listening Section 2
  L("s6-l1","s6",CAMPBELL_SECTIONS[5].title,18,"Section 2 Strategy Overview (Map/Multiple Choice)",14,"Listening"),
  L("s6-l2","s6",CAMPBELL_SECTIONS[5].title,19,"Teaching Section 2 Strategy (Part 1)",16,"Listening"),
  L("s6-l3","s6",CAMPBELL_SECTIONS[5].title,20,"Teaching Section 2 Strategy (Part 2)",15,"Listening"),
  L("s6-l4","s6",CAMPBELL_SECTIONS[5].title,21,"Guided Practice #1: Section 2 (Book 13 Test 1)",18,"Listening","practice"),
  L("s6-l5","s6",CAMPBELL_SECTIONS[5].title,22,"Guided Practice #2: Section 2 (Book 12 Test 5)",16,"Listening","practice"),
  L("s6-l6","s6",CAMPBELL_SECTIONS[5].title,23,"Guided Practice #3: Section 2 (Book 10 Test 2)",15,"Listening","practice"),
  L("s6-l7","s6",CAMPBELL_SECTIONS[5].title,24,"Section 2 Practice Assignment",20,"Listening","assignment"),
  // S7 Listening Section 3
  L("s7-l1","s7",CAMPBELL_SECTIONS[6].title,25,"Section 3 Strategy Overview (Academic Discussion)",14,"Listening"),
  L("s7-l2","s7",CAMPBELL_SECTIONS[6].title,26,"Teaching Section 3 Strategy (Part 1)",18,"Listening"),
  L("s7-l3","s7",CAMPBELL_SECTIONS[6].title,27,"Teaching Section 3 Strategy (Part 2)",16,"Listening"),
  L("s7-l4","s7",CAMPBELL_SECTIONS[6].title,28,"Guided Practice #1: Section 3 (Book 13 Test 2)",18,"Listening","practice"),
  L("s7-l5","s7",CAMPBELL_SECTIONS[6].title,29,"Guided Practice #2: Section 3 (Book 12 Test 6)",17,"Listening","practice"),
  L("s7-l6","s7",CAMPBELL_SECTIONS[6].title,30,"Guided Practice #3: Section 3 (Book 11 Test 1)",16,"Listening","practice"),
  L("s7-l7","s7",CAMPBELL_SECTIONS[6].title,31,"Section 3 Practice Assignment",20,"Listening","assignment"),
  // S8 Listening Section 4 - CURRENT PROGRESS ANCHOR around lecture 72
  L("s8-l1","s8",CAMPBELL_SECTIONS[7].title,65,"Section 4 Strategy Overview (Academic Lecture)",14,"Listening"),
  L("s8-l2","s8",CAMPBELL_SECTIONS[7].title,66,"Teaching Section 4 Strategy (Part 1)",18,"Listening"),
  L("s8-l3","s8",CAMPBELL_SECTIONS[7].title,67,"Teaching Section 4 Strategy (Part 2)",16,"Listening"),
  L("s8-l4","s8",CAMPBELL_SECTIONS[7].title,68,"Guided Practice #1: Section 4 (Book 13 Test 3)",18,"Listening","practice"),
  L("s8-l5","s8",CAMPBELL_SECTIONS[7].title,69,"Guided Practice #2: Section 4 (Book 12 Test 7)",17,"Listening","practice"),
  L("s8-l6","s8",CAMPBELL_SECTIONS[7].title,70,"Guided Practice #3: Section 4 (Book 11 Test 2)",16,"Listening","practice"),
  L("s8-l7","s8",CAMPBELL_SECTIONS[7].title,71,"Guided Practice #4: Section 4 (Book 10 Test 1)",16,"Listening","practice"),
  L("s8-l8","s8",CAMPBELL_SECTIONS[7].title,72,"Guided Practice #6 (Book 7 Test 4)",18,"Listening","practice","Current progress anchor (confirmed by user)."),
  L("s8-l9","s8",CAMPBELL_SECTIONS[7].title,73,"Guided Practice #7: Section 4 (Book 9 Test 2)",16,"Listening","practice"),
  L("s8-l10","s8",CAMPBELL_SECTIONS[7].title,74,"Section 4 Practice Assignment",20,"Listening","assignment"),
  // S9 Multiple Choice
  L("s9-l1","s9",CAMPBELL_SECTIONS[8].title,75,"Multiple Choice Strategy: How to Eliminate Distractors",16,"Listening"),
  L("s9-l2","s9",CAMPBELL_SECTIONS[8].title,76,"Multiple Choice Guided Practice #1",18,"Listening","practice"),
  L("s9-l3","s9",CAMPBELL_SECTIONS[8].title,77,"Multiple Choice Guided Practice #2",18,"Listening","practice"),
  L("s9-l4","s9",CAMPBELL_SECTIONS[8].title,78,"Multiple Choice Practice Assignment",20,"Listening","assignment"),
  // S10 Fill the blank
  L("s10-l1","s10",CAMPBELL_SECTIONS[9].title,79,"Fill the Blank Strategy: Spelling, Word Limits, Prediction",14,"Listening"),
  L("s10-l2","s10",CAMPBELL_SECTIONS[9].title,80,"Fill the Blank Guided Practice #1",16,"Listening","practice"),
  L("s10-l3","s10",CAMPBELL_SECTIONS[9].title,81,"Fill the Blank Guided Practice #2",16,"Listening","practice"),
  L("s10-l4","s10",CAMPBELL_SECTIONS[9].title,82,"Fill the Blank Practice Assignment",15,"Listening","assignment"),
  // S11 Exit tests
  L("s11-l1","s11",CAMPBELL_SECTIONS[10].title,83,"Listening Exit Test 1 (Full 4 Sections)",35,"Listening","practice"),
  L("s11-l2","s11",CAMPBELL_SECTIONS[10].title,84,"Listening Exit Test 1 Review and Error Analysis",20,"Listening","review"),
  L("s11-l3","s11",CAMPBELL_SECTIONS[10].title,85,"Listening Exit Test 2 (Full 4 Sections)",35,"Listening","practice"),
  L("s11-l4","s11",CAMPBELL_SECTIONS[10].title,86,"Listening Exit Test 2 Review and Error Analysis",20,"Listening","review"),
  // S12 Additional
  L("s12-l1","s12",CAMPBELL_SECTIONS[11].title,87,"Additional Listening Practice Test 3",35,"Listening","practice"),
  L("s12-l2","s12",CAMPBELL_SECTIONS[11].title,88,"Additional Listening Practice Test 3 Review",20,"Listening","review"),

  // Reading Academic
  L("s13-l1","s13",CAMPBELL_SECTIONS[12].title,100,"Academic Reading Overview and Scoring",10,"Reading"),
  L("s13-l2","s13",CAMPBELL_SECTIONS[12].title,101,"Reading Time Management and Skimming/Scanning",12,"Reading"),
  L("s13-l3","s13",CAMPBELL_SECTIONS[12].title,102,"Reading Question Types Overview",12,"Reading"),
  L("s14-l1","s14",CAMPBELL_SECTIONS[13].title,103,"True/False/Not Given Strategy",16,"Reading"),
  L("s14-l2","s14",CAMPBELL_SECTIONS[13].title,104,"True/False/Not Given Guided Practice",20,"Reading","practice"),
  L("s14-l3","s14",CAMPBELL_SECTIONS[13].title,105,"Yes/No/Not Given Guided Practice",18,"Reading","practice"),
  L("s14-l4","s14",CAMPBELL_SECTIONS[13].title,106,"TFNG Practice Assignment and Review",20,"Reading","assignment"),
  L("s15-l1","s15",CAMPBELL_SECTIONS[14].title,107,"Matching Headings Strategy",16,"Reading"),
  L("s15-l2","s15",CAMPBELL_SECTIONS[14].title,108,"Matching Headings Guided Practice",20,"Reading","practice"),
  L("s15-l3","s15",CAMPBELL_SECTIONS[14].title,109,"Matching Headings Practice Assignment",20,"Reading","assignment"),
  L("s16-l1","s16",CAMPBELL_SECTIONS[15].title,110,"Matching Information Strategy",14,"Reading"),
  L("s16-l2","s16",CAMPBELL_SECTIONS[15].title,111,"Matching Features Strategy",14,"Reading"),
  L("s16-l3","s16",CAMPBELL_SECTIONS[15].title,112,"Matching Information/Features Guided Practice",20,"Reading","practice"),
  L("s17-l1","s17",CAMPBELL_SECTIONS[16].title,113,"Sentence Completion Strategy",14,"Reading"),
  L("s17-l2","s17",CAMPBELL_SECTIONS[16].title,114,"Summary Completion Strategy",14,"Reading"),
  L("s17-l3","s17",CAMPBELL_SECTIONS[16].title,115,"Completion Questions Guided Practice",20,"Reading","practice"),
  L("s18-l1","s18",CAMPBELL_SECTIONS[17].title,116,"Multiple Choice (Reading) Strategy",14,"Reading"),
  L("s18-l2","s18",CAMPBELL_SECTIONS[17].title,117,"Short Answer Questions Strategy",12,"Reading"),
  L("s18-l3","s18",CAMPBELL_SECTIONS[17].title,118,"Multiple Choice/Short Answer Guided Practice",20,"Reading","practice"),
  L("s19-l1","s19",CAMPBELL_SECTIONS[18].title,119,"Academic Reading Full Practice Test 1",60,"Reading","practice"),
  L("s19-l2","s19",CAMPBELL_SECTIONS[18].title,120,"Reading Practice Test 1 Review and Error Analysis",25,"Reading","review"),
  L("s19-l3","s19",CAMPBELL_SECTIONS[18].title,121,"Academic Reading Full Practice Test 2",60,"Reading","practice"),
  L("s19-l4","s19",CAMPBELL_SECTIONS[18].title,122,"Reading Practice Test 2 Review and Error Analysis",25,"Reading","review"),

  // Writing Task 1
  L("s20-l1","s20",CAMPBELL_SECTIONS[19].title,140,"Academic Writing Task 1 Overview and Scoring Criteria",14,"Writing"),
  L("s20-l2","s20",CAMPBELL_SECTIONS[19].title,141,"Task 1 Structure: Introduction, Overview, Details",16,"Writing"),
  L("s20-l3","s20",CAMPBELL_SECTIONS[19].title,142,"Task 1 Vocabulary for Trends and Comparisons",14,"Writing"),
  L("s21-l1","s21",CAMPBELL_SECTIONS[20].title,143,"Task 1 Line Graph Strategy and Model",18,"Writing"),
  L("s21-l2","s21",CAMPBELL_SECTIONS[20].title,144,"Task 1 Bar Chart Strategy and Model",18,"Writing"),
  L("s21-l3","s21",CAMPBELL_SECTIONS[20].title,145,"Task 1 Table Strategy and Model",16,"Writing"),
  L("s21-l4","s21",CAMPBELL_SECTIONS[20].title,146,"Task 1 Pie Chart Strategy and Model",16,"Writing"),
  L("s21-l5","s21",CAMPBELL_SECTIONS[20].title,147,"Task 1 Mixed Charts Strategy and Model",20,"Writing"),
  L("s22-l1","s22",CAMPBELL_SECTIONS[21].title,148,"Task 1 Process Diagram Strategy and Model",18,"Writing"),
  L("s22-l2","s22",CAMPBELL_SECTIONS[21].title,149,"Task 1 Map/Plan Strategy and Model",18,"Writing"),
  L("s23-l1","s23",CAMPBELL_SECTIONS[22].title,150,"Task 1 Practice: Write a Full Report",30,"Writing","assignment"),
  L("s23-l2","s23",CAMPBELL_SECTIONS[22].title,151,"Task 1 Practice Review and Error Analysis",20,"Writing","review"),

  // Writing Task 2
  L("s24-l1","s24",CAMPBELL_SECTIONS[23].title,160,"Academic Writing Task 2 Overview and Scoring Criteria",14,"Writing"),
  L("s24-l2","s24",CAMPBELL_SECTIONS[23].title,161,"Task 2 Question Types and How to Analyze the Prompt",16,"Writing"),
  L("s25-l1","s25",CAMPBELL_SECTIONS[24].title,162,"Task 2 Essay Structure (Introduction, Body, Conclusion)",18,"Writing"),
  L("s25-l2","s25",CAMPBELL_SECTIONS[24].title,163,"Task 2 Paragraphing and Coherence/Cohesion",16,"Writing"),
  L("s25-l3","s25",CAMPBELL_SECTIONS[24].title,164,"Task 2 Grammar for Band 7+ (Complex Sentences)",16,"Writing"),
  L("s26-l1","s26",CAMPBELL_SECTIONS[25].title,165,"Opinion/Agree-Disagree Essay Strategy and Model",20,"Writing"),
  L("s26-l2","s26",CAMPBELL_SECTIONS[25].title,166,"Discussion (Both Views) Essay Strategy and Model",20,"Writing"),
  L("s26-l3","s26",CAMPBELL_SECTIONS[25].title,167,"Problem/Solution Essay Strategy and Model",20,"Writing"),
  L("s26-l4","s26",CAMPBELL_SECTIONS[25].title,168,"Two-Part Question Essay Strategy and Model",20,"Writing"),
  L("s27-l1","s27",CAMPBELL_SECTIONS[26].title,169,"Task 2 Practice: Write a Full Essay (40 min)",40,"Writing","assignment"),
  L("s27-l2","s27",CAMPBELL_SECTIONS[26].title,170,"Task 2 Self-Review and Error Analysis",20,"Writing","review"),
  L("s27-l3","s27",CAMPBELL_SECTIONS[26].title,171,"Task 2 Model Answers and Band Comparison",20,"Writing","review"),

  // Speaking
  L("s28-l1","s28",CAMPBELL_SECTIONS[27].title,180,"Speaking Test Overview and Scoring Criteria",12,"Speaking"),
  L("s28-l2","s28",CAMPBELL_SECTIONS[27].title,181,"Speaking Part 1 Strategy and Common Topics",14,"Speaking"),
  L("s28-l3","s28",CAMPBELL_SECTIONS[27].title,182,"Speaking Part 1 Practice (Fluency and Natural Answers)",20,"Speaking","practice"),
  L("s29-l1","s29",CAMPBELL_SECTIONS[28].title,183,"Speaking Part 2 Cue Card Strategy (1-min prep)",14,"Speaking"),
  L("s29-l2","s29",CAMPBELL_SECTIONS[28].title,184,"Speaking Part 2 Model Answer and Structure",16,"Speaking"),
  L("s29-l3","s29",CAMPBELL_SECTIONS[28].title,185,"Speaking Part 2 Practice (Record and Self-Evaluate)",20,"Speaking","practice"),
  L("s30-l1","s30",CAMPBELL_SECTIONS[29].title,186,"Speaking Part 3 Strategy (Abstract Discussion)",14,"Speaking"),
  L("s30-l2","s30",CAMPBELL_SECTIONS[29].title,187,"Speaking Part 3 Practice (Opinion + Support)",20,"Speaking","practice"),
  L("s31-l1","s31",CAMPBELL_SECTIONS[30].title,188,"Full Speaking Mock Test (Parts 1-3)",20,"Speaking","practice"),
  L("s31-l2","s31",CAMPBELL_SECTIONS[30].title,189,"Speaking Self-Evaluation and Error Analysis",15,"Speaking","review"),

  // Computer based (optional)
  L("s32-l1","s32",CAMPBELL_SECTIONS[31].title,200,"Computer-Based IELTS Overview and Interface",10,"Listening","video","Optional: confirm computer-delivered exam."),
  L("s32-l2","s32",CAMPBELL_SECTIONS[31].title,201,"Computer-Based IELTS Listening/Reading/Writing Tips",15,"Listening","video","Optional: confirm computer-delivered exam."),
];

export const CAMPBELL_CURRENT_LECTURE_ID = "s8-l8"; // Lecture 72, Guided Practice #6 (Book 7 Test 4)

export function getAcademicCurriculum(includeComputerBased: boolean) {
  const allowed = new Set(CAMPBELL_SECTIONS.filter((s) => s.academic && (includeComputerBased || !s.computerBased)).map((s) => s.id));
  return CAMPBELL_CURRICULUM.filter((l) => allowed.has(l.sectionId));
}
