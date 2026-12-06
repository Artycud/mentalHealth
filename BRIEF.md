# CUD Mental Health Week — build brief

Source of truth for scope, design and copy. Code comments reference these
section numbers (§4 = colour, §9 = motion, and so on).

---

## 0. How to work on this

- Build in the phases listed in section 14. Finish a phase, run it, and verify it before starting the next one.
- `reference/screens.html` in this repo is the **source of truth for the visual design**. It contains the four approved screens as plain HTML and CSS: exact colours, spacing, type sizes, radii, and SVG paths. Open it, copy those values, and match them. Improve only where this brief explicitly asks for more (motion, polish, the remaining screens). Do not redesign, re-theme, or "modernise" anything in it.
- Ask before adding any dependency that is not listed in section 2.
- Keep all Thai copy in content files under `content/`. Never hardcode Thai strings inside components.
- Never invent facts. Dates, CUD Care contact details, and booth items stay as the placeholders written here until the student council fills them in.
- When something in this brief is ambiguous, ask a short question rather than guessing.

## 1. What this is

**CUD Mental Health Week** is a student council campaign at CUD running from November 2026 to February 2027, with festival-themed canteen booths (Loy Krathong, Christmas, Chinese New Year / Valentine's) and a link to CUD Care, the school's support service.

The website has two student modes plus an admin area:

1. **Check-in mode** — 8 short questions about how the student has been lately, then a result screen. Used on the student's own phone.
2. **Booth mode** — a 3-question festival quiz. The result (a flower, for Loy Krathong) is shown at the booth to receive a real item for the activity, such as decorating a krathong.
3. **Admin** — one account for the student council. Shows every answer session, grouped and collapsible, plus the statistics the school needs for its report.

**Audience:** Thai students in Grades 7–10, arriving by QR code, often standing in a hallway, using one hand, on an older phone.

**Scale:** roughly 10–30 students per event and no more than about 5 devices at once. Design for correctness and feel, not for load.

**Language:** Thai only. Design for Thai first, including its line wrapping and the space tone marks need. No English beside Thai text and no language switcher, but keep copy in files structured so an English file can be added later without touching components.

**Visual concept:** a risograph-printed student zine turned into a website. Flat printed ink shapes that overlap, slightly misaligned outlines, hand-drawn lines. The target is "a genuinely good student-designed website": polished enough to impress teachers, natural enough for students to trust. It must not look like an AI wellness app or a startup landing page.

## 2. Stack and structure

- Next.js (App Router) with TypeScript.
- Plain CSS: one `globals.css` holding the design tokens as CSS custom properties, plus CSS Modules per component. No Tailwind, no UI kit, no animation library, no chart library.
- SQLite through the `@libsql/client` package, opened from `DATABASE_URL`: a `file:` URL (a single file) on a school server, a `libsql://` URL (hosted, e.g. Turso) on Vercel. **Not `better-sqlite3`** — it needs a persistent disk, and Vercel has none. Planned, to be confirmed before phase 4 starts; see *Hosting* below.
- `zod` for validating every request body.
- Password hashing with `@node-rs/argon2` or `bcryptjs`.
- Fonts self-hosted as woff2 in `public/fonts` (Mitr 400/500/600, IBM Plex Sans Thai Looped 400/500/600, Itim 400). Do not load Google Fonts at runtime.
- All illustrations are inline SVG components written by hand. No image files, no icon library.

```
app/
  (student)/page.tsx            หน้าแรก
  (student)/checkin/page.tsx    question flow
  (student)/result/page.tsx     check-in result
  (student)/booth/page.tsx      booth quiz + result
  admin/login/page.tsx
  admin/page.tsx
  api/session/route.ts
  api/session/[id]/answer/route.ts
  api/session/[id]/complete/route.ts
  api/admin/login/route.ts
  api/admin/logout/route.ts
  api/admin/sessions/route.ts
  api/admin/export/route.ts
  api/admin/session/[id]/route.ts   (DELETE)
content/
  th/common.ts questions.ts results.ts booth.ts admin.ts
lib/
  db.ts scoring.ts session.ts auth.ts
components/
  illustrations/ ui/ admin/
```

**Hosting check before you build:** this needs a Node runtime and a writable file for SQLite. If the school can only serve static files, stop and say so. The fallback is a static export for the student side plus a small hosted API, and that decision changes section 2 only.

## 3. Data model

Every completed or abandoned run is its own row. Pressing "เช็กอินอีกครั้ง" or reopening the QR link always creates a **new session** — never update an old one.

```sql
CREATE TABLE session (
  id              TEXT PRIMARY KEY,   -- uuid v4, generated on the server
  mode            TEXT NOT NULL,      -- 'checkin' | 'booth'
  festival        TEXT,               -- 'loykrathong' | 'christmas' | 'cny-valentine' | NULL
  started_at      TEXT NOT NULL,      -- ISO 8601, UTC
  completed_at    TEXT,               -- NULL while unfinished
  result_state    TEXT,               -- 'ok' | 'thinking' | 'drained' | 'heavy'
  primary_topic   TEXT,
  secondary_topic TEXT,
  booth_result    TEXT,               -- e.g. 'marigold'
  device_bucket   TEXT                -- 'mobile' | 'tablet' | 'desktop', from viewport width only
);

CREATE TABLE answer (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id  TEXT NOT NULL REFERENCES session(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  choice_id   TEXT NOT NULL,
  answered_at TEXT NOT NULL,
  UNIQUE (session_id, question_id)
);

CREATE TABLE setting (
  key        TEXT PRIMARY KEY,   -- 'active_festival'
  value      TEXT NOT NULL,      -- 'loykrathong' | 'christmas' | 'cny-valentine' | 'none'
  updated_at TEXT NOT NULL
);
```

```sql
CREATE TABLE event (
  festival    TEXT PRIMARY KEY,   -- 'loykrathong' | 'christmas' | 'cny-valentine'
  start_date  TEXT NOT NULL,      -- 'YYYY-MM-DD', first booth day
  end_date    TEXT NOT NULL,      -- 'YYYY-MM-DD', last booth day, inclusive
  time_text   TEXT NOT NULL,      -- free text as on a school notice: '11.10–12.50 น.'
  place_text  TEXT NOT NULL,      -- 'โถงโรงอาหาร'
  updated_at  TEXT NOT NULL
);
```

`event` holds the booth schedule, one row per festival. A festival with no row
falls back to the defaults in `lib/events.ts`, so a fresh database still shows
sensible dates. Dates are stored as ISO calendar dates and formatted for display
(Buddhist Era, e.g. `19–20 พ.ย. 2569`) by `lib/thai-date.ts`.

`active_festival` defaults to `loykrathong`. It is read server-side on every student page load, and its value at that moment is written into `session.festival`, so statistics stay separable per booth.

Never store: names, student IDs, classes, IP addresses, user-agent strings, cookies that identify a student, or free text. `device_bucket` comes from viewport width, not fingerprinting, and it is optional.

API rules:
- `POST /api/session` takes `{ mode, festival? }`, returns `{ id }`.
- `POST /api/session/:id/answer` takes `{ questionId, choiceId }`. Reject any id that is not in the content files. Upsert on `(session_id, question_id)` so a changed answer does not duplicate.
- `POST /api/session/:id/complete` takes the computed `{ resultState, primaryTopic, secondaryTopic }` or `{ boothResult }`. Recompute it on the server from the stored answers and store the server's value, so the client cannot post nonsense.
- Validate everything with zod and cap body size (2 KB). New sessions are capped at **120 a minute across everyone**, counted from the `session` table itself. A per-IP limit counted in memory was the original idea, and it fails twice over: memory does nothing on Vercel, where each request can be a fresh instance, and counting per IP means storing IPs, which section 12 forbids. A single global ceiling needs neither, and at this scale (about 30 students, 5 devices) it is far above real use and far below a flood. The client-supplied festival is ignored; the server reads which one is live.
- **The student flow never waits on the network.** Fire the requests in the background. If one fails, retry once, then drop it silently. A student must never see a saving error or a spinner because of logging.

## 4. Visual system: color

**The identity is warm paper printed with four inks** (navy, hot pink, cobalt, marigold), cut by hand. It belongs to Mental Health Week, not to any one festival. (Earlier drafts used a cool grey-white paper with technical marks and read as a tech conference; see the decisions table.) The values live in `app/globals.css`; `npm run check:theme` computes the contrast of every text/paper pairing from them.

| Token | Hex | Use |
|---|---|---|
| ink | `#1B2B5E` | Navy: all main text, primary button fill, hand-drawn strokes |
| riso-pink | `#FF48B0` | Hot pink: illustration shapes, current progress segment, focus ring |
| riso-blue | `#0078BF` | Cobalt: illustration shapes, answer icons |
| sunflower | `#FFB511` | Marigold: moon, light, the marigold flower |
| paper | `#FCF1E6` | Page background: a peach cream, between marigold and pink |
| paper-raised | `#FEF9F5` | Slabs laid on the paper: answer cards, the plate under a floating flower |
| track | `#EDE1D1` | Empty bars, upcoming progress segments, chips |
| line | `#E2D5C2` | Dividers, the paper-thickness edge of a slab |
| pill-line | `#A8977A` | Small pill borders |
| pink-tint | `#FFD9E6` | CUD Care block, selected answer background |
| sun-tint | `#FFE9B0` | Booth ticket |
| ink-soft | `#46507A` | Secondary text, dates, descriptions |
| ink-muted | `#565F82` | Footer text |
| note-pink | `#B0155F` | Handwritten notes, link hover |
| white | `#FFFFFF` | Text on navy |

- riso-pink and riso-blue are shape colors and never body text.
- Text on pink-tint and sun-tint is always ink. Text on the navy water is paper-coloured.
- **No gradients, glassmorphism or drop shadows, with two exceptions, both soft and both quiet:** (1) a slab (answer card, label pill) sits on the paper with a thin edge and a soft shadow, like paper on paper; (2) *light* is allowed where a festival has light, which is a soft pool under a floating flower and around the moon, always in `--fest-light`/`--fest-glow`. Nothing else glows.
- **Grain, not noise:** the paper has a near-invisible fibre, and solid inks carry sparse flecks of bare paper, like an uneven print. Both are small seamless tiles in `public/textures/` made by `npm run textures` (never a live filter). Grain never sits behind text, and is off for print and forced-colours.
- A festival may change only its scene colours (section 8). Ink, paper and text colours are the same for every festival.

## 5. Visual system: typography

Fallback stack for every font: `'Noto Sans Thai', 'Leelawadee UI', Thonburi, sans-serif`.

| Role | Font | Size / line-height / weight |
|---|---|---|
| Wordmark | Mitr | 15 / normal / 500 |
| Home headline | Mitr | 42 / 1.3 / 600 |
| Question headline | Mitr | 32 / 1.35 / 600 |
| Result headline | Mitr | 36 / 1.3 / 600 |
| Booth flower name | Mitr | 64 / 1.2 / 600 |
| Section heading | Mitr | 24–26 / 1.3 / 500 |
| Small block heading | Mitr | 19–21 / 1.4–1.5 / 500 |
| Primary button label | Mitr | 20 / 500 |
| Progress counter | Mitr | 15 / 500 |
| Body | IBM Plex Sans Thai Looped | 16–17 / 1.6–1.65 / 400 |
| Answer label | IBM Plex Sans Thai Looped | 17 / 500 |
| Suggestion title | IBM Plex Sans Thai Looped | 17 / 1.5 / 600 |
| Secondary text | IBM Plex Sans Thai Looped | 15 / 1.6 / 400 |
| Small text, dates, pills | IBM Plex Sans Thai Looped | 14 / 1.5 |
| Footer | IBM Plex Sans Thai Looped | 13 / 1.6 |
| Handwritten note | Itim | 17–20 / 1.5, color note-pink |

- Headings use Mitr. Body uses the looped Thai face, which is easier for younger students to read.
- At most **one** Itim note per screen.
- Never letter-space Thai. Never go below line-height 1.3 on Thai headings or 1.6 on body.
- No all-caps labels. No single coloured or italic word inside a headline.
- Everything is left-aligned except button labels and a text link sitting under a button.

## 6. Visual system: layout, shape, illustration

**Layout**
- Design width 390px, side padding 24px, top padding 16–20px.
- On screens wider than 480px, center one column at max-width 440px on the same paper background. There is no separate desktop layout for students. (Admin is different — see section 11.)
- Vertical rhythm: illustration → headline 12–20px, headline → body 10–12px, body → primary button 24px, between sections 36–44px.
- The main action sits at the bottom of the screen; the home footer is pinned to the bottom.
- Bottom padding uses `max(32px, env(safe-area-inset-bottom))`.

**Shape — the one-sharp-corner rule.** Large rounded elements get three round corners and one tight corner, like a speech bubble, and which corner is tight varies:
- Primary button `20px 20px 20px 6px`
- Secondary button `20px 20px 6px 20px`
- CUD Care block on home `26px 26px 8px 26px`
- CUD Care block on result `8px 26px 26px 26px`
- Answer cards keep an even 18px radius. Pills are fully round.
- Cards are used **only** for answer choices. Everything else is open sections, dividers, pills, tinted blocks, and illustrations.

**Illustration.** All illustrations and icons are inline SVG. No emoji anywhere, no stock photos, no 3D. (If the council later insists on emoji, at most one per screen inside an answer choice, and the screen must still read correctly without it.)
- **Ink overlap:** every fill uses `mix-blend-mode: multiply`, so overlaps make a third colour — pink over blue is purple, pink over yellow is orange. Two or three inks per illustration, maximum.
- **Cut paper:** a shape is a piece of coloured paper laid on the page, with a soft edge of shadow beneath it (its thickness) and sparse flecks of bare paper in the ink. Shapes are hand-cut and irregular, not perfect. See `components/illustrations/paper.tsx`.
- **Hand strokes:** ink, `fill: none`, round caps and joins, `stroke-width: 2.5` for main lines and `1.5` for thin ones. The wavy water line is the base identity's.
- **Dotted ring:** `stroke-dasharray: 1 7`, 2px wide.
- **Retired, on purpose:** the thin offset outline ("misregistration"), halftone dots and "+" sparkles. They made the design read as a tech poster. `npm run check:theme` fails if halftone or crosshair marks return.
- Every screen's illustration has a different composition. Nothing is reused verbatim.

Per screen:
- **Home (342×230):** a large pink organic blob centre-left; a blue circle (r≈60) overlapping its bottom-right; one long wavy ink line crossing bottom-left to upper-right. Cut paper with speckle; nothing else.
- **Result (342×180), a low battery:** a blue organic blob behind the left; a pink rounded-square charge level filling about a third; the navy battery outline (rounded rectangle r18 plus a small cap) offset from the fills; two short strokes top-right.
- **Booth (342×240), a marigold:** an outer ring of 12 overlapping yellow petals; an inner ring of 8 pink petals at 55% opacity multiplying to orange; three ink dots in the centre; a dotted ring around the flower; a hand-drawn stem with a blue leaf. Plus a 200px yellow moon sitting partly off the top-right corner of the screen, its paper edge just below it.
- **Wordmark (28×20):** a pink and a blue circle (r8) overlapping, multiplied.
- **Home festival icon (64×64):** a yellow moon above a wavy ink water line. It belongs to the festival's pack (`components/festival/`).
- **Answer icons (32×32):** moon phases — full, half, crescent, and an empty circle with a wavy line. Blue fill, thin offset ink outline.
- **Line icons:** back chevron, speech bubble with three dots, location pin. Ink strokes only.

## 7. Components

- **Wordmark header:** the two-circle mark, 10px gap, then "CUD Mental Health Week".
- **Primary button:** full width, 60px tall, ink fill, white text, Mitr 20/500, one-sharp-corner radius, no icon, no arrow. Set the text colour inline so link hover styles can never make it unreadable.
- **Secondary button:** 56px, transparent, 2px ink border, ink text, Mitr 19/500.
- **Pill link:** 46px, 2px ink border, fully round, 20–22px horizontal padding, left-aligned rather than full width.
- **Text link:** ink, underlined, at least 44px tall, centred when it sits under a button.
- **Progress row:** a 44×44 back-chevron button with `aria-label`; 8 segments 8px tall, 4px radius, 5px gaps, filling the width — done segments ink, current riso-pink, upcoming track; counter "3/8" on the right.
- **Answer card:** a real `<button>` with `aria-pressed`. At least 68px tall, 18px radius, 14/18px padding, 14px gap; 32px icon left, label, check badge right when selected. Unselected: a slab of paper-raised on the paper (thin line-coloured edge below it and a soft shadow, no border). Selected: pink-tint with a 2px ink ring (drawn on a pseudo-element and faded by opacity, so no shadow is ever animated) and a 24px ink circle holding a white check. Stack with 12px gaps.
- **Topic pills (result):** 36px, fully round; strongest topic filled ink with white text, second topic 2px ink outline.
- **Suggestion rows:** not cards. 1.5px line-coloured top border on each, plus a bottom border on the last; 16px vertical padding; an 18px riso marker on the left that differs per row (pink circle, blue rounded rectangle, pink crescent with outline); title 17/600 above description 15/1.6 ink-soft. Never numbered — they are not steps.
- **CUD Care block:** pink-tint, 20px padding, one-sharp-corner radius; a 36px speech-bubble icon on the home version.
- **Festival section (home):** a small hand-drawn wave (the base's water line) on top instead of a border, 24px top padding; Itim note above an H2 with the festival icon right; body; date placeholder in ink-soft; a "เล่นเลย" pill link; then a row of "บูธถัดไป" plus small filled chips (track colour, no border).
- **Booth ticket:** sun-tint, 2px **dashed** ink border, 22px radius, 20px padding; heading, one body line, pin icon with location and date.
- **Booth label pill:** a slab (paper-raised, soft shadow, no border), fully round, 4/14px padding, 14/600.

## 8. Screens and copy

### หน้าแรก (Home)
1. Wordmark header.
2. Home illustration.
3. H1 **วันนี้ใจเป็นยังไงบ้าง?**
4. Body (ink-soft): แวะมาเช็กอินกับตัวเองสักนิด ใช้เวลาแป๊บเดียว
5. Primary button **เช็กอินความรู้สึก**
6. Festival section: Itim ตอนนี้ที่โรงอาหาร / H2 บูธลอยกระทง / ตอบคำถามสั้น ๆ แล้วเอาผลไปรับดอกไม้มาแต่งกระทงที่บูธ / [วันที่จัดบูธ] / pill เล่นเลย / row บูธถัดไป with pills คริสต์มาส and ตรุษจีน & วาเลนไทน์
7. CUD Care block: อยากคุยกับใครสักคน? / CUD Care พร้อมรับฟังนะ / link ดูช่องทางติดต่อ (`#cud-care` placeholder)
8. One small ink-soft line about data — exact wording in section 12.
9. Footer pinned to the bottom: โปรเจกต์ของสภานักเรียน CUD

Keep the homepage this short. No feature explanations, statistics, testimonials, or extra sections. The student came from a QR code; get them into the experience.

### คำถาม (Check-in, 8 questions, one per screen)
1. Progress row with the back chevron and the counter.
2. Itim note: เลือกอันที่ใกล้เคียงกับคุณที่สุด
3. H1, the question.
4. Four answer cards.
5. Bottom button (see the auto-advance rule in section 9).

Question 3 is written for you as the reference:
- **ช่วงนี้นอนหลับเป็นยังไงบ้าง?** — หลับสบายดี (full moon) / หลับบ้าง ไม่หลับบ้าง (half) / นอนดึกเพราะงานเยอะ (crescent) / นอนไม่ค่อยหลับ (empty circle with wavy line)

Draft the other 7 in the same voice across the topics เรียน, การพักผ่อน, เพื่อน, ครอบครัว, เวลาว่าง, ความกดดัน, and ความรู้สึกโดยรวม. Mark them clearly in `content/th/questions.ts` as drafts awaiting council review. Each choice carries `{ topic, weight: 0–3 }`.

### ผลเช็กอิน (Result)
1. Wordmark header with the Itim note **เสร็จแล้ว** on the right.
2. Battery illustration.
3. H1, the result state.
4. Body naming the two strongest topics.
5. Topic pills: primary filled, secondary outlined.
6. H2 **ลองดูอันนี้** and three suggestion rows.
7. CUD Care block (`id="cud-care"`): ถ้าอยากคุยกับใครสักคน CUD Care ก็พร้อมช่วยนะ + pill ดูช่องทางติดต่อ CUD Care
8. Primary button **กลับหน้าแรก**, with the text link เช็กอินอีกครั้ง below.

Reference result, for the answer set that produces it:
- Title: **ช่วงนี้ใช้พลังงานไปเยอะ**
- Body: จากคำตอบเมื่อกี้ เรื่องเรียนดูจะเด่นที่สุด และการพักผ่อนก็น่าจะมีส่วนเหมือนกัน
- Suggestions: แบ่งงานเป็นชิ้นเล็ก ๆ — ทำให้เสร็จทีละชิ้น ดีกว่ามองทุกอย่างพร้อมกันแล้วไม่รู้จะเริ่มตรงไหน / หาเวลาพักจริง ๆ สักช่วง — ปิดแชตกลุ่มงานไปก่อนสัก 15 นาทีก็ยังดี / ลองเข้านอนเร็วขึ้นอีกนิด — เริ่มจากคืนนี้คืนเดียวก่อนก็ได้

**How results are produced.** Sum the weights of the chosen answers, then pick a state by the share of the maximum: under 30% ช่วงนี้ค่อนข้างโอเค, 30–55% มีอะไรให้คิดอยู่บ้าง, 55–78% ช่วงนี้ใช้พลังงานไปเยอะ, above 78% ช่วงนี้น่าจะหนักอยู่เหมือนกัน. The two highest topic totals become primary and secondary, with ties broken by question order. Sentences and suggestions are picked from a prewritten, reviewed phrase library keyed by `state + primaryTopic + secondaryTopic`. Never call an AI model inside the product, and never generate result text at runtime.

### บูธลอยกระทง (Booth)
Three short festival questions, then the result:
1. Yellow moon behind the top-right corner.
2. Wordmark header.
3. Booth label pill: บูธลอยกระทง
4. Itim note: ดอกไม้ของคุณคือ
5. H1 at 64px: **ดาวเรือง**
6. Marigold illustration.
7. Body: สีสด ทนแดด อยู่ได้นาน (the closing "เหมือนคำตอบเมื่อกี้ของคุณเลย" was removed at the council's request)
8. Booth ticket: เอาหน้านี้ไปโชว์ที่บูธ / รับดอกดาวเรืองไปแต่งกระทงของคุณได้เลย / pin ที่โรงอาหาร [วันที่จัดบูธ]
9. Secondary button **กลับหน้าแรก**, with the link ลองเช็กอินความรู้สึกด้วยไหม? below.

Map the three answers deterministically onto four flowers. ดาวเรือง is written; leave the other three as placeholders for the council, since the booth can only hand out what it actually has.

### Festival themes and the admin switch

Only one festival is active at a time, and the admin panel chooses it. **Loy Krathong is the one that matters now** — it is the upcoming booth, it is the one in the reference screens, and it must be complete and polished. The other two are structure only.

- A festival is **a copy record plus a scene pack**. The copy record is in `content/th/booth.ts`: id, Thai name, quiz questions, result set, ticket copy. The pack is `components/festival/<id>/` (its small home icon and its scene) plus one token file, `app/festivals/<id>.css`, and one line in `components/festival/registry.tsx`. Nothing in the base changes to add one.
- **ลอยกระทง (build fully):** the night river (two layers of cut-paper water, a marigold moon on the horizon with its broken reflection), the moon icon, the marigold illustration, the flower results, and all copy from section 8. This is the default value of `active_festival`.
- **คริสต์มาส and ตรุษจีน & วาเลนไทน์ (stubs):** create the records with a Thai name, and leave questions, results, and scene empty with a clear `TODO: awaiting council content` comment. If one of these is selected while empty, the booth route shows the "no booth running" state and the homepage festival section falls back to the บูธถัดไป pills only.
- **`none`:** the booth route shows the closed state and the homepage hides the booth block, keeping only the บูธถัดไป row.
- **What a festival may change.** Its scene, drawn in reserved bands (the TV's bottom 30%, the kiosk's idle shore) and never behind text; the few colours the scene needs, and only these variables: `--accent`, `--fest-far`, `--fest-near`, `--fest-light`, `--fest-glow`, `--fest-on-water`; its small icon; and its copy and result set. **What never changes:** paper, text colours, typography and its sizes, radii, spacing, component shapes, motion timing, the wordmark, the CUD Care block, the layout skeleton, and reduced-motion behaviour. A festival must never introduce a new font, or snow or heart animations. (One exception, asked for by the council lead on 2026-12-07: the Christmas kiosk is a staged room of its own, drawn on a scaled 1180 × 820 stage rather than in the shared bands, with falling snow and snow students can brush off; see `components/festival/christmas/` and `app/booth/kiosk/ChristmasKiosk.tsx`. The snow stops under reduced motion.) Text sits on paper, or is paper-coloured on the navy water, so any future festival is legible by construction.
- **Where the festival appears.** On the home page (its small section), the booth pages, the kiosk's idle and result screens and the TV. **Never** on the private screens (`/checkin`, `/result`) or while a student is answering: those carry the base identity only. `data-festival` is set only on festival pages, and `npm run test:look` checks the private ones have none.
- `npm run check:theme` enforces all of this from the files: a festival file may set only the variables above, under its own `[data-festival]` selector; the base names no festival; contrast holds. Known gap: the booth screens still import the Loy Krathong quiz by name, because it is the only festival with content.
- Switching the theme must not touch past sessions. Old rows keep the festival they were recorded with.

### Error and empty states

Plain and short. No red alarm colours, warning triangles, or long apologies. Ink on paper, one small reused illustration, one button.
- Page not found: หน้านี้ไม่มีแล้ว / กลับไปหน้าแรกแล้วเริ่มใหม่ได้เลย + กลับหน้าแรก
- Refreshed mid check-in: เริ่มใหม่อีกรอบนะ คำตอบเมื่อกี้ไม่ได้เก็บไว้ + เริ่มเช็กอิน
- Booth page opened with no booth running: หน้านี้จะเปิดตอนมีบูธ / แล้วเจอกันที่โรงอาหาร [วันที่จัดบูธ]
- Slow connection: keep the layout and show at most กำลังโหลด… No skeletons on the student side.

## 9. Feel: motion and interaction

The site should feel fluid and quick, like a well-made app — not like a website showing off its animations. Motion exists to say "something changed because you touched it", plus exactly two moments of delight (the result reveal and the booth flower).

**Tokens**
- Durations: 90ms tap feedback, 140ms state colour change, 180ms check badge and collapse, 240ms question transition, 450ms one-time result reveal.
- Easing: `cubic-bezier(0.2, 0, 0, 1)` for nearly everything; `cubic-bezier(0.34, 1.4, 0.64, 1)` for the check badge's small overshoot.
- Animate `transform` and `opacity` only, plus cheap colour properties. Never animate width, height, top, or left. The progress segment fills with `scaleX` and `transform-origin: left`.
- Target a steady 60fps on a 2019 mid-range Android. No animated blur or box-shadow.

**Interactions**
- Tap feedback: every button scales to 0.98 on `:active` over 90ms. Set `touch-action: manipulation` and `-webkit-tap-highlight-color: transparent`, and make sure the visible `:active` state replaces what the tap highlight was doing.
- Answer selection: border and background cross-fade over 140ms; the check badge scales in from 0.6 with the overshoot easing over 180ms.
- **Auto-advance:** selecting an answer moves to the next question 250ms later. The bottom button is therefore only on the final question, labelled **มาดูผลกัน**. If the council prefers explicit confirmation instead, keep **ไปต่อ** on every question and drop auto-advance — do not do both at once.
- Question transition: the question block (note, headline, cards) slides 24px and fades over 240ms — forward moves left, back moves right. The progress row stays put and only its segments animate. Cards may stagger by 30ms each, with three steps maximum.
- Result reveal, once on arrival: the battery's pink level grows with `scaleX` over 450ms, while the headline, body, and pills fade up 12px over 200ms staggered by 60ms. Nothing loops or floats afterwards.
- Booth reveal, once: petals scale in from 0.7 with a 25ms stagger, about 400ms total, then stop.
- No entrance animation on first paint of the homepage, no parallax, no scroll-triggered reveals, no moving gradients, no floating blobs.
- Browser back always works and steps back one question; push a history entry per question.
- Client-side navigation only; no full page reloads between screens.
- Move focus to the new question heading on each change, so screen readers and keyboards follow.
- `prefers-reduced-motion: reduce` turns movement off and keeps colour changes under 100ms. No exceptions for the reveals.
- Optional: `navigator.vibrate(10)` on selection where supported. Never rely on it.

**Fidelity.** `reference/screens.html` is the ORIGINAL design and is kept as history: its layout, spacing, type and copy still stand, but its look (cool paper, offset outlines, halftones, sparkles, bordered cards) was replaced by the warm identity in section 4. The current look is shown in `reference/direction/`.
- The marigold's petal coordinates are deliberately a little uneven; do not tidy them into symmetry.
- Match every layout value: padding, gaps, radii, stroke widths, font sizes. If something has to change to fit a real question, change spacing before changing type or colour.
- Keep the one-sharp-corner variation. Do not normalise every radius to the same number, and do not make the illustrations symmetrical.

**Craft details that make it feel satisfying.** These are the difference between "fine" and "someone cared":
- Optical, not mathematical, alignment: an icon beside Thai text is centred on the text's visual middle, not its box. Round pills and circles usually need a pixel more top padding than the maths suggests.
- Stroke widths stay on the 2.5 / 1.5 system at every icon size. Never scale an SVG in a way that makes the strokes thinner.
- Hit areas extend past the visible shape where needed: a 24px chevron lives in a 44px target, and a text link keeps its 44px height without looking taller.
- Pressing something always shows a state within one frame: the scale, the colour, or the check badge. No dead taps.
- The check badge's slight overshoot is the single "bouncy" thing in the whole product. Nothing else overshoots.
- Colour transitions cross-fade both the border and the background together, so a selected card never flashes a mismatched edge.
- Text never shifts when a state changes. Reserve the check badge's space so the label does not reflow.
- Scroll is never hijacked, and the bottom button never covers content — pad the scroll container by the button's height.
- Thai wrapping is checked by hand on every screen at 390px, 360px, and 320px. Fix bad breaks with copy, not with `<br>`.

## 10. Copy voice

- Write the way a CUD student talks to a friend: short, plain, conversational. Some lines can be purely practical.
- Good: ไปต่อ / มาดูผลกัน / อีกนิดเดียว / อีกคำถามเดียว / เสร็จแล้ว / ขอบคุณที่แวะมา / จากคำตอบเมื่อกี้…
- Avoid wellness-app phrasing and its Thai translations: "take a moment to reconnect with yourself", "your wellbeing matters", "you are not alone on this journey".
- Avoid corporate UX words: assessment, insights, interventions, "results complete".
- Avoid personality-test titles like "The Resilient Mind" or "Emotional Explorer".
- No paragraph under every button, and not every sentence needs to be inspirational.
- Personalization must point at the actual answers. Too vague: จากคำตอบของคุณ เราเห็นว่าคุณมีหลายเรื่องที่ต้องรับมือ. Specific enough: จากคำตอบเมื่อกี้ เรื่องเรียนกับการพักผ่อนดูจะเป็นสองเรื่องที่เด่นที่สุด
- Campaign identity, not corporate and not official: the identity comes from the wordmark, the two-circle motif, festival context, and campaign wording. No school crest, no formal headers, no portal navigation.

## 11. Admin panel

One account, used by the student council to pull statistics for the school. Thai labels throughout.

**Access**
- **One account, set up in the browser.** The first time `/admin` is opened with no account, it shows a one-time setup form (a username, a password twice) and signs the new admin in. No terminal command and no configuration. The account is stored in the `setting` table as `admin_account` (a username and a password hash); the setup route refuses (409) the moment an account exists, and one `INSERT OR IGNORE` decides a race, so two simultaneous submissions cannot both win. The password can be changed from the panel (it asks for the current one, and signs out every other session). Forgotten: `npm run admin:reset` removes the account and the setup page returns.
- **On a live server (production) setup also needs a setup code**, so the first stranger to reach `/admin` after a deployment cannot claim the account. The code (`xxxx-xxxx`, no look-alike characters) is made the first time the setup page opens, printed in the server's log, and written to `data/admin-setup-code-<database>.txt`; it is deleted when setup is done. Wrong codes lock the setup for ten minutes. While developing (`npm run dev`) no code is asked for.
- The environment can still set the account instead (`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, made by `npm run admin:setup`); those win over a browser-made account and are then changed there, not in the panel. Without `SESSION_SECRET` (32+ characters) the cookie-signing secret is made once and kept in the database.
- Never store a plain password anywhere, including `.env.example`. **Built with Node's own scrypt** (`lib/auth.ts`) rather than argon2 or bcrypt: it is just as strong for this use, and needs no native module to compile on the school's server. The stored format is `scrypt.N.r.p.salt.hash` with **no `$`**, because a `$` in `.env.local` is read as a variable and silently corrupts the value. Passwords must be at least 10 characters and must not contain the username.
- With no account at all the panel is simply closed: there is no default password and nothing to guess.
- On success, set a signed, `httpOnly`, `SameSite=Lax` cookie signed with `SESSION_SECRET`, expiring in 8 hours (`Secure` whenever the request is HTTPS, including behind a proxy that says so). Logout clears it. The cookie carries a fingerprint of the password hash, so changing the password signs everyone out.
- After 5 failed attempts, lock the login for 10 minutes. There is one admin account, so key the counter to the account and keep it in the database, not in memory: memory does not persist across serverless calls, so an in-memory lockout would never trigger on Vercel.
- Every `/api/admin/*` route and `/admin` page checks the cookie server-side. `noindex` on all admin pages.

**Look.** Same palette and fonts, denser layout: 8px radii, 13–15px text, real tables, tight rows. One small riso accent in the header and nothing else. No big illustrations. The only motion is the 180ms collapse and expand.

**Summary strip (top).** Total sessions, completed, completion rate, today's count, median time to complete, and the date range covered.

**Theme control (top of the panel, above the summary).** A single clear control showing which festival is live — ลอยกระทง / คริสต์มาส / ตรุษจีน & วาเลนไทน์ / ไม่มีบูธ — with the current one marked. Changing it asks for confirmation, writes `setting.active_festival`, and takes effect on the next student page load. If the chosen festival still has no content, show a plain warning beside it: ยังไม่มีเนื้อหาของบูธนี้ นักเรียนจะเห็นหน้า "ยังไม่มีบูธ". Only an authenticated admin can change it, and the change is never exposed through a public route.

**Events (กิจกรรม).** Where the council changes when and where each booth runs.
(Build note for phase 4: the student and booth pages are prerendered static
today. Once `getEvent()` reads the database they must render per request, or an
edit would not show until the next rebuild.)
One row per festival — ลอยกระทง, คริสต์มาส, ตรุษจีน & วาเลนไทน์ — each with a
start date, an end date, a time and a place, edited with plain date pickers and
text fields. Saving writes the `event` table and takes effect on the next page
load of the home screen, the kiosk, the TV and the booth ticket, all of which
read `getEvent()` in `lib/events.ts`. This is separate from the theme control:
changing a date does not switch which festival is live, and switching the live
festival does not touch any dates. Past sessions are never affected, because a
session records the festival it ran under and not its dates. An end date before
the start date is treated as a single day rather than rejected, so a typo can
never blank a public screen. Verified: changing the one source moves all four
screens.

**Charts.** Plain CSS bars built from divs, no chart library:
- sessions per day,
- result states,
- answer distribution per question, as horizontal bars with counts and percentages.

**Sessions list — grouped and collapsible.**
- Auto-grouping: group by day, newest first. If a day contains both modes, sub-group by mode. Group headers show the date, session count, and a one-line breakdown of result states. Today is expanded; older groups start collapsed.
- A grouping switcher for วันที่ / โหมด / ผลลัพธ์ / เทศกาล.
- A collapsed session row shows: time, mode chip, result state, primary and secondary topic, duration, and whether it was completed.
- Expanding a row reveals a small table of question → chosen answer in order, plus the short session id with a copy button.
- Filters for date range, mode, and completion status, plus a search box for session id. Buttons to expand or collapse everything.
- Each row is a real `<button>` for the toggle, with `aria-expanded` and `aria-controls`. Enter and Space work.
- Pressing "เช็กอินอีกครั้ง" produces a separate row, never an edit of the previous one. Unfinished sessions stay visible, marked ยังไม่จบ, because drop-off is useful information.

**Booth account (added after the project document was reviewed).**

The booth runs on two devices, neither of them a student's phone: a **kiosk**
(`/booth/kiosk`, landscape iPad or laptop) that students tap to answer, and a
**TV display** (`/booth/display`) cast to a screen showing live counts and a
river of everyone's flowers. Both are staff-operated fixtures, so both sit
behind a second account, separate from the admin one.

- One booth account: `booth_username` and `booth_password_hash` in the `setting`
  table, so the council can change them without touching the server.
- The admin panel shows a **บัญชีบูธ** card: the current username, an editable
  field for it, and a button that generates a new password. The generated
  password is easy to type on an iPad (no ambiguous characters) and is shown
  **once**, at the moment it is generated. It is stored only as a hash, so
  nobody can read it back later — not even an admin. Forgotten means reset, not
  recovered. This keeps §12's rule that no plain password is ever stored.
- The booth cookie is separate from the admin cookie and grants **only**
  `/booth/kiosk` and `/booth/display`. A booth device can never reach `/admin`
  or any `/api/admin/*` route. It is sent only under `/booth`, and it lasts 12
  hours, so one login covers a booth day without a staff member re-entering it
  mid-service. Its login page is `/booth/login`, with its own five-tries lockout.
  Generating a new password signs out every booth device (their cookies are tied to
  the old password). An admin can open the kiosk and TV without the booth login.
- **Until the admin has generated a booth password, the kiosk and TV are open**, so a
  fresh install works at once; the panel shows a warning while they are.
- The kiosk writes sessions exactly as the phone does — anonymous, no student
  login, nothing that ties a flower to a person (§12). The TV shows counts and
  flowers only, never anything traceable, because it is a screen in a room full
  of people.
- The kiosk auto-resets to its idle screen 45 seconds after a result (any touch
  restarts the count), so a student who walks off does not leave their answer up for
  the next person.

**Booth screens: look and motion.** The kiosk and TV follow the phone's riso-zine
language but are their own compositions (the TV is a night scene read in a glance;
see "Booth TV at a glance" in the decisions table), sized in `vh` so they fill an iPad or a
projector alike. The kiosk quiz is two columns — the question and a per-question
illustration on the left, big answers on the right — and the result is a poster:
the flower blooms in on a paper-cut disc, then the name, a description, a wish,
the ticket to show staff, and what to do next. Idle motion is deliberate here
and only here: section 9 keeps the *phone* still because there motion must mean
"you touched something", but a wall display that never changes reads as frozen.
All motion is transform, opacity or clip-path, and stops under
`prefers-reduced-motion`. The TV's river is one composited layer that slides, so
it is painted once rather than every frame — which matters on a low-end stick.

**Export and cleanup**
- Export two CSVs honouring the current filters: one row per session, and one row per answer. UTF-8 with a BOM so Excel opens Thai correctly. Filenames include the date.
- Delete a single session, and a "ลบข้อมูลทั้งหมด" action that requires typing a confirmation word. The council should wipe the data once the school report is done.

## 12. Privacy, security, hosting

At this scale, most of the safety comes from what is not collected. Storing sessions for the school report is fine — but only anonymously, and only if the site says so.

- **Anonymous by construction.** No name, student ID, class, email, phone, photo, or free text. No student login. Two students' sessions are indistinguishable except by time and answers.
- Because answers are now stored, **do not write "ไม่เก็บคำตอบ" anywhere.** Put one small ink-soft line on the home screen instead: ไม่ต้องใส่ชื่อ คำตอบจะถูกเก็บแบบไม่ระบุตัวตน เพื่อสรุปภาพรวมของกิจกรรม
- Admin sees aggregates and anonymous sessions. Never build a way to trace a session back to a person, and never add device fingerprinting to "improve" grouping.
- Serve over HTTPS, including the QR code URL. Point the QR at the school domain directly, never a third-party shortener that someone could re-point later.
- Self-host the fonts. No analytics, ad scripts, chat widgets, heatmaps, or tracking pixels of any kind. This is a mental health page.
- No API keys or secrets in client code. `.env` is git-ignored; commit only `.env.example`.
- Headers to ask school IT for (or set in `next.config`): `Content-Security-Policy` allowing only self, `img-src 'self' data:`, `frame-ancestors 'none'`, `base-uri 'self'`; plus `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`.
- Parameterised SQL everywhere (bound parameters through the database client, never string-built queries). Validate every input against the known question and choice ids.
- Back up the SQLite file before the event and after each booth day. It is one file; copying it is the whole backup plan.
- Booth mode runs on trust — staff just look at the screen. Do not build codes, tokens, or anti-cheat for 30 students.
- **Safety, which matters more here than security:** the site never diagnoses anyone and never tells a student they are fine. Every result keeps a visible route to CUD Care. Do not add a free-text box in this version, because someone would have to be responsible for reading whatever a student writes in it.

## 13. Accessibility

- `lang="th"` on the document.
- Every tap target is at least 44×44px.
- Text contrast at least 4.5:1. The palette already meets this, so do not lighten grey text.
- Real `<button>` and `<a href>` elements. Icon-only buttons get `aria-label`; decorative SVGs get `aria-hidden="true"`.
- Focus style: `outline: 3px solid #FF48B0; outline-offset: 3px`.
- The whole check-in is usable by keyboard, and focus is never trapped or lost during a transition.

## 14. Build order

1. **Scaffold:** Next.js, TypeScript, fonts self-hosted, `globals.css` with the tokens, empty content files. Verify the fonts render Thai correctly before anything else.
2. **Static screens:** home, one question, result, booth result — rebuilt from `reference/screens.html` with exact copy, spacing, and inline SVG. No state yet. Compare side by side at 390px before moving on.
3. **Flow and motion:** the 8-question flow, auto-advance, transitions, deterministic scoring, the phrase library, and both reveals. Check `prefers-reduced-motion`.
4. **Persistence:** SQLite, the settings table seeded with `loykrathong`, the three student API routes, background non-blocking writes, server-side recomputation of the result.
5. **Admin:** login, session guard, theme control, the grouped and collapsible list, summary strip, CSS bar charts, filters, CSV export, delete.
6. **Polish:** the craft list in section 9, accessibility pass, headers, an old-phone check, `.env.example`, and a short README covering how to run it, switch the theme, back it up, and wipe the data.

## 15. Do not

- Emoji, glassmorphism, or gradients and glow beyond the two quiet exceptions in section 4 (the paper slab's shadow, and a festival's light).
- Crosshair "+" marks, halftone dots, or thin offset outlines: they made it read as a tech poster.
- Grain behind text, or heavy grain anywhere. It should be almost invisible.
- A card around every paragraph, or identical cards repeated down a page.
- All-caps eyebrow labels, "→" inside buttons, or 01/02/03 numbering on things that are not steps.
- Inter, Roboto, Arial, or Kanit as the main font. No terracotta, no dark-and-neon.
- Long landing pages, onboarding carousels, splash screens, or an animated intro.
- Names, student IDs, logins for students, or any identifying field.
- Analytics, third-party widgets, or an LLM call inside the product.
- Accounts, codes, or tokens for the booth.
- Invented statistics, phone numbers, or dates. Use the placeholders.

## 16. Final check

For every screen, ask: **"Would a CUD student believe another student designed and wrote this?"** If it sounds like an AI wellness app, rewrite it.

Also confirm:
- Each screen sits beside `reference/screens.html` and matches it — same colours, spacing, and illustrations.
- The site still looks good with every illustration removed.
- Every Thai line wraps cleanly at 390px, 360px, and 320px.
- The main action on each screen is reachable with one thumb.
- Tapping an answer feels instant, and nothing on the student side ever waits for the server.
- Turning on reduced motion leaves the site fully usable.
- A fresh session appears in the admin panel within one refresh, in the right group, tagged with the festival that was live.
- Switching the theme in admin changes only the accent, the festival icon, the booth illustration, and the booth copy.

---

## Decisions taken during the build

Recorded here so they are not re-litigated later.

| Question | Decision | Date |
|---|---|---|
| Hosting (§2 check) | **Vercel + GitHub first; a school server on the school domain is likely later** (the council put it at high chance). So everything must run in both places — see *Hosting* below. It rules out `better-sqlite3` and in-memory state. | 2026-09-19 |
| Node runtime | **22 LTS.** Node 20 is past end-of-life. Vercel and any school server should both run 22 or newer. | 2026-09-19 |
| Auto-advance vs ไปต่อ (§9) | **Auto-advance.** Bottom button appears only on Q8, labelled มาดูผลกัน. | 2026-09-19 |
| Devices | iPhone **and iPad** Safari must both look good — added to §6's layout rule. | 2026-09-19 |
| Booth devices | **Two**, not one: a kiosk for answering and a TV for live visualisation. Both landscape, both behind a booth account. See §11. | 2026-09-19 |
| Booth password | Set and reset from the admin panel, stored hashed, shown once on generation. | 2026-09-19 |
| Loy Krathong flowers | Six, given by the council: ดอกบัว ดอกรัก ดอกบานไม่รู้โรย ดาวเรือง กล้วยไม้ จำปี. **Names may still change.** ("จำไป" in the original message was confirmed a typo for จำปี.) | 2026-09-19 |
| Booth dates | Loy Krathong is **19–20 พ.ย. 2569** — the schedule section of the project document, which the council confirmed as "probably" right. The Gantt table's 19–24 พ.ย. is dropped. Dates are **editable later in the admin panel's Events section**, so a wrong guess is a two-minute fix, not a deploy. | 2026-09-19 |
| Booth quiz style | Easy to answer but telling: concrete things a student DOES (their morning, their money, an evening invitation), never how they feel, with two or three short answers and none better than another. Answer pictures are neutral shapes, not the check-in's full-to-empty moons, which read as better-to-worse. Every question can be undone with a back button, and a tapped answer stays highlighted for a beat so a tap always visibly lands. | 2026-09-19 |
| Booth result | A moment, not a label: the flower blooms in, with a wish from the flower, the ticket to show staff, and what to do next at the booth. Reset is 45 seconds, restarted by any touch, so nobody is cut off mid-read. | 2026-09-19 |
| Booth scoring | The quiz measures two real things — **energy** (calm / in between / lively, from two questions added) and **heart** (looks after self / others, from one) — and each flower is one cell of the 3x2 grid, so its description is earned. Exactly 3 of 18 answer sets per flower (16.7%), all three questions matter, no tie-break. Two earlier schemes were rejected after enumerating every answer set: plurality (62.5% decided by question 1 alone; two flowers at 6%, which matters because the booth hands out physical flowers) and sum-modulo-six (balanced, but arithmetic, so the result claiming to be "like your answers" was a small fib). `npm run check:booth` re-verifies all of this. | 2026-09-19 |
| Persistence (phase 4) | Built on `@libsql/client`: one `DATABASE_URL`, a `file:` path on a school server or a hosted URL on Vercel, same code and schema. Every server rule is in `lib/session.ts` and tested against a scratch database: answers must exist in the content, results are always recomputed from the stored answers, finished sessions are immutable, and completing twice returns the first result because the phone retries once. Nothing waits on the network — proven by blocking the API entirely and checking a student still gets their result with no error shown. The TV polls every 5 seconds (`router.refresh`), not WebSockets, so it works on Vercel. `?demo=1` shows invented TV numbers, outside production only. Device is a width bucket: under 700 mobile, under 1280 tablet (every iPad, either way up), else desktop. | 2026-09-19 |
| TV new-flower moment | When a result arrives, the busy dashboard steps back: a plain paper screen fades in with ONE flower blooming in its own colour, its name and a single thin ring, then clears (5.5s, or 3.2s each when several are waiting; at most 3 queued). Deliberately restrained, since the screen is mostly background in a room: the flower is the only saturated colour. Anonymous: a flower and nothing about who got it. The TV polls, so it detects arrivals as the total rising; a page load never replays the day, and deleted sessions celebrate nothing (tested). `?demo=1` pretends one arrives every 12s for design review. | 2026-09-19 |
| Admin set up in the browser | Needing `npm run admin:setup` to open the admin was friction, so the admin is now made in the browser on first visit (no command, no configuration). Because the panel is then claimable by whoever reaches it first, a live server also asks for a **setup code** that only someone with access to the machine can read (its log, or a file next to the database); on a developer's own computer no code is asked. Wrong codes lock the setup for ten minutes; the setup refuses once an account exists, and a simultaneous race has exactly one winner. The signing secret is made once and stored, so nothing needs configuring, and a server restart does not sign anyone out. The environment (`ADMIN_*`) still works and wins, for a server that prefers it. The password is changed in the panel, and forgotten passwords are recovered with `npm run admin:reset`. Tested by `test:auth` and `test:setup:e2e` (which was checked by disabling the code requirement on purpose and watching it fail). | 2026-09-21 |
| Admin panel and booth login | Built as the brief describes, with these decisions. **scrypt** (Node built-in) for password hashes, in a `$`-free format, instead of argon2/bcrypt: no native module for the school server to compile. **Lockout** is 5 wrong tries then 10 minutes, per account, stored in an `auth_lock` table (no address, nothing identifying) so it survives restarts and works on serverless. **CSRF**: SameSite=Lax cookies plus an Origin / Sec-Fetch-Site check on every change. **Booth screens are open until the admin makes a booth password** (the panel warns), so a fresh install works; after that they need the booth login, and regenerating the password signs out every booth device. **Security headers** (a content security policy allowing only this site, nosniff, no-referrer, no framing) are sent by the app itself, not left to the proxy. Days in the panel are Thailand days. Exports are UTF-8 with a BOM and defuse spreadsheet formulas. The wipe keeps settings, dates and accounts. A safe backup is `npm run db:backup` (SQLite `VACUUM INTO`), because copying a live database file can catch it mid-write. Tested by `test:auth`, `test:admin` and `test:admin:e2e`, which starts its own server and database and was checked by removing a guard on purpose and watching it fail. | 2026-09-20 |
| Warm identity + festival layer | The build read as a tech conference (cool grey-white paper, crosshairs, halftone dots, thin-bordered white cards). Replaced by a **base identity** (peach-cream paper `#FCF1E6`, the four inks unchanged, hand-cut shapes with a soft paper edge and ink speckle, slab cards, a faint paper fibre) that belongs to Mental Health Week, and a swappable **festival layer** that adds only a scene. Loy Krathong is a night river: cut-paper water, a marigold moon, and each result floating as a lit flower on a cream plate. Ink on paper by day, light on water by night. The TV keeps its reading on paper (top 70%) and puts the dark water in the bottom 30%, because a bright canteen washes out a fully dark screen. Personal mode (check-in, result) gets the base only. Paper chosen from four options by measurement and eye: a hue between marigold and pink so the marigold stays distinct. Grain is two pre-rendered tiles, tuned down from a first pass that read as static. Enforced by `check:theme` and `test:look`. | 2026-09-20 |
| TV river depth | Past five or six, a river of identical flowers is a crowd. So it has depth: the newest flower is full size and each older one is a little smaller, sits slightly higher on the water and is a touch fainter, down to about 40% size for the oldest of the 11 shown. The eye rests on the latest and the rest drift away (ปล่อยวาง). The first few barely taper, so an early booth still looks generous. Rule in `lib/river.ts`, tested. | 2026-09-19 |
| Booth screens | Riso illustration on every booth screen (idle, each question, result, TV), where they were plain white cards. The TV bars take their flower's own colour. Both devices have gentle idle motion — the kiosk's flower sways and its petals breathe, its button sends out a ring; the TV's river drifts, its water moves, its flowers bob — because a screen that never changes reads as broken from across a canteen. Everything stops under reduced motion (verified: zero running animations). | 2026-09-19 |
| Redesign direction (**approved**) | The student side felt clinical: Home opened with a question about your mental state, and the check-in was a graded questionnaire ending in a severity label. The student side becomes **one seasonal place the student is in from the first frame**, with the activities as touchable objects in it: VENT (AI), MBTI (a shared axis engine with the booth flower quiz), and CUD Care. Scope for Loy Krathong: the new Home, MBTI and VENT. Full reasoning: `docs/redesign-plan.md`. | 2026-09-26 |
| Statistics (**corrected**) | §11's "the statistics the school needs for its report" overstated it. The only requirement is anonymous statistics of what students answered. The check-in is therefore not needed for reporting. | 2026-09-26 |
| User Mode look (**decided by the council lead**) | The student pages are **Mental Health Week's own look, never a festival's**: a light pink sky with soft, drifting "hearts" (blobs), from the approved home design (`components/landing`, `components/checkup`). Only the booth screens (kiosk, TV, the phone booth page) wear Loy Krathong, Christmas or CNY. The older check-in and its result take the same look through `components/heart/HeartTheme`, which only redefines the base tokens, so the booth, which shares those components, is untouched. The check-in's full→empty moon icons were dropped: they read as a gauge of how bad things are. Home asks one light thing first ("อยากรู้ไหม ใจตอนนี้เป็นยังไง" → the 2-step check-up), and content stays light: everyday questions, not deep ones. `test:look` enforces the no-festival rule on every User Mode page. A Loy Krathong-themed Home was mocked up and rejected ("it's a mental health experience, not a Loy Krathong one"). | 2026-09-26 |
| VENT, MBTI panel, lighter check-up (**built, VENT awaiting sign-off**) | **VENT** (`/vent`, `components/vent`, `lib/vent`) works as a conversation, not one turn, but not as a chat app: a heart that listens, each answer opening with the student's own words it heard (checked to be their real words), lines arriving one by one on the sky. Capped at 12 messages. Nothing is stored or logged: the conversation lives only in the page; the server keeps a per-minute count for a 60-a-minute ceiling (`vent_tick`) and nothing else; failures are logged by error name only (`test:vent` proves it, and was checked by breaking it on purpose). A deterministic safety list runs before the AI; a match, or the AI's own `urgent`, shows reviewed words with CUD Care, 1323 and 1669 instead of the AI. The AI itself is not connected yet: `VENT_PROVIDER` picks it (`mock` while developing, labelled as a test; `none` in production until a real one is added). **Before students use it: CUD Care approves the safety copy and list, the real contact channels, and the provider's data terms.** **Home**: the "บนเว็บนี้ ทำได้ตลอด" list is gone; MBTI and VENT are panels of their own (MBTI's page is still "coming soon"). **Check-up**: the breathing exercise is gone; each of the 9 hearts has its own short message (drafts); a heavy heart is offered VENT instead of a sudden CUD Care block, and CUD Care stays as a quiet link on every result. | 2026-09-26 |
| Scroll-driven home, sharper check-up, warm tone (**built**) | The home is read by scrolling: under the first screen the check-up's heart is pinned while four lines go by ("ใจเราเปลี่ยนสีได้ทุกวัน" … "ลองถามดูไหม?"), it grows and tries on colours, and reaching the end starts the first question; the pinned stretch then folds away without the page moving. A small "ถามใจเลย" link does the same for a keyboard or a hurry; /checkup keeps its button. Later sections rise in as they are reached. The captions say what the student gets ("ตอบ 2 คำถาม แล้วรู้ว่าวันนี้ใจเธอสีอะไร และมีเรื่องน่ารู้อะไรซ่อนอยู่"), never "ไม่มีถูกผิด". Questions are asked through things students know (a phone battery, a school bag). The result adds a mood map (where the heart landed) and a "รู้ไหม" fact per heart, each from a named study (drafts; keep them to what the study found). **Tone:** a slight apricot warmth over the User Mode sky, switchable: `DEFAULT_TONE` in `lib/tone.ts` is the revert, `?tone=normal|warm` previews per tab. Booth screens are never warmed. Next: per-situation or AI-written messages, using the same `message`/`fact` shape. | 2026-09-26 |
| Home as a full scroll story (**built, then set aside**: kept on the local branch `experiment/scroll-story`; main has the sectioned home with a one-page scroll intro instead, see the next row) | The home is no longer sections on a page: one stage stays pinned for 12 screens of scrolling (`components/story/HomeStory`, timings and positions in `lib/story.ts`, words in `content/th/story.ts`). Everyone's hearts live on it and act out each chapter: they gather ("ทุกคนมีใจ"), spread onto the map of hearts with its axes, step aside while the student's own heart rises for the two questions (the page settles there with a gentle scroll snap; the result puts that heart on the map among everyone's), then travel on with it: words leave it and dissolve (VENT), the hearts split into E/I, S/N, T/F, J/P (MBTI), walk a path that draws itself past the three rounds (dates only, no spoilers), and gather into one glow (CUD Care). Everything moves from the scroll position; under reduced motion nothing moves by itself. /checkup keeps the standalone, button-led check-up. | 2026-09-26 |
| One-page scroll intro, then the home (**built**) | The full scroll story was too much: the home is back to its sections (the heart panel, MBTI and VENT panels, the rounds), with one page of scroll-driven intro in front (`components/landing/IntroStory`), asked the way a friend would: everyone's hearts at the edges and "ช่วงนี้ได้ดูแลใจตัวเองบ้างไหม?"; one screen of scrolling swaps the question for the check-up's own panel ("เช็กใจตอนนี้"), with the hearts gathering around it, so the invitation and the check-up are one screen in one visual language (a second line about checking phone batteries was dropped for this). The event part ("ให้ใจได้พักบ้าง", what every round has, the rounds) now follows the MBTI and VENT panels. An earlier, more poetic intro ("ทุกคนมีใจ…") read as corny and was replaced. Kept from the scroll round: the sharper questions, the mood map and "รู้ไหม" facts in /checkup, the warm/normal tone switch, and a caption with a purpose on the heart panel. | 2026-09-26 |
| Review fixes, User Mode (**built**) | From a walkthrough review. Home: the question rises into the top half with the hearts gathered around it, and the check-up panel, at its full size in the page (not squeezed into the intro), scrolls up into the lower half (a first version squeezed both into one pinned screen and hearts ran over words; the hearts now move only along lines from the question and stop on a ring measured from its real size, so no overlap is possible, and an overlap audit of letters' ink and hearts across six screen sizes, itself checked by breaking the layout on purpose, finds none); "แตะที่ใจ" (it read as a live badge) is gone; the kicker sits above the hearts; "อยากไปต่อ" orders VENT, CUD Care (the human option), MBTI; the rounds' place and time are said once. Check-up: from the home's heart it opens on question 1 (`/checkup?start=1`); one back chevron (`components/heart/BackButton`, the check-in's) steps back in the check-up and leaves VENT; a faint handle shows before the first touch; a battery and a school bag fill with the answers and the heart grows with its charge; the 8-question check-in is offered as "อยากรู้ว่ามาจากเรื่องไหน?"; the dots around the heart are named in their own colours; the map's words sit around the colour and its dot stays inside. VENT: the student's words are a quoted note ("เธอเขียนว่า"), not a chat bubble; the heart keeps one colour (the check-up's, or the week's pink) instead of shifting unexplained. | 2026-09-27 |
| Booth hardware and purpose (**built**) | The booth has **one iPad, held by staff**, and **one TV**; the iPad is the only way to play at the booth. The booth is the quick, in-event part of the week and carries one idea: *looking okay and being okay are not the same thing, and both are normal*; the main site (`/`) is where students go later for the deeper questions. So: after the 3 flower questions the booth asks one **unscored honest question** ("ถ้ามีคนถามว่า 'โอเคไหม' ปกติคุณตอบว่า...": โอเคจริง / บอกว่าโอเค แต่จริง ๆ ไม่ค่อย / แล้วแต่ว่าใครถาม), stored as an anonymous choice id and never part of the flower (`check:booth` unchanged). Every result adds the flower's **other side** (`hidden`) and a warm **reply** to that answer, with the CUD Care line (§12). The TV's flower bars take turns with **awareness slides**: plain lines, sourced where they state a fact, and the guarded share "วันนี้ n ใน 10 คน บอกว่าโอเค ทั้งที่ไม่ค่อยโอเค", which leaves out the 5 newest results, needs 10 answers and is rounded to n in 10, so nobody can be linked to the number moving (`lib/booth-wall.ts`, tested). A **QR code to the main site** sits top right on the TV (clear of the moon) and on the kiosk result, from a hand-written encoder (`lib/qr.ts`, checked module for module against an independent library); `PUBLIC_SITE_URL` fixes its address. The kiosk result's button is "คนต่อไป" (45 s auto-reset kept); the idle screen has a staff stock line of today's flowers. Both screens keep themselves awake (Wake Lock), the kiosk blocks iPad gestures, and the TV never refreshes blind: it pings `/api/booth/ping` first, because a failed `router.refresh()` becomes a full page load that would leave a browser error page on the TV; its สด dot greys when stale. Staff checklist: `docs/booth-day.md`. All new copy is a draft for council review. | 2026-11-11 |
| Booth TV at a glance (**built**) | Most of the canteen gives the TV about one second while walking past, so it is now a **night scene with a hook**. A strip across the top never changes and is never covered: "คูปองลดไอศกรีม **10 บาทฟรี**" on one line (the council's wording, read as 10 baht off; the amount in marigold) beside an ice-cream cone in cut paper. Below it the **stats are the big part**, so the event looks alive: today's count on a moon (the river draws no moon of its own on the TV) and large flower bars, which take turns with the awareness slides; a new flower plays **inside the bars panel only**, so a glance at that moment still sees the reward. The QR card stands on the right in dark glass, white only behind the code. The sky uses the council's draft colours, and a few lanterns rise slowly behind everything. **Why dark:** a dark, saturated screen stands out from a light canteen wall where a cream one blends in. This makes the TV the one exception to "reading happens on paper" (§11 look): the festival file gains one scene variable, `--fest-sky` (`check:theme` allows it), and text on the sky is paper or marigold, never pink on navy for anything that must be read. Motion stays budgeted: the river drifts, the stars are still, and the amount gives one small pop every 10 s; all of it stops under reduced motion. **The reward is switchable:** `FestivalTheme.reward` holds the copy, and an admin card (คูปองของบูธ) turns it off when the coupons run out, after which the TV leads with the flower and the kiosk stops mentioning it (`reward_on` setting, tested). The kiosk now shares the TV's night (2026-11-12): the festival sky with paper and marigold text, while what is pressed stays bright, so answering is the obvious thing to do: the answers are big paper slabs with navy text (a tap turns one marigold), the start and "คนต่อไป" buttons are marigold, and the question's picture, the ticket and the QR card each sit on their own paper. Without the river at the bottom the sky is stretched so the screen ends in dusk pink, keeping the footer readable. It has a coupon tag on its idle screen and a coupon line on the ticket for staff. River band 30vh → 24vh. | 2026-11-11 |
| The poster's night (**built**) | 2026-11-14. The booth screens looked generated: a navy-to-magenta-to-orange "synthwave" sunset, glows and glass. They now take their world from the council's poster (ลอยทุกข์ ลอยสุข) and its art, which the council supplied: the poster's night blue (lifted a little for a noon canteen, where a near-black screen turns into a mirror), glitter swept in two ribbons and stars that twinkle, the full moon in its light, lanterns rising slowly, Wat Arun on the river's far bank, and on the kiosk's idle screen a lotus krathong afloat, whose candlelight (a rose-and-gold halo and a warm pool on the water) is the one warm accent. Water is the poster's periwinkle over deep blue. The festival layer gains two slots, `Sky` and `Hero`, and the river a far `bank`; the art lives in `components/festival/loykrathong/` (WebP), and each screen places the moon, lanterns and bank through CSS variables, so the art never knows the layout. Contrast on every stop of the sky: paper ≥ 8.6:1, marigold ≥ 5.4:1, pink notes ≥ 6:1. All motion is transform or opacity and stops under reduced motion (`test:look`). Also built the same day: the TV's count sits on the poster's moon (a `Moon` slot), and its lanterns are the festival's, rising from behind the stats in the gap between the hook and the QR card and gone before the header, so none passes behind a word or a number; the result hands the flower back set in a lotus krathong held out in two hands (an `Offering` slot; the flower alone when a festival has none), its candle flickering; and the heart is painted rather than glass: a pale petal body (cream to lilac-rose), a cream edge, faint petal veins and a warm light low inside, with no shine bubble, a softer glow and a navy shadow instead of a black one. Its behaviour (charge level and colour, droop, face) is unchanged. | 2026-11-14 |
| Booth recap for Instagram (**built**) | `/admin/recap` (admin only, linked from the export card) turns a booth day, or every day of a booth, into five Instagram cards in the TV's night look: the count on a moon with the typical play time and the busiest 10 minutes; the flowers (the top one big, all six as bars); the most chosen answer to each flower question; the honest question as "n ใน 10 คน" with ten dots, a normalising line and the CUD Care line (§12); and an invite to the main site with its QR code and the next booth's dates. Cards are drawn on a canvas in the browser at 1080×1920 (story) or 1080×1350 (post), so the image saved is the image seen, the browser shapes the Thai, and no library is added; "แชร์" opens the phone's share sheet (Instagram), "บันทึกรูป" downloads the PNG. Only anonymous totals of finished booth sessions are used (`lib/recap.ts`, tested). Because the honest-question card is public, it needs **20** answers (the TV needs 10) and is rounded to whole tenths; below that the card is left out and the page says why. A busiest time needs at least 3 in one slot. `?demo=1` shows invented numbers with a "ตัวอย่าง" watermark, never in production. All copy is a draft for council review (`content/th/recap.ts`). | 2026-11-12 |
| Booth quiz asks about the feeling (**built**, reverses the old "never how they FEEL" rule) | 2026-11-12, the council's decision. The booth no longer asks personality questions; it asks how the heart is right now, the same two things as the home's "ใจวันนี้" (`content/th/heart.ts`), so the booth introduces what the main site is built on and the home's questions can later be rebuilt from it. **Kiosk:** a glass jelly ♥ that you drag directly, sideways for both questions (one gesture to learn): the first fills it with glowing charge like a battery (pink → gold → mint, sloshing, bubbling, livelier when full; ใกล้หมด → เต็มหลอด); the second makes it heavy like a water balloon: its lower half droops, it sinks, spreads, dims and slows, pressing a darker shadow into the ground (โล่ง → หนักอึ้ง). (Stones dropping into it were tried first and read as stray circles.) It breathes, leans toward the finger, springs rather than jumps, and pops when it crosses into a new feeling; a ghost finger shows the gesture until it is touched, a line says what that much feels like, and "next" waits for a touch. The whole block takes the drag — the heart, the rail, or its yellow handle — all mapped to the rail. The heart has a face that shows the answer: sleepy eyes on an empty battery and wide ones on a full one, a smile when light, worried brows and a frown when heavy, rosy cheeks, a blink. Once made, the same heart (`components/booth/JellyHeart`) stays beside the later questions and pops on each tap, and the result shows it, exactly as made, in one panel (with the feeling's word and message) beside the flower in the other; the coupon arrives as a notification at the top instead of a line on a ticket. (A first version used a flat battery and bag over a slider; it read as icons, not something to touch.) While the bag is dragged a round badge shows the heart so far, in the home's mood colour. Then one tap on a 3×3 picture grid for what fills the head most (เรียน, เพื่อน, ที่บ้าน, ความรัก, การนอน, โซเชียล, อนาคต, ตัวเอง, ไม่มีอะไร), and the honest โอเคไหม. **Stored:** the third each drag ended in, as ordinary choice ids (`energy` low/mid/high, `weight` light/mid/heavy, `topic`), so the phone (taps), server, admin, CSV and recap read them like any question. **Flower:** the one "for" the feeling (`FEELING_FLOWERS`): สบาย ๆ→บานไม่รู้โรย, โอเคดี→จำปี, ใจฟู/ฟุ้ง ๆ→ดาวเรือง, เนือย ๆ/เหนื่อยใจ→ดอกรัก, เฉย ๆ→กล้วยไม้, หนัก ๆ/เครียด→ดอกบัว; the topic never changes it. The result shows the feeling's word and message, the flower and which heart it is for. **Trade-offs accepted:** answers can be read over a shoulder at the booth, and the TV still shows each new flower (the council chose to show flowers as before); flower counts now follow the room's mood and cannot be balanced in advance, so staff watch the stock line. `check:booth` now checks every flower is reachable and only energy and weight decide it. | 2026-11-12 |
| Rule reversals (**proposed, not yet in force**) | For the redesign to work, these rules would change. Until each is confirmed, the old rule stands. §8/§15 "never call an AI model": VENT calls one, server-side only, and stores nothing. §12 "no free-text box": VENT has one, and nothing typed in it is stored or logged; this **needs CUD Care's sign-off** together with the safety screen. §9 "no motion on Home": Home becomes a living scene (drifting hearts), and reduced motion still turns it all off. | 2026-09-26 |

## Hosting: Vercel first, school server likely later

The council will launch on Vercel from a GitHub repo and expects to move to the
school's own server and domain (high chance). Building for one and porting later
is where this project would get hurt, so build for both from phase 4:

- **Database.** `@libsql/client`, `DATABASE_URL` from the environment. Same
  schema and queries everywhere; only the URL changes (`file:./data/app.db` on
  the school server, `libsql://...` on Vercel). `better-sqlite3` cannot work on
  Vercel: its filesystem is read-only and wiped between deploys.
- **No state in memory.** Serverless calls can each be a new instance, so rate
  limits, lockouts and caches held in a variable silently do nothing there.
  Anything that must persist goes in the database.
- **The TV polls.** Every 4-5 seconds, a plain request. WebSockets and
  server-sent events are unreliable on serverless.
- **Per-request rendering.** Any page that reads the database (home, booth,
  kiosk, TV) must not be prerendered — see the note in the Events section.
- **Config in the environment only.** No absolute paths, no committed secrets.
  `.env*` is git-ignored except `.env.example`, and a `.db` file is never
  committed. Keep the GitHub repo private.
- **The QR code points at the school's domain from day one**, never at a
  `*.vercel.app` address. A printed QR code cannot be changed. If the school
  domain points at Vercel now and at the school server later, every code already
  on a poster keeps working. Do not print codes until that domain exists.
- **Moving later.** On the school server: Node 22, `npm run build`,
  `npm start` behind a reverse proxy with HTTPS. The admin CSV export is the
  portable copy of the data, and a `file:` database is a single file to copy.
- Vercel's free tier is for non-commercial use, which a school project is.
  Choose a region near Thailand (Singapore) for the fewest milliseconds.

## Event facts

From the approved project document (โครงการ CUD Mental Health Week), at
โรงเรียนสาธิตจุฬาลงกรณ์มหาวิทยาลัย ฝ่ายมัธยม. All three booths run
**11.10–12.50 น.** in **โถงโรงอาหาร**.

| Booth | Dates | Wellbeing theme |
|---|---|---|
| ลอยกระทง | 19–20 พ.ย. 2569 | การปล่อยวางความทุกข์ และการจัดการความรู้สึกเชิงลบ |
| คริสต์มาส | 8–9 ธ.ค. 2569 | การสร้างความหวังในชีวิต และการจัดการความรู้สึกเมื่อเกิดความผิดหวัง |
| ตรุษจีน & วาเลนไทน์ | 10–11 ก.พ. 2570 | การให้ความรู้สึกรัก และการปรับตัวให้เข้ากับทุกรูปแบบความสัมพันธ์ |

The document also names the booth quiz — **"คุณเป็นดอกไม้แบบไหน?"** — and lists
the Loy Krathong activities it belongs to: a mini-krathong zone, a post-it wall,
the flower quiz, แปะดอกไม้แทนความรู้สึก, and an origami workshop. The TV river of
flowers is built to mirror แปะดอกไม้แทนความรู้สึก on screen.

**Dates.** The document's schedule section and its Gantt table disagree. The
council confirmed Loy Krathong as **19–20 พ.ย.** (the schedule section), so that
is settled, and every date is editable later in the admin panel's Events
section. ตรุษจีน & วาเลนไทน์ is still unconfirmed, but no longer blocks
anything — it is a one-field edit when the council decides:

| Booth | Schedule section | Gantt table |
|---|---|---|
| ลอยกระทง | 19–20 พ.ย. 2569 | 19–24 พ.ย. 2569 |
| ตรุษจีน & วาเลนไทน์ | 10–11 ก.พ. 2570 | 10–12 ก.พ. 2570 |

## Still needed from the student council

- ตรุษจีน & วาเลนไทน์ dates: 10–11 or 10–12 ก.พ. (editable in the admin Events section, so not a blocker).
- CUD Care's real contact channels (the `#cud-care` link).
- **Review of the five drafted flower descriptions.** Only ดาวเรือง's line is
  written in this brief. The other five each rest on one true fact about the
  flower (the meaning of its name, its scent, how long it lasts) — check them.
- **A real illustration for each of the five other flowers.** Only the marigold
  is hand-drawn. The rest use a tinted rosette as an interim stand-in, which
  must not be mistaken for a lotus or an orchid.
- Review of the 7 drafted check-in questions and the 3 drafted booth questions (rewritten this pass to be easier to answer).
- **Which booth activities run on which day.** The result screen's "ต่อไปที่บูธ" lists three things named in the project document — the mini krathong zone, แปะดอกไม้แทนความรู้สึก, and the origami-lotus workshop. The document names them but not their days or how they run, so nothing more is claimed; confirm before students rely on it.
- Quiz content for the Christmas and ตรุษจีน & วาเลนไทน์ booths. Their
  activities are known from the project document, but no quiz or results exist.
