// 오늘(한국 시간) 해야 할 살림과 물 줄 식물을 고른다. docs/index.html의 nextDue·statusOf·plantInfo와 같은 규칙.
// 날짜는 1970-01-01부터 센 날 수로 다룬다 (1970-01-01은 목요일).

const BUILTIN = [
  { key: "vacuum", emoji: "🧹", name: "청소기 + 먼지털기", schedule: "wedwkd", weeks: 1 },
  { key: "bathroom", emoji: "🛁", name: "화장실 청소", weeks: 1 },
  { key: "induction", emoji: "🍳", name: "인덕션 청소", weeks: 1 },
  { key: "washer", emoji: "🧺", name: "세탁건조기 관리", weeks: 2 },
  { key: "dishwasher", emoji: "🍽️", name: "식세기 관리", weeks: 2 },
  { key: "food", emoji: "🥬", name: "음식물처리기 관리", weeks: 1 },
  { key: "roborock", emoji: "🤖", name: "로보락 관리", weeks: 2 },
];

const dayNum = (s: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : null;
};
const weekday = (d: number) => (d + 4) % 7; // 0=일 … 6=토
const satOfWeek = (d: number) => d + (5 - ((weekday(d) + 6) % 7)); // 월요일 시작 주의 토요일
const weekendDue = (d: number) => (weekday(d) === 0 || weekday(d) === 6 ? d : satOfWeek(d));

export function kstToday(now = Date.now()): number {
  return Math.floor((now + 9 * 3600_000) / 864e5);
}

type Doc = Record<string, unknown>;
export interface DueItem { emoji: string; name: string; overdue: number }

export function dueToday(docs: { id: string; data: unknown }[], today: number): DueItem[] {
  const chores: Record<string, Doc> = {}, plants: Doc[] = [];
  for (const { id, data } of docs) {
    if (!data || typeof data !== "object") continue;
    if (id.startsWith("chores-")) chores[id.slice(7)] = data as Doc;
    else if (id.startsWith("plants-")) plants.push(data as Doc);
  }
  const out: DueItem[] = [];
  const add = (emoji: string, name: string, due: number | null) => {
    if (due === null) return;
    const n = today - due;
    if (n >= 0) out.push({ emoji, name, overdue: n });
  };
  const lastOf = (c?: Doc) => { const h = c?.history; return Array.isArray(h) && typeof h[0] === "string" ? dayNum(h[0]) : null; };

  for (const def of BUILTIN) {
    const c = chores[def.key]; const last = lastOf(c);
    if (last === null) continue;
    const weeks = Number(c?.weeks) || def.weeks;
    let due: number | null = null;
    if (def.schedule === "wedwkd") { for (let i = 1; i <= 7; i++) if ([3, 6].includes(weekday(last + i))) { due = last + i; break; } }
    else due = weekendDue(last + 7 * weeks);
    add(def.emoji, def.name, due);
  }
  for (const c of Object.values(chores)) {
    if (!c.custom) continue;
    const last = lastOf(c); if (last === null) continue;
    add(String(c.emoji || "✨"), String(c.name || "새 살림"), weekendDue(last + 7 * (Number(c.weeks) || 1)));
  }
  for (const p of plants) {
    const last = typeof p.lastWatered === "string" ? dayNum(p.lastWatered) : null;
    if (last === null) continue;
    add("💧", `${String(p.name || "식물")} 물 주기`, weekendDue(last + 7 * (Number(p.waterWeeks) || 1)));
  }
  return out.sort((a, b) => b.overdue - a.overdue);
}

export function dueMessage(items: DueItem[]): string {
  return items.map((i) => `${i.emoji} ${i.name}${i.overdue >= 2 ? ` (${i.overdue}일 지남)` : ""}`).join("\n");
}
