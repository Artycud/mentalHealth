/**
 * The Christmas booth: "เทศกาลคริสต์มาสของฉัน เป็นแบบไหนนะ?"
 *
 * The student council's nine questions (2026-12-07), told as a walk through
 * Christmas Eve towards a present at the end. Their wording is kept; typos are
 * fixed and their planning notes left out. The two questions they marked for
 * deletion (homework, keyboard) are not here. Each question carries a short
 * `scene` and `story` line that ties it into the walk; those, the four result
 * types and which answer points at which type are DRAFTS awaiting council review.
 *
 * Kiosk only for now: there is no `ticket` on the festival (content/th/booth.ts),
 * so the phone's /booth stays closed during this booth.
 *
 * Relative imports only, so scripts can load this in plain Node.
 */

/** The four kinds of Christmas a student's answers can point at. Stored as the session's booth_result. */
export type ChristmasType = 'fireplace' | 'reindeer' | 'candle' | 'bell';

export const CHRISTMAS_TYPES: readonly ChristmasType[] = ['fireplace', 'reindeer', 'candle', 'bell'];

export interface ChristmasResultType {
  id: ChristmasType;
  /** "คริสต์มาสข้างเตาผิง": the big name on the result. */
  name: string;
  /** A few words for the chip under it. */
  word: string;
  /** One line for a year like this. Never advice, never a verdict. */
  body: string;
}

export const christmasTypes: Record<ChristmasType, ChristmasResultType> = {
  fireplace: {
    id: 'fireplace',
    name: 'คริสต์มาสข้างเตาผิง',
    word: 'อุ่น และเต็มพลัง',
    body: 'ปีนี้ใจคุณมีไฟอุ่น ๆ อยู่ข้างใน แบ่งความอุ่นนี้ให้คนรอบตัวบ้างนะ',
  },
  reindeer: {
    id: 'reindeer',
    name: 'คริสต์มาสของเรนเดียร์',
    word: 'ไปตามจังหวะของตัวเอง',
    body: 'ปีนี้คุณเดินทางแบบสบาย ๆ ไม่รีบ ไม่ฝืน จังหวะแบบนี้แหละที่ดีกับใจ',
  },
  candle: {
    id: 'candle',
    name: 'คริสต์มาสแสงเทียน',
    word: 'ขอพักสักหน่อย',
    body: 'ปีนี้ใช้พลังไปเยอะ ไฟดวงเล็กก็ยังสว่างอยู่นะ คริสต์มาสนี้ให้ตัวเองได้พักบ้าง',
  },
  bell: {
    id: 'bell',
    name: 'คริสต์มาสกระดิ่งดังรัว',
    word: 'หัวยุ่ง เรื่องเยอะ',
    body: 'ปีนี้มีเสียงในหัวดังทั้งปี ไม่ต้องจัดการทุกเรื่องพร้อมกันก็ได้ ค่อย ๆ วางลงทีละเรื่อง',
  },
};

/** The small picture beside each question (components/festival/christmas/ChristmasIcon). */
export type ChristmasIconName =
  | 'ornament'
  | 'battery'
  | 'laptop'
  | 'house'
  | 'snowman'
  | 'seat'
  | 'mug'
  | 'gift'
  | 'music'
  | 'fireplace'
  | 'reindeer'
  | 'candle'
  | 'bell';

export interface ChristmasChoice {
  /** Stable machine id, stored in the answer table. */
  id: string;
  label: string;
  /** The council's few words after the answer, or '' when there are none. */
  sub: string;
  /** Which kind of Christmas this answer points at. */
  points: ChristmasType;
}

export interface ChristmasQuestion {
  /** 'xq1'…'xq9': never the Loy Krathong 'q1'…'q5', so the admin can tell them apart. */
  id: string;
  /** Where on the walk this is ("ห้องนั่งเล่น"). */
  scene: string;
  /** One line of the story, said before the question. */
  story: string;
  /** Phrases separated by spaces: lines break only there (see Phrases in the kiosk). */
  headline: string;
  icon: ChristmasIconName;
  choices: ChristmasChoice[];
}

const NB = ' '; // keeps "1 ชิ้น" on one line

const c = (id: string, label: string, sub: string, points: ChristmasType): ChristmasChoice => ({ id, label, sub, points });

export const christmasQuiz: ChristmasQuestion[] = [
  {
    id: 'xq1',
    scene: 'ห้องนั่งเล่น',
    story: 'คืนก่อนคริสต์มาส นั่งข้างต้นไม้ แล้วนึกย้อนไปทั้งปี',
    headline: `ถ้าเปรียบความรู้สึก ในปีนี้ กับสิ่งของ 1${NB}ชิ้น จะเป็นอะไรดี?`,
    icon: 'ornament',
    choices: [
      c('fireplace', 'เตาผิง', 'มีพลัง มีความสุข', 'fireplace'),
      c('wilted-tree', 'ต้นคริสต์มาสเหี่ยว ๆ', 'นิ่ง ๆ ไม่สบอารมณ์', 'candle'),
      c('reindeer', 'เรนเดียร์', 'สบาย ๆ มีพลังงาน', 'reindeer'),
      c('bell', 'กระดิ่ง', 'วุ่นวาย ปัญหาเยอะ', 'bell'),
    ],
  },
  {
    id: 'xq2',
    scene: 'หน้าประตูบ้าน',
    story: 'ได้เวลาออกตามหาของขวัญ เช็กพลังก่อนออกเดินทาง',
    headline: 'ถ้าเปรียบพลังกายพลังใจ ตอนนี้ กับแบตมือถือ จะอยู่ประมาณไหน?',
    icon: 'battery',
    choices: [
      c('full', '100%', 'เต็มเปี่ยมม', 'fireplace'),
      c('plenty', '70%', 'ยังเหลืออยู่', 'reindeer'),
      c('low', '30%', 'ใกล้หมดแล้ว', 'candle'),
      c('empty', '0%', 'แดงเถือก', 'candle'),
    ],
  },
  {
    id: 'xq3',
    scene: 'กางแผนที่',
    story: 'กางแผนที่ดูทาง แต่ในหัวตอนนี้…',
    headline: 'ถ้าเปรียบหัวสมองช่วงนี้ กับหน้าจอคอม หรือแท็บเล็ต เป็นแบบไหน?',
    icon: 'laptop',
    choices: [
      c('one-tab', 'เปิดแค่แท็บเดียว', '', 'reindeer'),
      c('many-tabs', 'เปิดหลายแท็บ', 'แต่ยังสลับทัน', 'fireplace'),
      c('thirty-tabs', 'เปิด 30 แท็บพร้อมกัน', '', 'bell'),
      c('frozen', 'เครื่องไม่โหลด', 'หมุนติ้ว', 'bell'),
    ],
  },
  {
    id: 'xq4',
    scene: 'บ้านที่ไฟอุ่น ๆ',
    story: 'ระหว่างทาง ผ่านบ้านที่มีคนนั่งกินข้าวด้วยกัน',
    headline: 'ช่วงเวลาที่ได้อยู่ กับครอบครัว เป็นแบบไหนนะ?',
    icon: 'house',
    choices: [
      c('keep-forever', 'อยากเก็บช่วงเวลานั้น ไว้ตลอดจัง', '', 'fireplace'),
      c('miss-sometimes', 'คิดถึงบ้างบางที', '', 'candle'),
      c('everyday', 'ก็เฉย ๆ นะ', 'เจอหน้ากันทุกวันอยู่แล้ว', 'reindeer'),
    ],
  },
  {
    id: 'xq5',
    scene: 'ลานหิมะ',
    story: 'เดินมาถึงลานหิมะกลางเมือง เจอเพื่อน ๆ พอดี',
    headline: 'ถ้าเปรียบการเจอเพื่อน เหมือนเหตุการณ์อะไร?',
    icon: 'snowman',
    choices: [
      c('santa-gift', 'ได้ของขวัญจากซานต้า', 'มีความสุข', 'fireplace'),
      c('alone-in-snow', 'นอนบนหิมะ นอกบ้านคนเดียว', 'เบื่อ ๆ โดดเดี่ยว', 'candle'),
      c('no-cookies', 'ไม่กินคุกกี้', 'ไม่ชอบเลย', 'bell'),
      c('snowman', 'ปั้นตุ๊กตาหิมะ', 'ตื่นเต้น', 'reindeer'),
    ],
  },
  {
    id: 'xq6',
    scene: 'ห้องเรียน',
    story: 'แวะโรงเรียน ห้องเรียนประดับไฟคริสต์มาสแล้ว',
    headline: 'ถ้าเปรียบตัวเรา กับที่นั่งในห้องเรียน จะอยู่ตรงไหนนะ?',
    icon: 'seat',
    choices: [
      c('front', 'หน้าห้อง', 'พร้อมทำสิ่งใหม่ ๆ แล้ว', 'fireplace'),
      c('middle', 'กลางห้อง', 'อยู่ได้กับทุกคน', 'reindeer'),
      c('window', 'ริมหน้าต่าง', 'ไม่สนโลก อยู่คนเดียว', 'candle'),
      c('back', 'หลังห้อง', 'ไม่มั่นใจ กลัว ๆ', 'bell'),
    ],
  },
  {
    id: 'xq7',
    scene: 'ร้านเครื่องดื่ม',
    story: 'อากาศหนาวขึ้น แวะร้านเติมแรงกันหน่อย',
    headline: 'เครื่องดื่มอะไร จะช่วยให้เรา ก้าวผ่านวันนอย ๆ ไปได้?',
    icon: 'mug',
    choices: [
      c('water', 'น้ำเปล่า', 'เรียบง่าย ปรับตัวได้ตลอด', 'reindeer'),
      c('bubble-tea', 'ชานมไข่มุกหวานน้อย', 'แวะเติมพลัง แล้วไปลุยงานต่อ', 'fireplace'),
      // The council asked for this line to differ from the bubble tea's: draft.
      c('hot-chocolate', 'ช็อกโกแลตร้อน', 'ขอความอุ่น ๆ ให้ใจได้พักก่อน', 'candle'),
      c('italian-soda', 'อิตาเลียนโซดา', 'ต้องการแรงบันดาลใจด่วน!', 'bell'),
    ],
  },
  {
    id: 'xq8',
    scene: 'บ้านซานต้า',
    story: 'ใกล้ถึงแล้ว! ซานต้าชะโงกหน้าออกมาถาม',
    headline: `ถ้าเลือกของขวัญ จากซานต้าได้ 1${NB}ชิ้น อยากได้อะไร?`,
    icon: 'gift',
    choices: [
      c('air', 'อากาศ', 'พอใจกับสิ่งที่มีแล้ว', 'reindeer'),
      c('iphone', 'ไอโฟน', 'เหนื่อยมาทั้งปี ขอชิ้นใหญ่ ๆ', 'bell'),
      c('jelly-bear', 'จอลลี่แบร์', 'กำลังใจเล็ก ๆ ก็ดีขึ้นแล้ว', 'candle'),
      c('sweetheart', 'หวานใจ', 'อยากมีความรัก', 'fireplace'),
    ],
  },
  {
    id: 'xq9',
    scene: 'งานปาร์ตี้',
    story: 'ได้ยินเสียงเพลงลอยมา ปลายทางอยู่ตรงนั้นแล้ว',
    headline: 'เพลงแนวไหน ดูเหมาะกับเรา ในปีนี้กันนะ?',
    icon: 'music',
    choices: [
      c('rock', 'เพลงร็อก', 'กำลังสนุกกับชีวิต', 'fireplace'),
      c('pop', 'เพลงป๊อป', 'ปล่อยตัวสบาย ๆ', 'reindeer'),
      c('jazz', 'เพลงแจ๊ส', 'low cortisol', 'candle'),
      c('love-song', 'เพลงรัก', 'งื้อ เขิน ๆ ใครอ่ะป่าว', 'fireplace'),
    ],
  },
];

export interface ChristmasPick {
  questionId: string;
  choiceId: string;
}

/** Is this a question and choice of the Christmas quiz? */
export const isChristmasAnswer = (questionId: string, choiceId: string): boolean =>
  !!christmasQuiz.find((q) => q.id === questionId)?.choices.some((ch) => ch.id === choiceId);

/**
 * The result for a set of answers, or null unless every question was answered
 * exactly once. Deterministic, so the server recomputes it from what it stored
 * (BRIEF §3) and never trusts the client.
 *
 * The kind with the most answers wins; on a tie, the one answered LATEST wins
 * (the same rule as Loy Krathong's flowers).
 */
export function christmasResultFromChoices(pairs: ChristmasPick[]): ChristmasResultType | null {
  const picks: ChristmasType[] = [];
  for (const q of christmasQuiz) {
    const mine = pairs.filter((p) => p.questionId === q.id);
    if (mine.length !== 1) return null;
    const choice = q.choices.find((ch) => ch.id === mine[0].choiceId);
    if (!choice) return null;
    picks.push(choice.points);
  }
  const count = Object.fromEntries(CHRISTMAS_TYPES.map((t) => [t, 0])) as Record<ChristmasType, number>;
  for (const p of picks) count[p] += 1;
  const best = Math.max(...CHRISTMAS_TYPES.map((t) => count[t]));
  const winner = [...picks].reverse().find((p) => count[p] === best) ?? picks[picks.length - 1];
  return christmasTypes[winner];
}

/** Copy for the Christmas kiosk. */
export const christmasKiosk = {
  brand: 'CUD Mental Health Week · บูธคริสต์มาส',
  title: 'เทศกาลคริสต์มาส ของฉัน เป็นแบบไหนนะ?',
  intro:
    'ไม่ว่าคุณจะรู้สึกดีหรือไม่ดี พอใจหรือไม่พอใจก็ตาม ยังมีของขวัญสุดพิเศษรอคุณอยู่ที่ปลายทางของกิจกรรมนี้ มาตามหามันไปด้วยกันเถอะ',
  invite: 'ปีนี้ที่ผ่านมา เราทำอะไรได้ดีหรือไม่ดีบ้าง มาเล่าผ่านคำถาม 9 ข้อนี้กันเถอะ! :D',
  start: 'เริ่มตามหาของขวัญ',
  meta: '9 ข้อ · ไม่มีถูกผิด',
  /** "ฉากที่ 3 จาก 9 · กางแผนที่" */
  sceneLine: (n: number, of: number, scene: string) => `ฉากที่ ${n} จาก ${of} · ${scene}`,
  quizHint: 'ปัดหิมะออก แล้วแตะกล่องของขวัญที่ตรงกับใจ · ไม่มีถูกผิด',
  resultNote: 'เทศกาลคริสต์มาสของฉัน เป็นแบบ…',
  thanksTitle: 'ขอบคุณที่มาร่วมงาน CUD Mental Health ในครั้งนี้',
  thanksBody: 'ยังมีของขวัญสุดพิเศษรอคุณอยู่ที่ปลายทางของกิจกรรมนี้ มาตามหามันไปด้วยกันเถอะ',
  disclaimer: '*แบบทดสอบนี้มีขึ้นเพื่อประเมินสุขภาพจิตในเบื้องต้นเท่านั้น และคำถามแต่ละข้อไม่มีถูกหรือผิด',
  /** The staff's line on the start screen: how many have played today. */
  given: (n: number) => `เล่นแล้ววันนี้ ${n} คน`,
} as const;

/** Copy for the Christmas booth's TV (/booth/display). Draft, for council review. */
export const christmasTv = {
  hook: {
    lead: 'เล่น 9 ข้อ รับเลย',
    headline: 'คริสต์มาสของฉัน เป็นแบบไหนนะ?',
    amount: 'มีของขวัญรออยู่ปลายทาง',
    extra: 'ที่บูธคริสต์มาส · ไม่มีถูกผิด',
  },
  /** Over the four kinds of Christmas, as bars. */
  barsTitle: 'คริสต์มาสของเพื่อน ๆ วันนี้',
  /** Beside the tree before anyone has played today. */
  emptyTree: 'ต้นคริสต์มาสยังว่างอยู่ มาแขวนลูกแรกกันเลย',
  /** Under the tree: each ornament is one finished booth, never a person. */
  treeNote: 'ทุกลูกบนต้น คือหนึ่งคนที่เล่นจบแล้ว',
} as const;

/** Copy for /greeting at the Christmas booth: the entrance TV. */
export const christmasGreeting = {
  poster: {
    by: 'จัดโดย คณะกรรมการสภานักเรียน 2569',
    headline: ['คริสต์มาส', 'ของฉัน'],
    sub: 'เทศกาลคริสต์มาส',
    quote: '“ไม่ว่าปีนี้จะเป็นแบบไหน ก็ยังมีของขวัญรอคุณอยู่”',
    time: (t: string) => `เวลา ${t}`,
    place: (p: string) => `ณ ${p}`,
  },
  title: 'วันนี้ที่นี่มีอะไรบ้าง',
  items: {
    decorate: { name: 'ตกแต่งต้นคริสต์มาส', line: 'มาแขวนของตกแต่งด้วยกัน' },
    smores: { name: 'สมอร์', line: "S'Mores" },
    booth: { name: 'บูธคริสต์มาส', line: 'เล่น 9 ข้อ ตามหาของขวัญ' },
  },
} as const;
