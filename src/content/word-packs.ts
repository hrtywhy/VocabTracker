// Topic word packs for common IELTS Writing Task 2 and Speaking Part 3 themes.
// Meanings are in Bahasa Indonesia, matching words added with AI.

export type PackWord = { word: string; pos: "noun" | "verb" | "adj" | "adv" | "phrase"; level: "B1" | "B2" | "C1"; meaning: string; example: string; collocations: string[] };
export type WordPack = { id: string; topic: string; title: string; title_id: string; words: PackWord[] };

const w = (word: string, pos: PackWord["pos"], level: PackWord["level"], meaning: string, example: string, collocations: string[]): PackWord => ({ word, pos, level, meaning, example, collocations });

export const WORD_PACKS: WordPack[] = [
  { id: "education", topic: "Education", title: "Education", title_id: "Pendidikan", words: [
    w("curriculum", "noun", "B2", "kurikulum; isi mata pelajaran", "The national curriculum now includes coding from primary school.", ["broaden the curriculum", "core curriculum"]),
    w("tuition", "noun", "B2", "biaya kuliah; pengajaran", "Rising tuition fees discourage many talented students.", ["tuition fees", "private tuition"]),
    w("literacy", "noun", "B2", "kemampuan membaca dan menulis", "Digital literacy is as important as reading and writing.", ["literacy rate", "digital literacy"]),
    w("vocational", "adj", "C1", "berkaitan dengan keterampilan kerja", "Vocational courses prepare students for specific trades.", ["vocational training", "vocational school"]),
    w("rote learning", "phrase", "C1", "belajar dengan menghafal", "Rote learning rarely develops critical thinking.", ["rely on rote learning"]),
    w("compulsory", "adj", "B2", "wajib", "Physical education should remain compulsory.", ["compulsory subject", "compulsory education"]),
    w("academic", "adj", "B1", "akademis", "Academic success is not the only goal of school.", ["academic performance", "academic year"]),
    w("discipline", "noun", "B2", "kedisiplinan; bidang ilmu", "Strict discipline can harm creativity.", ["maintain discipline", "self-discipline"]),
    w("enrol", "verb", "B2", "mendaftar (sekolah/kursus)", "More adults are enrolling in online courses.", ["enrol in a course", "enrol at university"]),
    w("qualification", "noun", "B2", "kualifikasi; ijazah", "Practical skills can matter more than formal qualifications.", ["gain a qualification", "professional qualification"]),
  ]},
  { id: "environment", topic: "Environment", title: "Environment", title_id: "Lingkungan", words: [
    w("emissions", "noun", "B2", "emisi; pembuangan gas", "Cars are a major source of carbon emissions.", ["cut emissions", "greenhouse gas emissions"]),
    w("renewable", "adj", "B2", "terbarukan", "Indonesia has huge potential for renewable energy.", ["renewable energy", "renewable resources"]),
    w("deforestation", "noun", "C1", "penggundulan hutan", "Deforestation threatens orangutan habitats.", ["tackle deforestation", "rapid deforestation"]),
    w("sustainable", "adj", "B2", "berkelanjutan", "Tourism must become more sustainable.", ["sustainable development", "environmentally sustainable"]),
    w("biodiversity", "noun", "C1", "keanekaragaman hayati", "Coral reefs support rich biodiversity.", ["loss of biodiversity", "protect biodiversity"]),
    w("pollutant", "noun", "C1", "zat pencemar", "Factories release pollutants into rivers.", ["air pollutants", "release pollutants"]),
    w("conserve", "verb", "B2", "melestarikan; menghemat", "We should conserve water during the dry season.", ["conserve energy", "conserve resources"]),
    w("disposable", "adj", "B2", "sekali pakai", "Disposable plastics end up in the ocean.", ["disposable products", "disposable cups"]),
    w("drought", "noun", "B2", "kemarau panjang; kekeringan", "Long droughts are hurting farmers.", ["severe drought", "prolonged drought"]),
    w("carbon footprint", "phrase", "B2", "jejak karbon", "Flying less reduces your carbon footprint.", ["reduce your carbon footprint"]),
  ]},
  { id: "technology", topic: "Technology", title: "Technology", title_id: "Teknologi", words: [
    w("automation", "noun", "C1", "otomatisasi", "Automation may replace many factory jobs.", ["increased automation", "job automation"]),
    w("innovation", "noun", "B2", "inovasi", "Government funding encourages innovation.", ["technological innovation", "drive innovation"]),
    w("obsolete", "adj", "C1", "usang; tidak dipakai lagi", "Some skills become obsolete within a decade.", ["become obsolete", "obsolete technology"]),
    w("privacy", "noun", "B2", "privasi", "Social media raises serious privacy concerns.", ["invade privacy", "data privacy"]),
    w("addictive", "adj", "B2", "membuat kecanduan", "Many apps are designed to be addictive.", ["highly addictive", "addictive games"]),
    w("surveillance", "noun", "C1", "pengawasan", "CCTV surveillance can reduce street crime.", ["mass surveillance", "under surveillance"]),
    w("connectivity", "noun", "C1", "konektivitas", "Rural connectivity is still limited.", ["internet connectivity", "improve connectivity"]),
    w("breakthrough", "noun", "B2", "terobosan", "The vaccine was a major scientific breakthrough.", ["make a breakthrough", "major breakthrough"]),
    w("reliance", "noun", "C1", "ketergantungan", "Our reliance on smartphones keeps growing.", ["heavy reliance on", "reduce reliance"]),
    w("cutting-edge", "adj", "C1", "paling mutakhir", "The lab uses cutting-edge equipment.", ["cutting-edge technology", "cutting-edge research"]),
  ]},
  { id: "health", topic: "Health", title: "Health", title_id: "Kesehatan", words: [
    w("sedentary", "adj", "C1", "kurang gerak", "A sedentary lifestyle increases health risks.", ["sedentary lifestyle", "sedentary job"]),
    w("obesity", "noun", "B2", "obesitas", "Childhood obesity is rising in cities.", ["childhood obesity", "obesity rate"]),
    w("preventive", "adj", "C1", "pencegahan", "Preventive care is cheaper than treatment.", ["preventive measures", "preventive medicine"]),
    w("well-being", "noun", "B2", "kesejahteraan", "Green spaces improve mental well-being.", ["mental well-being", "sense of well-being"]),
    w("nutrition", "noun", "B2", "gizi", "School meals should focus on nutrition.", ["poor nutrition", "balanced nutrition"]),
    w("life expectancy", "phrase", "B2", "angka harapan hidup", "Life expectancy has risen in most countries.", ["average life expectancy", "increase life expectancy"]),
    w("epidemic", "noun", "C1", "wabah", "Experts warn of an obesity epidemic.", ["outbreak of an epidemic", "global epidemic"]),
    w("subsidise", "verb", "C1", "memberi subsidi", "Should governments subsidise gym memberships?", ["heavily subsidised", "subsidise healthcare"]),
    w("chronic", "adj", "C1", "kronis; menahun", "Chronic stress affects sleep.", ["chronic disease", "chronic pain"]),
    w("access", "noun", "B1", "akses", "Rural areas lack access to doctors.", ["access to healthcare", "equal access"]),
  ]},
  { id: "work", topic: "Work", title: "Work and economy", title_id: "Pekerjaan dan ekonomi", words: [
    w("unemployment", "noun", "B2", "pengangguran", "Youth unemployment remains high.", ["youth unemployment", "unemployment rate"]),
    w("flexible", "adj", "B1", "fleksibel", "Flexible hours help working parents.", ["flexible working hours", "flexible arrangements"]),
    w("remote", "adj", "B2", "jarak jauh", "Remote work saves commuting time.", ["work remotely", "remote working"]),
    w("productivity", "noun", "C1", "produktivitas", "Short breaks can boost productivity.", ["boost productivity", "labour productivity"]),
    w("incentive", "noun", "C1", "insentif; dorongan", "Bonuses are a strong incentive.", ["financial incentive", "provide an incentive"]),
    w("entrepreneur", "noun", "B2", "wirausahawan", "Young entrepreneurs need easier loans.", ["aspiring entrepreneur", "successful entrepreneur"]),
    w("job security", "phrase", "B2", "jaminan kerja", "Contract work offers little job security.", ["lack of job security"]),
    w("workforce", "noun", "C1", "tenaga kerja", "Women make up half the workforce.", ["skilled workforce", "enter the workforce"]),
    w("burnout", "noun", "C1", "kelelahan kerja", "Long hours lead to burnout.", ["suffer from burnout", "prevent burnout"]),
    w("promotion", "noun", "B1", "kenaikan jabatan", "She earned a promotion after two years.", ["get a promotion", "promotion prospects"]),
  ]},
];
