/**
 * The Christmas booth: "เทศกาลคริสต์มาสของฉัน เป็นแบบไหนนะ?"
 *
 * The student council's nine questions and four results (revised 2026-12-09), told
 * as a walk through Christmas Eve towards a present at the end. Their wording is
 * kept; typos are fixed and their planning notes left out. Each question's `scene`
 * and `story` line, and which answer points at which result, are DRAFTS awaiting
 * council review. The result ids are older than their names (they are stored).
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
  icon: ChristmasIconName;
  /** "ไฟประดับวิ้งวับ": the big name on the result. */
  name: string;
  /** A few words for the chip under it. */
  word: string;
  /** One line for a year like this. Never advice, never a verdict. */
  body: string;
}

export const christmasTypes: Record<ChristmasType, ChristmasResultType> = {
  fireplace: {
    id: 'fireplace',
    icon: 'lights',
    name: 'ไฟประดับวิ้งวับ',
    word: 'พร้อมส่งต่อพลัง',
    body: 'ใจฟู พร้อมส่งต่อความอบอุ่นให้คนรอบข้าง',
  },
  candle: {
    id: 'candle',
    icon: 'sock',
    name: 'ถุงเท้าอุ่น ๆ',
    word: 'ต้องการการโอบกอด',
    body: 'ใจเริ่มบางหรือแอบล้า อนุญาตให้ตัวเองพักผ่อน หรือลองคุยกับคนที่ทำให้คุณรู้สึกอบอุ่นจริง ๆ ดูได้นะ คุณเก่งมากแล้ว',
  },
  reindeer: {
    id: 'reindeer',
    icon: 'snowflake',
    name: 'หิมะโปรยเบา ๆ',
    word: 'ขอเวลาอยู่กับตัวเอง',
    body: 'ชอบความสงบหรือกำลังทบทวนตัวเองเงียบ ๆ ไม่ต้องฝืนจอย ขอแค่สบายใจก็พอนะ',
  },
  bell: {
    id: 'bell',
    icon: 'wrap',
    name: 'กล่องของขวัญ ที่กำลังประกอบร่าง',
    word: 'อารมณ์ผสมหลายฟีล',
    body: 'วันนี้อารมณ์ผสมกันหลายฟีล แต่ทุกเรื่องราวกำลังพาคุณเติบโต แวะมารับกำลังใจและของขวัญปิดท้ายกัน',
  },
};

/** The small picture beside each question (components/festival/christmas/ChristmasIcon). */
export type ChristmasIconName =
  | 'ornament'
  | 'lights'
  | 'wrap'
  | 'house'
  | 'snowman'
  | 'party'
  | 'mug'
  | 'gift'
  | 'music'
  | 'sock'
  | 'snowflake';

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
  /** 'xq1'…'xq9', stored with answers, so not renumbered when the order changes; never the Loy Krathong 'q1'…'q5', so the admin can tell them apart. */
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

/** The council's four moods of company, the same for family and for friends. */
const together = (): ChristmasChoice[] => [
  c('by-the-fire', 'นั่งผิงเตาผิง อุ่น ๆ ด้วยกัน', 'ปลอดภัย อบอุ่นใจ อยากเก็บโมเมนต์นี้ไว้นาน ๆ', 'fireplace'),
  c('cocoa-chat', 'จิบโกโก้ร้อน คุยกันเพลิน ๆ', 'สบายใจ มีที่ให้ระบาย คิดถึงทีไรก็อุ่นใจ', 'fireplace'),
  c('soft-songs', 'เปิดเพลงคริสต์มาส คลอเบา ๆ ในห้อง', 'เรื่อย ๆ ชิล ๆ อยู่ด้วยกันแบบไม่กดดัน', 'reindeer'),
  c('watching-snow', 'นั่งคนเดียวเงียบ ๆ มองหิมะนอกหน้าต่าง', 'ช่วงนี้รู้สึกห่างเหิน หรืออยากอยู่กับตัวเองมากกว่า', 'candle'),
];

export const christmasQuiz: ChristmasQuestion[] = [
  {
    id: 'xq1',
    scene: 'ห้องนั่งเล่น',
    story: 'คืนก่อนคริสต์มาส นั่งข้างต้นไม้ แล้วนึกย้อนไปทั้งปี',
    headline: `ถ้าเปรียบความรู้สึก ในปีนี้ กับสิ่งของ 1${NB}ชิ้น จะเปรียบมัน ว่าอย่างไรดี?`,
    icon: 'ornament',
    choices: [
      c('fireplace', 'เตาผิง', 'มีพลัง กระตือรือร้น', 'fireplace'),
      c('wilted-tree', 'ต้นคริสต์มาสเหี่ยว ๆ', 'หมดไฟ เบื่อหน่าย', 'candle'),
      c('reindeer', 'เรนเดียร์', 'อบอุ่น สบาย ๆ', 'reindeer'),
      c('bell', 'กระดิ่ง', 'วุ่นวาย กดดัน', 'bell'),
    ],
  },
  {
    id: 'xq2',
    scene: 'ต้นคริสต์มาส',
    story: 'ก่อนออกตามหาของขวัญ ลองเปิดไฟบนต้นดูก่อน',
    headline: 'ถ้าเปรียบพลังกายพลังใจ ตอนนี้ กับไฟประดับ บนต้นคริสต์มาส ไฟดวงนี้ สว่างแค่ไหน?',
    icon: 'lights',
    choices: [
      c('full', 'สว่างจ้าเต็มดวง 100%', 'พลังล้นเหลือ พร้อมลุยทุกกิจกรรม', 'fireplace'),
      c('plenty', 'สว่างอบอุ่น กำลังดี 70%', 'ยังมีแรงไปต่อได้สบาย ๆ', 'reindeer'),
      c('low', 'กะพริบแผ่ว ๆ ใกล้ดับ 30%', 'เริ่มล้าแล้ว ต้องการเวลาพักชาร์จพลัง', 'candle'),
      c('empty', 'มืดสนิท ไฟไม่เข้า 0%', 'หมดแรงเกลี้ยง อยากนอนนิ่ง ๆ แบบไม่รับรู้อะไร', 'candle'),
    ],
  },
  {
    id: 'xq3',
    scene: 'โต๊ะห่อของขวัญ',
    story: 'แวะโต๊ะห่อของขวัญ แล้วมองดูเรื่องที่อยู่ในหัว',
    headline: 'ถ้าเปรียบสิ่งที่อยู่ในหัว ปีนี้ กับการห่อของขวัญ คริสต์มาส ตอนนี้เป็นแบบไหน?',
    icon: 'wrap',
    choices: [
      c('wrapped', 'ห่อเสร็จเรียบร้อย พร้อมผูกโบ', '', 'reindeer'),
      c('queued', 'มีหลายกล่อง แต่จัดคิวห่อทัน', '', 'fireplace'),
      c('piled-up', 'กล่องกองพะเนิน กระดาษห่อไม่พอ', '', 'bell'),
      c('tangled', 'เทปกาวติดมือ ด้ายพันกันไปหมด', '', 'bell'),
    ],
  },
  {
    id: 'xq4',
    scene: 'บ้านที่ไฟอุ่น ๆ',
    story: 'ระหว่างทาง ผ่านบ้านที่มีคนนั่งกินข้าวด้วยกัน',
    headline: 'ถ้าเปรียบช่วงเวลา ที่ได้อยู่กับครอบครัว เป็นบรรยากาศ ในคืนคริสต์มาส จะเป็นฟีลไหน?',
    icon: 'house',
    choices: together(),
  },
  {
    id: 'xq5',
    scene: 'ลานหิมะ',
    story: 'เดินมาถึงลานหิมะกลางเมือง เจอเพื่อน ๆ พอดี',
    headline: 'ถ้าเปรียบช่วงเวลา ที่ได้อยู่กับเพื่อน เป็นบรรยากาศ ในคืนคริสต์มาส จะเป็นฟีลไหน?',
    icon: 'snowman',
    choices: together(),
  },
  {
    id: 'xq6',
    scene: 'งานปาร์ตี้',
    story: 'มีคนชวนเข้างานปาร์ตี้คริสต์มาส',
    headline: 'ถ้ามีงานปาร์ตี้ คริสต์มาส คุณมักจะไปยืน อยู่ตรงไหนของงาน?',
    icon: 'party',
    choices: [
      c('dance-floor', 'กลางฟลอร์เต้นรำ / หน้าเวที', '', 'fireplace'),
      c('snacks', 'วงขนมและเครื่องดื่ม', '', 'reindeer'),
      c('sofa', 'มุมโซฟาเงียบ ๆ ข้างต้นคริสต์มาส', '', 'candle'),
      c('by-the-exit', 'แอบอยู่หลังม่าน / ประตูทางออก', '', 'bell'),
    ],
  },
  {
    id: 'xq7',
    scene: 'ร้านเครื่องดื่ม',
    story: 'อากาศหนาวขึ้น แวะร้านเติมแรงกันหน่อย',
    headline: 'เครื่องดื่มอะไร จะช่วยให้เรา ก้าวผ่านวันนอย ๆ ไปได้?',
    icon: 'mug',
    choices: [
      c('water', 'น้ำเปล่า', 'เรียบง่าย สดชื่น เข้าได้กับทุกสถานการณ์', 'reindeer'),
      c('spiced-tea', 'ชาเครื่องเทศอบเชย', 'แวะมาเติมพลังงาน แล้วไปลุยงานต่อ', 'fireplace'),
      c('hot-chocolate', 'ช็อกโกแลตร้อน', 'นั่งจิบสบาย ๆ ท่ามกลางบรรยากาศแสนอบอุ่น', 'candle'),
      c('cranberry-soda', 'แครนเบอร์รี่โซดา', 'หาแรงบันดาลใจใหม่ ๆ ให้ไอเดียกลับมาสดใส', 'bell'),
    ],
  },
  {
    id: 'xq9',
    scene: 'เวทีดนตรี',
    story: 'ได้ยินเสียงเพลงลอยมา ใกล้ถึงปลายทางแล้ว',
    headline: 'เพลงแนวไหน ดูเหมาะกับเรา ในปีนี้กันนะ?',
    icon: 'music',
    choices: [
      c('hip-hop', 'เพลง Hip-Hop', 'ชอบอะไรช้า ๆ นุ่ม ๆ มีสมาธิ', 'bell'),
      c('pop', 'เพลง Pop', 'ชอบความรื่นเริง', 'fireplace'),
      c('jazz', 'เพลง Low cortisol jazz', 'ชอบความอบอุ่น', 'candle'),
      c('acoustic', 'เพลง Acoustic', 'ชอบความสบาย', 'reindeer'),
    ],
  },
  {
    id: 'xq8',
    scene: 'บ้านซานต้า',
    story: 'ถึงแล้ว! ซานต้าชะโงกหน้าออกมาถาม',
    headline: `ถ้าเลือกของขวัญ จากซานต้าได้ 1${NB}ชิ้น อยากจะเลือกอะไร?`,
    icon: 'gift',
    choices: [
      c('tumbler', 'แก้วเก็บความเย็น', 'อยากปรับตัวให้เข้ากับชีวิตประจำวัน', 'fireplace'),
      c('blanket', 'ผ้าห่ม', 'เหนื่อยมาทั้งปี อยากพักช่วงคริสต์มาสและปีใหม่', 'candle'),
      c('keychain', 'พวงกุญแจตุ๊กตาคริสต์มาส', 'กำลังใจเล็ก ๆ แต่ก็ทำให้รู้สึกดีขึ้นนะ', 'bell'),
      c('headphones', 'หูฟังตัดเสียงรบกวน', 'ขอพื้นที่ส่วนตัว และหยุดความคิดฟุ้งซ่าน', 'reindeer'),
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
  /** The pause between the last question and the result. */
  reveal: 'เอาล่ะ หลังจากที่ได้ตอบคำถาม มาแล้ว เรามาดูผลกันเถอะ',
  revealButton: 'ดูผลของฉัน',
  resultNote: 'เทศกาลคริสต์มาสของฉัน เป็นแบบ…',
  thanksTitle: 'ขอบคุณที่ร่วมแชร์เรื่องราวไปกับพวกเรา',
  thanksBody: 'คุณเก่งมาก ๆ ที่ได้ผ่านปีนี้มาอย่างเข้มแข็ง พวกเราสภานักเรียนยังมีของขวัญสุดพิเศษรอคุณอยู่ที่ปลายทางของกิจกรรมนี้ มาตามหามันไปด้วยกันเถอะ',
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
