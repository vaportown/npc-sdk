// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Deterministic avatar identity, personality, calling, interests, and voice engine.

import type { Location } from "./regions";

export interface PersonalityTraits {
  /** Social friendliness and empathy, 0..1. */
  readonly warmth: number;
  /** Physical vigor, pace, and expressiveness, 0..1. */
  readonly energy: number;
  /** Attention to surroundings, architecture, nature, and people, 0..1. */
  readonly curiosity: number;
  /** Playfulness, dry humor, and conversational spark, 0..1. */
  readonly wit: number;
  /** Composure, patience, and measured carriage, 0..1. */
  readonly poise: number;
  /** Appetite for outdoors, sports, weather, and detours, 0..1. */
  readonly adventurousness: number;
}

export type Archetype =
  | "warm local"
  | "playful storyteller"
  | "focused athlete"
  | "dry observer"
  | "curious explorer"
  | "calm minimalist"
  | "bold trendsetter"
  | "free-spirited wanderer"
  | "practical neighbor"
  | "lively host";

export type FashionStyle =
  | "classic"
  | "athletic"
  | "minimalist"
  | "streetwear"
  | "coastal"
  | "alpine"
  | "expressive"
  | "smart-casual";

export interface VoiceProfile {
  /** Fundamental pitch in Hz for speech synthesis. */
  readonly pitchHz: number;
  /** Relative speaking cadence multiplier, 0.86..1.24. */
  readonly tempo: number;
  /** Conversational frequency multiplier, 0.35..1.35. */
  readonly chattiness: number;
  /** Subtle stylistic register guiding phrasing. */
  readonly register: "warm" | "dry" | "brisk" | "curious" | "playful" | "calm";
}

export interface BehaviorProfile {
  /** Multiplier on walking/jogging speed derived from energy and poise. */
  readonly paceFactor: number;
  /** Tendency to engage in conversation or call out to surroundings, 0..1. */
  readonly sociability: number;
  /** Tendency to use an umbrella vs raincoat/braving drizzle, 0..1. */
  readonly umbrellaPreference: number;
  /** Preference for active sports, trails, and open-air outings, 0..1. */
  readonly outdoorsiness: number;
  /** Likelihood of pausing to admire scenery, art, or street life, 0..1. */
  readonly lingerTendency: number;
  /** Aesthetic leaning used by the wardrobe composer. */
  readonly fashion: FashionStyle;
}

export interface Persona {
  readonly seed: number;
  readonly name: string;
  readonly petName: string;
  readonly language: string;
  readonly regionKey: string;
  readonly age: number;
  readonly presentation: "feminine" | "masculine";
  readonly calling: string;
  readonly interests: readonly [string, string, string];
  readonly traits: PersonalityTraits;
  readonly archetype: Archetype;
  readonly voice: VoiceProfile;
  readonly behavior: BehaviorProfile;
}

function mix(seed: number): number {
  seed = Math.imul(seed ^ (seed >>> 16), 0x7feb352d);
  seed = Math.imul(seed ^ (seed >>> 15), 0x846ca68b);
  return (seed ^ (seed >>> 16)) >>> 0;
}

const draw = (seed: number, channel: number) =>
  mix(seed + Math.imul(channel, 0x9e3779b9)) / 4294967296;

const pick = <T>(list: readonly T[], seed: number, channel: number): T =>
  list[Math.floor(draw(seed, channel) * list.length)]!;

const clamp = (lo: number, x: number, hi: number) =>
  Math.min(hi, Math.max(lo, x));

interface NameBank {
  readonly lang: string;
  readonly fem: readonly string[];
  readonly masc: readonly string[];
  readonly neutral: readonly string[];
  readonly pets: readonly string[];
}

// Culturally varied, realistic contemporary first names across 22 linguistic zones.
const nameBanks: Readonly<Record<string, NameBank>> = {
  en_us: {
    lang: "en",
    fem: [
      "Maya", "Hana", "Iris", "Sofia", "Olivia", "Grace", "Claire", "Elena", "Nora", "Chloe",
      "Tessa", "Zoe", "Naomi", "Maren", "Sienna", "Lydia", "Audrey", "Camila", "Hazel", "Ruby",
      "Simone", "Phoebe", "Cora", "Freya", "Gemma", "Sadie", "Vera", "Paige", "Hannah", "Autumn",
    ],
    masc: [
      "Leo", "Gabe", "Ben", "Nico", "Julian", "Owen", "Miles", "Caleb", "Theo", "Lucas",
      "Nathan", "Ethan", "Marcus", "Devon", "Cole", "Isaac", "Malik", "Grant", "Nolan", "Adrian",
      "Roman", "Mateo", "Jonah", "Eli", "Xavier", "Wyatt", "Victor", "Dante", "Finn", "Simon",
    ],
    neutral: [
      "Kai", "Alex", "Riley", "Avery", "Quinn", "Jordan", "Rowan", "Sam", "Morgan", "Sage",
      "Casey", "Skylar", "Ellis", "Reese", "Parker", "River",
    ],
    pets: [
      "Mochi", "Luna", "Scout", "Bear", "Pebble", "Tofu", "Clover", "Coco", "Gus", "Bean",
      "Maple", "Louie", "Bagel", "Buster", "Pepper", "Olive", "Socks", "Biscuit", "Waffles", "Juniper",
    ],
  },
  en_gb: {
    lang: "en",
    fem: [
      "Isla", "Ruby", "Elsie", "Niamh", "Imogen", "Poppy", "Freya", "Clara", "Maeve", "Aisling",
      "Sienna", "Matilda", "Florence", "Rosie", "Harriet", "Beatrice", "Aoife", "Georgia", "Eleanor", "Zara",
    ],
    masc: [
      "Finn", "Jack", "Theo", "Oliver", "Archie", "Callum", "Liam", "Alfie", "Harry", "Hugo",
      "Rory", "Seb", "Arthur", "George", "Jude", "Toby", "Oscar", "Declan", "Henry", "Fraser",
    ],
    neutral: ["Charlie", "Sam", "Rowan", "Jamie", "Morgan", "Robin", "Frankie", "Alex"],
    pets: ["Biscuit", "Alfie", "Pip", "Poppy", "Blue", "Rusty", "Milo", "Barney", "Tilly", "Monty"],
  },
  es: {
    lang: "es",
    fem: [
      "Sofía", "Lucía", "Valentina", "Camila", "Mariana", "Elena", "Clara", "Paloma", "Alma", "Carmen",
      "Inés", "Paula", "Alba", "Daniela", "Gabriela", "Natalia", "Isabela", "Rocío", "Renata", "Jimena",
      "Luz", "Mar", "Ana", "Sol", "Paz", "Lola",
    ],
    masc: [
      "Mateo", "Diego", "Lucas", "Martín", "Raúl", "Tomás", "Luis", "Andrés", "Carlos", "Javier",
      "Nicolás", "Gabriel", "Emilio", "Hugo", "Adrián", "Pablo", "Sergio", "Rafael", "Sebastián", "Marcos",
      "Bruno", "Gael", "Iker", "Leo",
    ],
    neutral: ["Vale", "Dani", "Noa", "Alex", "Cruz", "Ariel"],
    pets: ["Pelusa", "Canela", "Coco", "Kiko", "Nube", "Chispa", "Pipo", "Lola", "Mancha", "Toby", "Luna", "Churro"],
  },
  pt: {
    lang: "pt",
    fem: [
      "Iara", "Clara", "Ana", "Rita", "Beatriz", "Alice", "Eva", "Helena", "Sofia", "Mariana",
      "Inês", "Carolina", "Lara", "Bianca", "Luísa", "Júlia", "Camila", "Fernanda", "Mafalda", "Lívia",
    ],
    masc: [
      "João", "Pedro", "Rui", "Davi", "Lucas", "Rafael", "Tiago", "Gabriel", "Matheus", "Diogo",
      "Bernardo", "Henrique", "Caio", "Bruno", "Felipe", "André", "Tomás", "Duarte", "Vitor", "Miguel",
    ],
    neutral: ["Cauã", "Duda", "Gabi", "Rafa", "Alex"],
    pets: ["Bidu", "Mel", "Pipoca", "Bolinha", "Sol", "Bob", "Amora", "Paçoca", "Thor", "Nina"],
  },
  fr: {
    lang: "fr",
    fem: [
      "Léa", "Rose", "Inès", "Camille", "Alice", "Zoé", "Chloé", "Manon", "Juliette", "Clara",
      "Louise", "Jade", "Margaux", "Élise", "Lucie", "Océane", "Amélie", "Céleste", "Romane", "Agathe",
    ],
    masc: [
      "Léo", "Jules", "Luc", "Hugo", "Gabriel", "Raphaël", "Arthur", "Louis", "Adam", "Théo",
      "Antoine", "Bastien", "Clément", "Maxime", "Romain", "Mathis", "Nolan", "Sacha", "Victor", "Paul",
    ],
    neutral: ["Camille", "Lou", "Sacha", "Eden", "Noa", "Charlie", "Max"],
    pets: ["Plume", "Canaille", "Biscotte", "Réglisse", "Milou", "Nougat", "Filou", "Gribouille", "Praline", "Pixel"],
  },
  de: {
    lang: "de",
    fem: [
      "Mia", "Lena", "Lina", "Ida", "Hannah", "Clara", "Emilia", "Sofia", "Maja", "Frieda",
      "Anna", "Lotta", "Greta", "Nora", "Paula", "Jule", "Klara", "Helena", "Johanna", "Amelie",
    ],
    masc: [
      "Emil", "Max", "Finn", "Paul", "Jan", "Leon", "Jonas", "Felix", "Lukas", "Noah",
      "Ben", "Moritz", "Jakob", "Oskar", "Anton", "Niklas", "Theo", "Julian", "Fabian", "Florian",
    ],
    neutral: ["Robin", "Luca", "Kim", "Mika", "Toni", "Alex"],
    pets: ["Lotte", "Bruno", "Flocke", "Keks", "Balu", "Rudi", "Bella", "Milo", "Oskar", "Nala"],
  },
  nl: {
    lang: "nl",
    fem: [
      "Emma", "Julia", "Mila", "Sophie", "Tess", "Zoë", "Noor", "Lotte", "Eva", "Saar",
      "Fleur", "Roos", "Anouk", "Sanne", "Evi", "Yara", "Liv", "Iris",
    ],
    masc: [
      "Noah", "Sem", "Lucas", "Levi", "Luuk", "Daan", "Bram", "Milan", "Finn", "Meijs",
      "Thijs", "Stijn", "Jesse", "Sven", "Ties", "Joep", "Mats", "Lars",
    ],
    neutral: ["Robin", "Bo", "Jip", "Sam", "Puck", "Lou"],
    pets: ["Max", "Bo", "Guus", "Saar", "Lola", "Bram", "Pip", "Milo", "Nala", "Kees"],
  },
  it: {
    lang: "it",
    fem: [
      "Sofia", "Giulia", "Sara", "Ada", "Aurora", "Alice", "Ginevra", "Emma", "Giorgia", "Greta",
      "Chiara", "Martina", "Elena", "Beatrice", "Viola", "Vittoria", "Camilla", "Bianca", "Noemi", "Federica",
    ],
    masc: [
      "Luca", "Marco", "Paolo", "Matteo", "Leonardo", "Francesco", "Alessandro", "Lorenzo", "Andrea", "Gabriele",
      "Riccardo", "Edoardo", "Tommaso", "Davide", "Filippo", "Federico", "Simone", "Pietro", "Giacomo", "Niccolò",
    ],
    neutral: ["Gio", "Elia", "Andrea", "Sasha", "Ale"],
    pets: ["Pippo", "Lillo", "Luna", "Neve", "Pepe", "Leo", "Kira", "Milo", "Briciola", "Birba"],
  },
  is: {
    lang: "is",
    fem: ["Arna", "Embla", "Bára", "Una", "Elín", "Katrín", "Sigrún", "Hekla", "Freyja", "Sólveig", "Helga", "Íris"],
    masc: ["Jón", "Ólafur", "Einar", "Gunnar", "Aron", "Viktor", "Björn", "Sigurður", "Dagur", "Hrafn", "Magnús", "Kári"],
    neutral: ["Blær", "Ísar", "Sól", "Rún"],
    pets: ["Snati", "Loki", "Perla", "Kátur", "Týra", "Depill", "Móri"],
  },
  nordic: {
    lang: "en",
    fem: ["Astrid", "Freja", "Maja", "Ingrid", "Linnea", "Nora", "Saga", "Sigrid", "Alva", "Ebba", "Klara", "Signe"],
    masc: ["Erik", "Oskar", "Lukas", "Henrik", "Soren", "Mikkel", "Kasper", "Aksel", "Nils", "Viktor", "Anders", "Filip"],
    neutral: ["Kim", "Robin", "Sasha", "Mika"],
    pets: ["Bamse", "Bella", "Loki", "Molly", "Sigge", "Freja", "Milo", "Ruff"],
  },
  zh: {
    lang: "zh",
    fem: ["小雨", "安安", "佳佳", "小敏", "小悠", "小宁", "欣怡", "诗涵", "思琪", "若溪", "语桐", "清欢", "知夏", "林溪"],
    masc: ["阿杰", "乐乐", "小林", "晓东", "阿明", "一凡", "子轩", "宇航", "浩然", "明远", "景行", "嘉禾", "晨阳", "思远"],
    neutral: ["安然", "云帆", "星河", "知秋", "乐安"],
    pets: ["豆豆", "毛毛", "汤圆", "旺财", "奶茶", "花花", "贝贝", "布丁", "团子", "可乐"],
  },
  tw: {
    lang: "tw",
    fem: ["小雨", "安安", "佳佳", "小敏", "小悠", "小寧", "品妍", "語彤", "芷晴", "怡安", "晴雯", "思穎"],
    masc: ["阿傑", "樂樂", "小林", "曉東", "阿明", "一凡", "宇軒", "承翰", "柏睿", "宥廷", "品睿", "冠宇"],
    neutral: ["子晴", "安然", "晨曦", "嘉安"],
    pets: ["豆豆", "毛毛", "湯圓", "旺財", "奶茶", "花花", "貝貝", "麻糬", "布丁"],
  },
  hk: {
    lang: "hk",
    fem: ["小雨", "安安", "佳佳", "凱晴", "樂瑤", "心悠", "芷晴", "嘉欣", "詩雅", "穎琳", "思穎", "卓盈"],
    masc: ["阿傑", "樂樂", "小林", "曉東", "阿明", "梓軒", "朗軒", "俊熙", "柏翹", "浩然", "子朗", "家豪"],
    neutral: ["子晴", "嘉樂", "安然", "星朗"],
    pets: ["豆豆", "毛毛", "湯圓", "奶茶", "花花", "貝貝", "菠蘿", "蛋撻"],
  },
  ja: {
    lang: "ja",
    fem: ["ユイ", "サキ", "アキ", "メイ", "ミオ", "ハナ", "リン", "ヒナ", "ユナ", "コハル", "アカネ", "ナナ", "モモカ", "スズ"],
    masc: ["レン", "ソラ", "ハル", "カイ", "ユウ", "リク", "ハルト", "ミナト", "ソウタ", "ケンタ", "タイヨウ", "ショウ", "イツキ", "アオイ"],
    neutral: ["アオ", "ナオ", "ヒナタ", "ハルキ", "カエデ", "ツバサ"],
    pets: ["モモ", "ポチ", "マル", "ムギ", "ココ", "ソラ", "ハチ", "キナコ", "コタロウ", "チャチャ"],
  },
  ko: {
    lang: "ko",
    fem: ["지우", "하윤", "서연", "수아", "민지", "서윤", "지아", "하린", "다은", "유진", "예린", "채원", "소율", "나연"],
    masc: ["서준", "민준", "하준", "시우", "도윤", "예준", "주원", "지호", "준우", "건우", "현우", "우진", "지훈", "유준"],
    neutral: ["지민", "시윤", "하늘", "연우", "로아"],
    pets: ["두부", "보리", "구름", "콩이", "밤이", "초코", "코코", "몽이", "별이", "호두"],
  },
  hi: {
    lang: "hi",
    fem: ["प्रिया", "ज़ोया", "मीरा", "आशा", "अनिका", "तारा", "काव्या", "दीया", "अनाया", "ईशा", "नंदिनी", "साना"],
    masc: ["देव", "अर्जुन", "रोहन", "समीर", "रवि", "आरव", "विहान", "कबीर", "आदित्य", "सिद्धार्थ", "ईशान", "नील"],
    neutral: ["किरण", "आर्य", "सोनू", "ज्योत"],
    pets: ["लड्डू", "मोती", "चीकू", "राजा", "चम्पी", "मिश्री", "शेरू", "बर्फी", "सिंबा"],
  },
  en_in: {
    lang: "en",
    fem: ["Priya", "Zoya", "Mira", "Asha", "Anika", "Tara", "Kavya", "Diya", "Meera", "Riya", "Nandini", "Sana"],
    masc: ["Dev", "Arjun", "Rohan", "Samir", "Ravi", "Aarav", "Kabir", "Vikram", "Aditya", "Nikhil", "Ishaan", "Siddharth"],
    neutral: ["Kiran", "Arya", "Rumi", "Sai"],
    pets: ["Ladoo", "Moti", "Chiku", "Raja", "Champi", "Mishti", "Sheru", "Bruno", "Coco"],
  },
  sea: {
    lang: "en",
    fem: ["Mai", "Linh", "Hana", "Nur", "Mei", "Nia", "Siti", "Putri", "Chloe", "Aisyah", "Tala", "An"],
    masc: ["Kai", "Minh", "Rizal", "Arif", "Jaya", "Juan", "Hadi", "Kenji", "Mateo", "Daniel", "Budi", "Thanh"],
    neutral: ["An", "Linh", "Kai", "Rizky", "Sora"],
    pets: ["Boba", "Milo", "Taro", "Kiki", "Nasi", "Lucky", "Chai", "Mochi", "Kopi"],
  },
  ar: {
    lang: "ar",
    fem: ["نور", "ليلى", "يارا", "سارة", "ياسمين", "مريم", "سلمى", "دانا", "رنا", "لينا", "فرح", "هدى"],
    masc: ["عمر", "زين", "علي", "آدم", "كريم", "طارق", "يوسف", "سامي", "راشد", "خالد", "ناصر", "ماجد"],
    neutral: ["نور", "ريان", "جود", "وسام"],
    pets: ["لوز", "فلفل", "مشمش", "قمر", "سكر", "لولو", "سمسم", "بندق"],
  },
  ru: {
    lang: "ru",
    fem: ["Маша", "Нина", "Лена", "Даша", "Аня", "Катя", "Оля", "Соня", "Полина", "Вика", "Алиса", "Кира"],
    masc: ["Лёша", "Коля", "Ваня", "Миша", "Дима", "Максим", "Артём", "Илья", "Егор", "Рома", "Кирилл", "Паша"],
    neutral: ["Саша", "Женя", "Валя"],
    pets: ["Шарик", "Тузик", "Белка", "Рыжик", "Бим", "Дружок", "Боня", "Рекс"],
  },
  tr: {
    lang: "tr",
    fem: ["Aslı", "Elif", "Ece", "Yağmur", "Ada", "Ayla", "Zeynep", "Defne", "Selin", "Derya", "Melis", "Nil"],
    masc: ["Can", "Emir", "Eren", "Kerem", "Mert", "Arda", "Kaan", "Burak", "Alp", "Yusuf", "Cem", "Barış"],
    neutral: ["Deniz", "Umut", "Toprak", "Ege"],
    pets: ["Fındık", "Tarçın", "Boncuk", "Pamuk", "Pati", "Köpük", "Zeytin", "Lokum"],
  },
  af: {
    lang: "en",
    fem: ["Ada", "Ama", "Sade", "Zuri", "Imani", "Nia", "Tumi", "Amara", "Amina", "Makena", "Lerato", "Thandi", "Chidinma", "Wanjiku"],
    masc: ["Tayo", "Kofi", "Ayo", "Musa", "Kwame", "Jabari", "Chidi", "Sipho", "Baraka", "Tariq", "Kagiso", "Emeka", "Juma", "Olu"],
    neutral: ["Sam", "Tumi", "Ayo", "Kendi", "Sora"],
    pets: ["Simba", "Lucky", "Zola", "Coco", "Rafiki", "Max", "Kibo", "Zuri"],
  },
};

const countryBank: Readonly<Record<string, string>> = {
  US: "en_us", CA: "en_us",
  GB: "en_gb", IE: "en_gb", AU: "en_gb", NZ: "en_gb",
  ES: "es", MX: "es", CO: "es", AR: "es", CL: "es", PE: "es", PR: "es", UY: "es", EC: "es", CR: "es", PA: "es", DO: "es", GT: "es", CU: "es", VE: "es", BO: "es", PY: "es",
  BR: "pt", PT: "pt", AO: "pt", MZ: "pt",
  FR: "fr", BE: "fr", MC: "fr", LU: "fr", SN: "fr", CI: "fr",
  DE: "de", AT: "de", CH: "de", LI: "de",
  NL: "nl",
  IT: "it", SM: "it",
  IS: "is",
  NO: "nordic", SE: "nordic", DK: "nordic", FI: "nordic",
  CN: "zh",
  TW: "tw",
  HK: "hk", MO: "hk",
  JP: "ja",
  KR: "ko",
  IN: "en_in", LK: "en_in", NP: "en_in", BD: "en_in", PK: "en_in",
  SG: "sea", MY: "sea", ID: "sea", TH: "sea", VN: "sea", PH: "sea",
  EG: "ar", AE: "ar", SA: "ar", MA: "ar", JO: "ar", LB: "ar", QA: "ar", KW: "ar", OM: "ar", TN: "ar", DZ: "ar", BH: "ar",
  RU: "ru", BY: "ru", UA: "ru", KZ: "ru",
  TR: "tr",
  NG: "af", GH: "af", KE: "af", ZA: "af", TZ: "af", UG: "af", ET: "af", RW: "af", BW: "af", NA: "af",
};

const adultCallings = [
  "architect", "illustrator", "pastry baker", "software engineer", "physical therapist",
  "marine biologist", "coffee roaster", "sound designer", "urban planner", "botanist",
  "industrial designer", "portrait photographer", "bicycle mechanic", "chef", "data journalist",
  "ceramicist", "pediatric nurse", "film editor", "landscape architect", "environmental scientist",
  "bookshop owner", "music producer", "structural engineer", "pilates instructor", "florist",
  "meteorologist", "violin maker", "outdoor guide", "fermentation brewer", "oceanographer",
  "furniture maker", "emergency doctor", "robotics engineer", "sailmaker", "art conservator",
  "cartographer", "surf shaper", "ski instructor", "jazz bassist", "primary teacher",
  "vet", "sommelier", "astronomer", "textile weaver", "geologist", "paramedic",
] as const;

const youthCallings = [
  "student", "skate club member", "junior swimmer", "piano student", "soccer forward",
  "track sprinter", "sketchbook kid", "junior climber", "robotics club kid", "band drummer",
] as const;

const elderCallings = [
  "retired architect", "botanical illustrator", "master gardener", "former sea captain",
  "jazz collector", "bookbinder", "chess regular", "neighborhood historian", "amateur astronomer",
  "retired mountaineer", "birdwatcher", "woodworker", "watercolorist", "choir director",
] as const;

const interestPool = [
  "espresso", "trail running", "vintage vinyl", "street photography", "sourdough baking",
  "open-water swimming", "bouldering", "backcountry skiing", "botany", "jazz",
  "ceramics", "urban cycling", "night markets", "birdwatching", "surf forecasting",
  "architecture walks", "pickling", "chess", "ferries", "plein-air sketching",
  "acoustic guitar", "tai chi", "stargazing", "kayaking", "thrift tailoring",
  "documentary film", "cold plunges", "mountain passes", "ramen spots", "botanical gardens",
  "sailing", "crossword puzzles", "tennis rallies", "yoga at sunrise", "tea ceremonies",
  "analog cameras", "scuba diving", "wilderness camping", "street food", "bookbinding",
] as const;

export function bankForLocation(location?: Location, langOverride?: string): { key: string; bank: NameBank } {
  if (langOverride) {
    if (langOverride === "hi") return { key: "hi", bank: nameBanks.hi! };
    if (langOverride in nameBanks) return { key: langOverride, bank: nameBanks[langOverride]! };
  }
  const code = location?.country?.toUpperCase() ?? "";
  // Montreal / Quebec French preference.
  if (code === "CA" && location && location.lon > -79 && location.lon < -64 && location.lat > 44.5) {
    return { key: "fr", bank: nameBanks.fr! };
  }
  // Northern India Hindi script for Hindi-speaking cities if requested; default Roman for broad readability unless overridden.
  const key = countryBank[code] ?? "en_us";
  return { key, bank: nameBanks[key]! };
}

function classifyArchetype(t: PersonalityTraits): Archetype {
  const spread = Math.max(t.warmth, t.energy, t.curiosity, t.wit, t.poise, t.adventurousness)
    - Math.min(t.warmth, t.energy, t.curiosity, t.wit, t.poise, t.adventurousness);
  const scores: readonly [Archetype, number][] = [
    ["focused athlete", t.energy * 0.56 + t.adventurousness * 0.44],
    ["playful storyteller", t.wit * 0.56 + t.warmth * 0.44],
    ["dry observer", t.wit * 0.54 + t.poise * 0.5 - t.warmth * 0.1],
    ["curious explorer", t.curiosity * 0.56 + t.adventurousness * 0.44],
    ["calm minimalist", t.poise * 0.72 + (1 - t.energy) * 0.28],
    ["lively host", t.warmth * 0.56 + t.energy * 0.44],
    ["warm local", t.warmth * 0.66 + t.poise * 0.34],
    ["bold trendsetter", t.adventurousness * 0.54 + t.wit * 0.46],
    ["free-spirited wanderer", t.curiosity * 0.56 + (1 - t.poise) * 0.44],
    ["practical neighbor", 0.68 - spread * 0.32],
  ];
  let best: Archetype = "practical neighbor";
  let bestScore = -Infinity;
  for (const [arch, score] of scores) {
    if (score > bestScore) {
      bestScore = score;
      best = arch;
    }
  }
  return best;
}

function chooseFashion(t: PersonalityTraits, seed: number, age: number): FashionStyle {
  if (t.energy > 0.64 && t.adventurousness > 0.54) return "athletic";
  if (t.poise > 0.66 && t.wit < 0.54) return "minimalist";
  if (t.adventurousness > 0.64 && draw(seed, 211) < 0.48) return "alpine";
  if (t.warmth > 0.62 && t.adventurousness > 0.48 && draw(seed, 212) < 0.45) return "coastal";
  if (t.wit > 0.62 && age < 45) return draw(seed, 213) < 0.55 ? "streetwear" : "expressive";
  if (t.poise > 0.55 && age >= 26) return draw(seed, 214) < 0.5 ? "smart-casual" : "classic";
  const all: FashionStyle[] = ["classic", "athletic", "minimalist", "streetwear", "coastal", "expressive", "smart-casual"];
  return pick(all, seed, 215);
}

function chooseRegister(t: PersonalityTraits): VoiceProfile["register"] {
  const candidates: readonly [VoiceProfile["register"], number][] = [
    ["playful", t.wit * 0.6 + t.warmth * 0.42],
    ["dry", t.wit * 0.6 + t.poise * 0.44 - t.warmth * 0.12],
    ["brisk", t.energy * 0.72 + t.adventurousness * 0.28],
    ["curious", t.curiosity * 0.78 + t.energy * 0.2],
    ["calm", t.poise * 0.78 + (1 - t.energy) * 0.2],
    ["warm", t.warmth * 0.78 + t.poise * 0.18],
  ];
  let best: VoiceProfile["register"] = "warm";
  let bestScore = -Infinity;
  for (const [reg, score] of candidates) {
    if (score > bestScore) {
      bestScore = score;
      best = reg;
    }
  }
  return best;
}

/**
 * Derive a rich, deterministic, persistent identity and personality for any avatar.
 * Stable across frames, camera cuts, and sessions for the same seed and place.
 */
export function persona(
  seed: number,
  options: {
    age?: number;
    presentation?: "feminine" | "masculine";
    location?: Location;
    lang?: string;
  } = {},
): Persona {
  const key = mix(seed ^ 0x4944454e);
  const age = clamp(5, Math.round(options.age ?? 22 + draw(key, 1) * 44), 94);
  const presentation: "feminine" | "masculine" =
    options.presentation ?? (draw(key, 2) < 0.5 ? "feminine" : "masculine");
  const { key: regionKey, bank } = bankForLocation(options.location, options.lang);

  // Use neutral names ~12% of the time, otherwise presentation-aligned regional bank.
  const namePool =
    draw(key, 3) < 0.12
      ? bank.neutral
      : presentation === "feminine"
        ? bank.fem
        : bank.masc;
  const name = pick(namePool, key, 4);
  const petName = pick(bank.pets, key, 5);

  // Wide, expressive individual spread across 0.08..0.96 so personalities feel distinct.
  const trait = (ch: number) =>
    clamp(0.08, 0.5 + 0.58 * (draw(key, ch) * 0.68 + draw(key, ch + 1) * 0.32 - 0.5) * 1.55, 0.96);
  const traits: PersonalityTraits = {
    warmth: trait(10),
    energy: clamp(0.1, trait(12) + (age < 30 ? 0.08 : age > 68 ? -0.1 : 0), 0.96),
    curiosity: trait(14),
    wit: trait(16),
    poise: clamp(0.08, trait(18) + (age > 45 ? 0.09 : age < 18 ? -0.08 : 0), 0.96),
    adventurousness: clamp(0.08, trait(20) + (age < 38 ? 0.06 : -0.04), 0.96),
  };

  const archetype = classifyArchetype(traits);
  const calling =
    age < 18
      ? pick(youthCallings, key, 24)
      : age >= 66 && draw(key, 25) < 0.58
        ? pick(elderCallings, key, 26)
        : pick(adultCallings, key, 27);

  // Pick 3 distinct personal interests.
  const i0 = Math.floor(draw(key, 30) * interestPool.length);
  const i1 = (i0 + 1 + Math.floor(draw(key, 31) * (interestPool.length - 1))) % interestPool.length;
  const i2 = (i1 + 1 + Math.floor(draw(key, 32) * (interestPool.length - 2))) % interestPool.length;
  const interests: readonly [string, string, string] = [
    interestPool[i0]!,
    interestPool[i1]!,
    interestPool[i2 === i0 ? (i2 + 1) % interestPool.length : i2]!,
  ];

  // Realistic vocal fundamental pitch by presentation + age + individual variation.
  const basePitch =
    age < 14
      ? 235 + 22 * (draw(key, 40) - 0.5)
      : presentation === "feminine"
        ? 198 - Math.max(0, age - 45) * 0.35 + 28 * (draw(key, 40) - 0.5)
        : 126 - Math.max(0, age - 50) * 0.18 + 24 * (draw(key, 40) - 0.5);

  const voice: VoiceProfile = {
    pitchHz: Math.round(clamp(92, basePitch, 275)),
    tempo: Number(clamp(0.86, 0.95 + 0.24 * (traits.energy - 0.5) - 0.08 * (traits.poise - 0.5), 1.24).toFixed(3)),
    chattiness: Number(clamp(0.35, 0.55 + 0.5 * (traits.warmth - 0.45) + 0.35 * (traits.wit - 0.45), 1.35).toFixed(3)),
    register: chooseRegister(traits),
  };

  const behavior: BehaviorProfile = {
    paceFactor: Number(clamp(0.82, 0.94 + 0.22 * (traits.energy - 0.5) - 0.08 * (traits.poise - 0.5), 1.22).toFixed(3)),
    sociability: Number(clamp(0.1, 0.52 * traits.warmth + 0.28 * traits.energy + 0.2 * traits.wit, 0.96).toFixed(3)),
    umbrellaPreference: Number(clamp(0.15, 0.62 + 0.3 * traits.poise - 0.35 * traits.adventurousness, 0.95).toFixed(3)),
    outdoorsiness: Number(clamp(0.15, 0.55 * traits.adventurousness + 0.35 * traits.energy + 0.1 * traits.curiosity, 0.98).toFixed(3)),
    lingerTendency: Number(clamp(0.1, 0.5 * traits.curiosity + 0.35 * traits.poise - 0.25 * traits.energy + 0.3, 0.92).toFixed(3)),
    fashion: chooseFashion(traits, key, age),
  };

  return {
    seed,
    name,
    petName,
    language: bank.lang,
    regionKey,
    age,
    presentation,
    calling,
    interests,
    traits,
    archetype,
    voice,
    behavior,
  };
}
