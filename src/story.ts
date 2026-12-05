// ---------- 스토리 모드: 수능 보러 가는 날 ----------
// 시간표는 2027학년도 대학수학능력시험(2026년 11월 19일) 기준
// 각 교시는 일반 모드처럼 잔몹 물결로 시작하고, 시험 종료 10분 전에 그 교시의 빌런이 나타난다.

export interface StoryStage {
  period: string; // 1교시
  subject: string; // 국어 영역
  short: string; // 결과 화면용 짧은 과목 이름
  start: number; // 시험 시작 (자정부터 분)
  end: number; // 시험 종료
  bosses: number[]; // 나오는 빌런 tier (둘이면 듀오)
  wave: number; // 빌런이 나오기 전 잔몹 물결 길이(초)
  anchor: number; // 물결이 끝날 때의 난이도 (일반 모드의 몇 초에 해당하는지)
  flavor: string; // 교시가 시작할 때 알림판 아랫줄
}

const hm = (h: number, m: number) => h * 60 + m;

// 시험장 입실 완료 시각: 게임은 여기서 시작한다
export const STORY_START = hm(8, 10);
export const LUNCH = { start: hm(12, 10), end: hm(13, 0) };
// 빌런은 시험 종료 몇 분 전에 나타나는지
export const VILLAIN_LEAD = 10;
// 예비령: 시험 시작 몇 분 전에 문제지를 나눠 주는지
export const PREP_LEAD = 5;
// 4교시: 한국사가 끝나고 탐구 영역이 시작하는 시각
export const TAMGU_START = hm(15, 35);

export const STORY_STAGES: StoryStage[] = [
  { period: '1교시', subject: '국어 영역', short: '국어', start: hm(8, 40), end: hm(10, 0), bosses: [8], wave: 150, anchor: 150, flavor: '지문이 끝없이 길다 · 시간 배분이 생명' },
  { period: '2교시', subject: '수학 영역', short: '수학', start: hm(10, 30), end: hm(12, 10), bosses: [9], wave: 120, anchor: 270, flavor: '킬러 문항은 없다고 했는데…' },
  { period: '3교시', subject: '영어 영역', short: '영어', start: hm(13, 10), end: hm(14, 20), bosses: [10], wave: 120, anchor: 390, flavor: '듣기 평가 중에는 숨소리도 조심' },
  { period: '4교시', subject: '한국사 · 탐구 영역', short: '탐구', start: hm(14, 50), end: hm(16, 37), bosses: [11, 12], wave: 120, anchor: 490, flavor: '시험지 교체 시간까지 정신 바짝' },
  { period: '5교시', subject: '제2외국어 / 한문 영역', short: '제2외국어', start: hm(17, 5), end: hm(17, 45), bosses: [13], wave: 100, anchor: 570, flavor: '마지막 교시 · 끝이 보인다' },
];

// 교시가 끝난 뒤 다음 교시가 시작하기 전까지의 이름
export function breakName(prevEnd: number) {
  return prevEnd === LUNCH.start ? '점심시간' : '쉬는 시간';
}

// 쉬는 시간 · 점심시간 · 입실 대기는 시험 시간보다 두 배 빨리 흐른다
const BREAK_WEIGHT = 0.5;

// 물결 진행도(0~1)를 시계로: from(앞 교시 종료 또는 입실)에서 target(빌런 등장 시각)까지
export function waveClock(stage: StoryStage, from: number, progress: number) {
  const target = stage.end - VILLAIN_LEAD;
  const brk = Math.max(0, stage.start - from);
  const exam = Math.max(0, target - Math.max(from, stage.start));
  const total = brk * BREAK_WEIGHT + exam;
  if (total <= 0) return target;
  let w = Math.max(0, Math.min(1, progress)) * total;
  if (w <= brk * BREAK_WEIGHT) return from + w / BREAK_WEIGHT;
  w -= brk * BREAK_WEIGHT;
  return Math.max(from, stage.start) + w;
}

export function stageFrom(i: number) {
  return i === 0 ? STORY_START : STORY_STAGES[i - 1].end;
}

export function fmtClock(m: number) {
  const t = Math.floor(m);
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

// 결과 화면 · 기록용 교시 이름
export function stageLabel(i: number) {
  const s = STORY_STAGES[Math.min(i, STORY_STAGES.length - 1)];
  return `${s.period} ${s.subject}`;
}
