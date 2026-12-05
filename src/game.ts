import { setIntensity, sfx } from './audio';
import { bossSprite, gradCap, hatCanvas, hatOffset, heroSprite, iconCanvas, pixelArt, sprites, type Sprite } from './sprites';
import { LUNCH, PREP_LEAD, STORY_START, STORY_STAGES, TAMGU_START, VILLAIN_LEAD, breakName, fmtClock, stageFrom, waveClock } from './story';
import {
  LIMIT_BONUS,
  PASSIVES,
  SNACKS,
  RELICS,
  SYNERGIES,
  TROPHIES,
  TROPHY_COMBOS,
  TROPHY_MAX,
  GRAD_LV_BONUS,
  GRAD_SKILL_DMG,
  WEAPONS,
  describeTrophy,
  trophyComboText,
  boltStats,
  cashStats,
  tycoonMight,
  TYCOON_SKILL,
  fusableRelics,
  gritStats,
  micStats,
  omrStats,
  remoteStats,
  teaStats,
  ticketStats,
  trophyComboReady,
  trophyForBoss,
  watchStats,
  whistleStats,
  STORY_LOOT,
  rollChoices,
  synergyReady,
  xpForLevel,
  type CharacterDef,
  type Choice,
  type MetaId,
  type PassiveId,
  type RelicId,
  type SnackId,
  type TrophyId,
  type WeaponId,
} from './upgrades';

type EnemyKind = 'bat' | 'zombie' | 'skeleton' | 'ghost' | 'witch' | 'slime' | 'slimeling' | 'knight' | 'golem' | 'reaper';

interface EnemyDef {
  r: number;
  hp: number;
  speed: number;
  dmg: number;
  xp: number;
  knock: number;
  color: string;
}

// 내부 id는 그대로 두고 학교 테마로 보여준다:
// bat 쪽지시험 · zombie 밀린 숙제 · skeleton 문제집 · ghost 졸음 · witch 학생주임 · slime 잔소리(분열)
// knight 지각 알람시계(돌진) · golem 참고서 탑(엘리트) · reaper 시험(보스: 중간고사 → 기말고사 → 수능)
const ENEMY_DEFS: Record<EnemyKind, EnemyDef> = {
  bat: { r: 11, hp: 7, speed: 96, dmg: 4, xp: 1, knock: 1, color: '#f4f1e6' },
  zombie: { r: 14, hp: 24, speed: 52, dmg: 7, xp: 2, knock: 0.8, color: '#f4f1e6' },
  skeleton: { r: 13, hp: 40, speed: 76, dmg: 11, xp: 3, knock: 0.85, color: '#e8742a' },
  ghost: { r: 13, hp: 30, speed: 132, dmg: 9, xp: 3, knock: 1.1, color: '#cbbcf2' },
  witch: { r: 13, hp: 46, speed: 64, dmg: 7, xp: 5, knock: 0.8, color: '#2f8a5a' },
  slime: { r: 15, hp: 36, speed: 60, dmg: 8, xp: 2, knock: 0.9, color: '#ffffff' },
  slimeling: { r: 9, hp: 11, speed: 96, dmg: 5, xp: 1, knock: 1.1, color: '#ffffff' },
  knight: { r: 15, hp: 110, speed: 54, dmg: 16, xp: 6, knock: 0.3, color: '#e03a3a' },
  golem: { r: 28, hp: 400, speed: 48, dmg: 18, xp: 25, knock: 0.12, color: '#3a6ad8' },
  reaper: { r: 34, hp: 3900, speed: 80, dmg: 30, xp: 150, knock: 0, color: '#ff2a3d' },
};

// tier 0~2: 정규 시험 보스 · tier 3~7: 10분 이후 무작위로 나오는 시크릿 보스
// tier 8~13: 스토리 모드의 수능 빌런 (13은 마지막 빌런)
export const BOSS_NAMES = [
  '중간고사',
  '기말고사',
  '수능',
  '교장 선생님',
  '체육 선생님',
  '수행평가 폭탄',
  'OMR 카드',
  'N수생의 망령',
  '다리떨기 빌런',
  '기침 빌런',
  'AI 안경 빌런',
  '리트라이 고양이',
  '세무냥이',
  '빌런 종합 선물 세트',
];
const BOSS_SUBS = [
  '시험 범위: 1단원 ~ 3단원',
  '시험 범위: 교과서 전 범위',
  '12년 공부의 마지막 관문',
  '오늘 훈화 말씀은 조금 길어집니다',
  '호루라기 소리가 들린다',
  '마감까지 1분, 전부 터진다',
  '마킹 실수는 용서 없다',
  '"딱 한 번만 더…"',
  '책상이 쉬지 않고 흔들린다',
  '콜록… 콜록… 마스크는 턱에',
  '"정답 스캔 중… 99%"',
  '"올해는 다르다냥"',
  '"AI 안경은 안 썼다냥"',
  '모든 빌런의 짓을 혼자 다 한다',
];
const ENRAGE_TEXT = [
  '서술형 문제 등장!',
  '킬러 문항 출제!',
  '시험 종료 10분 전!',
  '마지막으로 한 말씀만…',
  '전원 엎드려뻗쳐!',
  '마감 임박!!',
  '수정테이프 사용 금지!',
  '이번엔 진짜 마지막…',
  '책상 지진 발생!',
  '기침 폭풍!',
  '부정행위 모드 ON!',
  '삼수는 없다냥!',
  '들켰다냥!',
  '빌런 대방출!',
];
// 수능 빌런 현상수배 전단: 죄목 · 붉은 도장 (포상금은 그 빌런이 떨어뜨리는 전리품)
const WANTED: Record<number, { crime: string; stamp: string }> = {
  8: { crime: '다리 떨기 · 책상 지진', stamp: '민폐' },
  9: { crime: '기침 테러 · 턱스크', stamp: '민폐' },
  10: { crime: 'AI 안경 커닝 · 정답 스캔', stamp: 'AI 커닝' },
  11: { crime: '커닝 페이퍼 · 몰카로 AI 답 받기', stamp: '커닝 2인조' },
  13: { crime: '위의 빌런 짓 전부 다', stamp: '전과 5범' },
};
// 보스를 쓰러뜨린 자리에 쾅 찍히는 도장 (round: 채점하듯 동그란 도장, 줄바꿈은 \n)
const DEFEAT_STAMP: { text: string; round?: boolean }[] = [
  { text: '100점', round: true }, // 중간고사
  { text: '100점', round: true }, // 기말고사
  { text: '수능\n만점', round: true },
  { text: '훈화 끝!' },
  { text: '자유 시간!' },
  { text: '제출 완료!' },
  { text: '마킹 완료!' },
  { text: '성불', round: true },
  { text: '민폐 격파!' },
  { text: '민폐 격파!' },
  { text: '부정행위 적발!' },
  { text: '부정행위 적발!' },
  { text: '부정행위 적발!' },
  { text: '전원 검거!' },
];
const DEATH_STAMP_LAND = 0.14;
const DEATH_STAMP_LIFE = 2.4;
// 보스 테두리: 흰 실루엣을 한 번 물들여 두고 다시 쓴다
const tintCache = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
function tinted(src: HTMLCanvasElement, color: string): HTMLCanvasElement {
  let m = tintCache.get(src);
  if (!m) tintCache.set(src, (m = new Map()));
  let c = m.get(color);
  if (!c) {
    c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext('2d')!;
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    m.set(color, c);
  }
  return c;
}
// 화난 보스 머리 위의 💢
let angerArt: HTMLCanvasElement | null = null;
const angerMark = () =>
  (angerArt ??= pixelArt(['...r.r...', '...r.r...', '.rrr.rrr.', '.........', '.rrr.rrr.', '...r.r...', '...r.r...'], { r: '#ff2a3d' }, 3));
// 해방 선언에 멈춰 선 적 머리 위의 멈춘 시계
let stopClockArt: HTMLCanvasElement | null = null;
const stopClock = () =>
  (stopClockArt ??= pixelArt(['..GGGGG..', '.GWWkWWG.', 'GWWWkWWWG', 'GWWWkWWWG', 'GWWWkkkWG', 'GWWWWWWWG', 'GWWWWWWWG', '.GWWWWWG.', '..GGGGG..'], { G: '#ffd23f', W: '#fffaf0', k: '#1a1424' }, 2));
const bossColor = (e: Enemy) => (e.rage || e.enraged ? '#ff3a4a' : isVillain(e.tier) ? '#5ab0ff' : isSecret(e.tier) ? '#b06aff' : '#ff7a4a');
const WANTED_DROP = 0.32; // 전단이 떨어져 꽂히는 때
const WANTED_STAMP = 0.62; // 붉은 도장이 찍히는 때
const SECRET_TIERS = [3, 4, 5, 6, 7];
export const VILLAIN_TIERS = [8, 9, 10, 11, 12, 13];
const isSecret = (tier: number) => tier >= 3 && tier <= 7;
const isVillain = (tier: number) => tier >= 8;
// 수능 빌런: 체력 배율(보스 기본 체력 기준) · 이동 속도 · 크기
const VILLAIN_DEFS: Record<number, { hp: number; speed: number; r: number }> = {
  8: { hp: 0.85, speed: 62, r: 34 },
  9: { hp: 1.7, speed: 80, r: 34 },
  10: { hp: 2.6, speed: 84, r: 34 },
  11: { hp: 1.5, speed: 92, r: 32 },
  12: { hp: 1.5, speed: 76, r: 34 },
  13: { hp: 5.5, speed: 70, r: 44 },
};
// 빌런 등장 3초 전 알림 아랫줄
const VILLAIN_WARN: Record<number, string> = {
  8: '어디선가 책상이 덜덜덜 흔들린다…',
  9: '뒷자리에서 콜록… 콜록…',
  10: '누군가의 안경이 수상하게 빛난다',
  11: '찰칵… 사각사각… 수상한 고양이 두 마리',
  13: '모든 소음이 한꺼번에 몰려온다',
};

// 방학 전 정해진 시각에 일어나는 기믹 이벤트 (10분 이후에는 50초마다 무작위)
type EventKind = 'blackout' | 'quiz' | 'rush';
const EVENTS: { t: number; kind: EventKind }[] = [
  { t: 150, kind: 'blackout' },
  { t: 255, kind: 'quiz' },
  { t: 315, kind: 'rush' },
  { t: 450, kind: 'blackout' },
  { t: 495, kind: 'quiz' },
];
const EVENT_INFO: Record<EventKind, { text: string; sub: string; dur: number; color: string }> = {
  blackout: { text: '정전!', sub: '교실 불이 나갔다 · 주변만 보인다', dur: 13, color: '#9ab0ff' },
  quiz: { text: '쪽지시험 기습!', sub: '빨간 동그라미를 피하라', dur: 11, color: '#ff6a5a' },
  rush: { text: '등교 시간 러시!', sub: '모두가 뛰기 시작했다 · 적 이동 속도 증가', dur: 15, color: '#ffb03a' },
};
const FIRST_SECRET = 605;

type ShotLook = 'chalk' | 'paper' | 'bubble' | 'mark' | 'wave' | 'germ' | 'data' | 'token' | 'bill' | 'cheat';

interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  r: number;
  hp: number;
  maxHp: number;
  speed: number;
  dmg: number;
  xp: number;
  flash: number;
  kx: number;
  ky: number;
  hitAt: Record<string, number>;
  dead: boolean;
  anim: number;
  face: number;
  shoot: number;
  slow: number;
  frozen: number;
  dash: number;
  dx: number;
  dy: number;
  tier: number;
  skill: number;
  skill2: number;
  burst: number;
  angle: number;
  windup: number;
  enraged: boolean;
  elite: boolean;
  sticky: number;
  stickyDmg: number;
  skill3: number;
  fury: number;
  desperate: boolean;
  // ---- 수능 빌런 ----
  lives?: number; // 리트라이 고양이: 쓰러져도 한 번 재시험을 본다
  revT?: number; // 다시 일어나는 중 (맞지 않는다)
  partner?: Enemy; // 듀오 짝꿍
  rage?: boolean; // 짝꿍이 쓰러져 강해졌다
  phantom?: boolean; // 피날레의 빌런 총집합 (공격하지도 맞지도 않는다)
  combo?: number; // 종합 선물 세트: 다음에 쓸 기술 · 세무냥이: 찰칵과 가산세 차례
  burstKind?: 'cheat' | 'token'; // 종합 선물 세트: 지금 연사하는 탄 (커닝 페이퍼 · AI 답 말풍선)
  stopT?: number; // 해방 선언(아날로그 시계)에 멈춘 동안: 멈춘 시계 배지와 빛바랜 색
}

// 기침 빌런의 기침 구름: 잠깐 피어오른 뒤 안에 있으면 계속 아프다
interface Cloud {
  x: number;
  y: number;
  r: number;
  life: number;
  max: number;
  tick: number;
  dmg: number;
  seed: number;
}

// 해방 선언: 시험지가 원을 그리며 화면 끝까지 휘몰아친다 (적마다 한 번씩 맞는다)
interface PaperRing {
  x: number;
  y: number;
  t: number;
  dur: number;
  R: number;
  dmg: number;
  hit: Set<number>;
  freeze: number; // 아날로그 시계: 휩쓸린 적을 잠깐 멈춰 세운다
}

// 아날로그 시계: 초침이 학생을 중심으로 한 바퀴 돌며 지나간 적을 한 번씩 벤다
interface WatchSweep {
  t: number;
  dur: number;
  r: number;
  dmg: number;
  slow: number;
  a0: number;
  hit: Set<number>;
}
const WATCH_FADE = 0.3;

// 스토리 모드 진행 상태
interface StoryState {
  stage: number; // 지금 교시 (0~4)
  phase: 'wave' | 'boss' | 'finale' | 'free';
  t: number; // 지금 단계에서 흐른 시간
  diff: number; // 난이도 시간 (일반 모드의 몇 초에 해당하는지)
  diff0: number; // 이번 물결이 시작할 때의 난이도
  clock: number; // 화면 시계 (자정부터 분)
  announced: number; // 시작 알림(본령)을 띄운 교시
  prepped: number; // 예비령을 띄운 교시
  tamgu: boolean; // 4교시 탐구 영역 시작 알림
  lunch: number; // 0 점심 전 · 1 점심시간 · 2 점심 끝
  event: boolean; // 이번 물결에 기믹 이벤트를 띄웠는지
  warned: boolean; // 빌런 3초 전 알림
  bosses: Enemy[]; // 지금 싸우는 빌런
  cleared: number; // 끝낸 교시 수
  done: boolean; // 5교시 빌런까지 격파 (피날레 이후)
  free: number; // 수능이 끝난 뒤 자유 시간(초)
  nextVillain: number; // 자유 시간: 다음 빌런까지
  villains: number; // 자유 시간에 돌아온 빌런 무리 수
  villainBag: number[][];
  villainWarned: boolean;
  nextEvent: number;
  liberation: boolean; // 해방 선언 능력
  libTimer: number;
}

function newStory(): StoryState {
  return {
    stage: 0,
    phase: 'wave',
    t: 0,
    diff: 0,
    diff0: 0,
    clock: STORY_START,
    announced: -1,
    prepped: -1,
    tamgu: false,
    lunch: 0,
    event: false,
    warned: false,
    bosses: [],
    cleared: 0,
    done: false,
    free: 0,
    nextVillain: 0,
    villains: 0,
    villainBag: [],
    villainWarned: false,
    nextEvent: 0,
    liberation: false,
    libTimer: 0,
  };
}

// 피날레: 빌런 총집합 → 「해방 선언」 컷인(시간 정지) → 시험지 폭풍 → 「완주」 도장 → 보상
interface Finale {
  t: number; // 피날레 시작부터 (게임 시간)
  cut: number; // 컷인 경과 (실제 시간), -1이면 아직
  after: number; // 컷인이 끝난 뒤 (게임 시간), -1이면 아직
  gifts: TrophyId[]; // 피날레에서 새로 받은 전리품 (수험표 · 줍지 못한 전리품)
  combos: string[]; // 그 덕분에 새로 발동한 전리품 조합
}
// 마지막 빌런이 떨어뜨린 수험표가 학생에게 날아온다
const FIN_TICKET0 = 0.35;
const FIN_TICKET = 1.25;
// 전리품 합체: 다섯 전리품이 차례로 나타나 → 별을 그리고 → 빙글빙글 모여 → 시험 종료 종이 된다
const FUSE_POP = 2.25;
const FUSE_GAP = 0.14;
const FUSE_STAR = 2.95;
const FUSE_CONV = 3.35;
const FUSE_HIT = 3.9;
const FIN_SUMMON = 1.8;
const FIN_CAST = 4.4;
const FIN_CUT = 1.0;
const FIN_STAMP = 1.5;
const FIN_STAMP_DUR = 1.7;
const FIN_END = 3.4;
const LIB_CD = 20;
const LIB_FREEZE = 1.5; // 해방 선언에 휩쓸린 적이 멈춰 있는 시간 (아날로그 시계)
const LIB_HEAL = 0.1; // 해방 선언이 울릴 때마다 회복 (보리차)
const LIB_BELL_DUR = 1.15; // 학생 머리 위에서 종이 흔들리는 시간
// 해방 선언 설명 (피날레 보상 창 · 도감)
export const LIBERATION_DESC = `${LIB_CD}초마다 「시험 종료」 종이 울리면 전리품을 태운 시험지 폭풍이 화면 끝까지 퍼져 모든 적을 휩쓸고 ${LIB_FREEZE}초 동안 멈춰 세웁니다. 울릴 때마다 체력 ${Math.round(LIB_HEAL * 100)}% 회복, 모든 피해량 +20%`;

// 보스 스킬의 예고 장판(원)과 레이저(직선)
interface Hazard {
  kind: 'circle' | 'line';
  x: number;
  y: number;
  r: number;
  ang: number;
  len: number;
  delay: number;
  total: number;
  active: number;
  activeMax: number;
  dmg: number;
  color: string;
  fired: boolean;
  hit: boolean;
}

interface Projectile {
  kind: 'orb' | 'axe' | 'cross' | 'ice' | 'wisp' | 'bubble' | 'pencil' | 'cash';
  src: WeaponId | null;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  pierce: number;
  life: number;
  hit: Set<number>;
  evo: boolean;
  age: number;
  grav: number;
  turn: number;
  dirX: number;
  dirY: number;
  speed0: number;
  span: number;
  turned: boolean;
  spin: number;
  target: Enemy | null;
  retarget: number;
}

interface Bomb {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  dur: number;
  r: number;
  dmg: number;
  evo: boolean;
  mini: boolean;
  src: WeaponId | null;
}

interface EnemyShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  life: number;
  look: ShotLook;
}

interface Zone {
  x: number;
  y: number;
  r: number;
  dps: number;
  life: number;
  maxLife: number;
  tick: number;
  evo: boolean;
  // chalk: 분필 가루 폭풍의 느려지게 하는 구름
  kind?: 'chalk';
  // 형광펜이 직접 그어 나가는 큰 자국
  pen?: boolean;
}

type PickupKind = 'gem' | 'coin' | 'heal' | 'magnet' | 'chest' | 'trophy';

interface Pickup {
  x: number;
  y: number;
  kind: PickupKind;
  value: number;
  vacuum: boolean;
  speed: number;
  bob: number;
  taken: boolean;
}

interface FloatText {
  x: number;
  y: number;
  vy: number;
  text: string;
  life: number;
  max: number;
  color: string;
  size: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  grav: number;
  glow: boolean;
  // 종이 조각: 빙글빙글 돌며 팔랑팔랑 떨어진다
  rot?: number;
  spin?: number;
}

const PAPER_KINDS = new Set(['bat', 'zombie', 'slime', 'slimeling']);

// 30cm 자 휘두르기: 보이는 자의 궤적과 판정이 일치하도록 부채꼴로 쓸면서 맞힌다
const RULER_A0 = -0.85;
const RULER_A1 = 0.6;
const RULER_SWING = 0.16;
const RULER_LIFE = 0.26;
const sweepAngle = (sw: { t: number; a0: number; a1: number; swing: number }) => {
  const prog = Math.min(1, sw.t / sw.swing);
  return sw.a0 + (sw.a1 - sw.a0) * (1 - Math.pow(1 - prog, 3));
};

interface Sweep {
  dir: number;
  offY: number;
  t: number;
  a0: number;
  a1: number;
  swing: number;
  life: number;
  prev: number;
  len: number;
  half: number;
  dmg: number;
  evo: boolean;
  hit: Set<number>;
}

// 필기구마다 맞았을 때 튀는 조각 색 (샤프심 가루, 연필 부스러기, 형광 잉크…)
const HIT_COLORS: Record<string, [string, string]> = {
  wand: ['#5a6070', '#c8d0e0'],
  aura: ['#6ee8c0', '#d8fff0'],
  orbit: ['#ffd23f', '#f0c890'],
  lightning: ['#fff2a0', '#ffffff'],
  whip: ['#9fd8ff', '#ffffff'],
  fire: ['#f6ff3a', '#fff8b0'],
  axe: ['#c84a3a', '#f4efe2'],
  cross: ['#ffffff', '#b8c4e0'],
  frost: ['#ffffff', '#4a9ae8'],
  beam: ['#ff4050', '#ffb0b8'],
  spirit: ['#ffe35a', '#ff8ac0'],
  bomb: ['#ffffff', '#ffd8e4'],
};

interface Decal {
  x: number;
  y: number;
  r: number;
  life: number;
  seed: number;
}

interface Fx {
  kind: 'bolt' | 'ring' | 'corpse' | 'nova' | 'beam' | 'puff' | 'wave' | 'chain' | 'streak' | 'scorch' | 'icon' | 'note' | 'food';
  x: number;
  y: number;
  life: number;
  max: number;
  dir: number;
  len: number;
  r: number;
  color: string;
  seed: number;
  sprite?: HTMLCanvasElement;
  flip?: number;
}

export interface HudState {
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  xpNeed: number;
  time: number;
  kills: number;
  gold: number;
  boss: number;
  bossName: string;
  bossClass: '' | 'secret' | 'villain';
  // 스토리 모드: 시험장 시계와 교시 이름
  story: { clock: string; label: string; late: boolean; free: boolean } | null;
  weapons: [WeaponId, number, boolean, number][];
  passives: [PassiveId, number][];
  relics: RelicId[];
  trophies: [TrophyId, number][];
  trophyCombos: string[];
  synergies: string[];
}

export interface RunResult {
  victory: boolean;
  time: number;
  kills: number;
  level: number;
  gold: number;
  damage: [WeaponId, number][];
  bosses: number[];
  evolved: number;
  evolvedIds: WeaponId[];
  mode: 'normal' | 'story';
  storyStage: number; // 끝낸 교시 수
  storyDone: boolean;
  freeTime: number;
  storyClock: string;
}

export interface ChestReward {
  icon: string;
  name: string;
  desc: string;
  color: string;
  evo: boolean;
}

export interface RunConfig {
  character: CharacterDef;
  meta: Record<MetaId, number>;
  tutorial?: boolean;
  snacks?: SnackId[]; // 매점에서 챙겨 온 간식 (이번 판에만)
  hat?: string | null; // 꾸미기 모자
  mode?: 'normal' | 'story';
}

interface Banner {
  text: string;
  sub: string;
  life: number;
  color: string;
}

export const VICTORY_TIME = 600;
// 다시 고르기를 다 쓴 뒤 용돈으로 살 때의 값 (살 때마다 이만큼 오른다)
const REROLL_GOLD = 50;
// 보충수업에서 적 공격력은 10분에 1.2배로 뛰고, 15분까지 천천히 올라 1.4배에서 멈춘다 (잔몹 · 보스 공통)
const OT_DMG_CAP = 1.4;
// 난이도: 잔몹 공격력 · 보스(시험 · 시크릿 · 빌런) 체력과 탄 · 장판 공격력 배율
const ENEMY_DMG = 1.25;
const BOSS_HP = 1.2;
const BOSS_DMG = 1.2;
// 초반 완화: 시작할 때 0.55배에서 4분까지 서서히 1배로 (잔몹 체력 · 공격력 · 나오는 수)
const EASE_START = 0.55;
const EASE_TIME = 240;
// 보스 체력 초반 완화: 시작할 때 0.2배에서 5분까지 서서히 1배로 (첫 보스 · 첫 빌런이 덜 질기다)
const BOSS_EASE_START = 0.2;
const BOSS_EASE_TIME = 300;
// 후반 강화: 4분부터 10분까지 S자로 올라 잔몹 체력은 3배, 보스 체력은 2배에서 멈춘다 (보충수업은 그 위에서 분마다 더 오른다)
const LATE_FROM = 240;
const LATE_MOB_HP = 2.0;
const LATE_BOSS_HP = 1.0;
const OT_DMG_RAMP = 5; // 1.4배에 닿기까지 걸리는 시간(분)
const MAX_ENEMIES = 460;
const MAX_ENEMIES_OVERTIME = 500;
const CELL = 64;
export const BOSS_TIMES = [180, 360, 540];
const DECOR_CHUNK = 360;
// deskrow · bags · podium · phonebox: 스토리 모드(수능 시험장)에서만 나온다
type DecorKind = 'desk' | 'books' | 'plant' | 'lamp' | 'deskrow' | 'bags' | 'podium' | 'phonebox';

// 수능 시험장 소품: 감독관 교탁(봉인된 문제지 봉투 · 사인펜) · 휴대전화 제출 상자 · 교실 뒤 가방
let examArt: { podium: HTMLCanvasElement; phonebox: HTMLCanvasElement; bags: HTMLCanvasElement[] } | null = null;
function examDecor() {
  examArt ??= {
    podium: pixelArt(
      ['..EEEEEEe.......', '..EEERREEe..kkk.', '..EEEEEEEe..kkk.', 'TTTTTTTTTTTTTTTT', 'tttttttttttttttt', 'MMMMMMMMMMMMMMMM', 'MmmmmmmmmmmmmmmM', 'MmMMMMMMMMMMMMmM', 'MmMMMMMMMMMMMMmM', 'MmmmmmmmmmmmmmmM', 'MMMMMMMMMMMMMMMM', 'mm............mm'],
      { E: '#e4d2aa', e: '#b8a070', R: '#d8283a', k: '#2a2a34', T: '#c89058', t: '#a87038', M: '#9a6a3a', m: '#7a5228' },
      4,
    ),
    phonebox: pixelArt(
      ['.kc.kb.ky.kp..', '.kc.kb.ky.kp..', 'GGGGGGGGGGGGGG', 'GWWWWWWWWWWWWG', 'GWRRRRRRRRRRWG', 'GWWWWWWWWWWWWG', 'GGGGGGGGGGGGGG', 'gggggggggggggg'],
      { k: '#2a2a34', c: '#7ad0ff', b: '#ffd23f', y: '#7dff9a', p: '#ff8aa0', G: '#8a9aaa', g: '#6a7a8a', W: '#ffffff', R: '#d8283a' },
      3,
    ),
    bags: [
      ['#e8603a', '#a8401f'],
      ['#3a8ad8', '#24609a'],
      ['#4ab85a', '#2e8040'],
      ['#c85aa8', '#8a3a76'],
      ['#e8b83a', '#a88020'],
    ].map(([P, p]) => pixelArt(['..kkk..', '.k...k.', '.PPPPP.', 'PPpppPP', 'PPPPPPP', 'PPpppPP', 'PPPPPPP', '.PPPPP.'], { P, p, k: '#3a3a44' }, 3)),
  };
  return examArt;
}

const CHALK = ['#ffffff', '#ffd8e4', '#d8ecff', '#fff4b0'];
const BEAM_EVO = '#9ad8ff';
const NIGHT_BOLT = '#a8c8ff';

// ---------- 5콤보 · 졸업 선언 ----------
// 타임라인 (초): 컷인 동안은 시간이 멈추고, 마법진이 펼쳐져 적을 묶은 뒤 빛기둥 → 도장
const GRAD_CUT = 0.7;
const GRAD_BIND = 1.0;
const GRAD_FINALE = 1.85;
const GRAD_END = 2.95;
const GRAD_CD = 15;
const GRAD_ORDER: TrophyId[] = ['mic', 'whistle', 'remote', 'omr', 'grit'];
const GRAD_CONFETTI = ['#ffd23f', '#ff8aa0', '#7ad0ff', '#7dff9a', '#ffffff', '#c89aff'];
interface CutinLook {
  cap: boolean; // 학사모를 씌울지
  icons: string[]; // 아래 줄 아이콘
  bg: [string, string, string];
  result?: string; // 있으면 아이콘을 + 로 잇고 = 결과 아이콘 (전리품 합체)
}
const GRAD_CUTIN: CutinLook = { cap: true, icons: GRAD_ORDER.map((id) => `trophy-${id}`), bg: ['#3a2466', '#120c24', '#2a1a4a'] };
const FINALE_CUTIN: CutinLook = { cap: false, icons: STORY_LOOT.map((id) => `trophy-${id}`), bg: ['#1e4a8a', '#0a1430', '#163a6a'], result: 'liberation' };
// 피날레의 빌런 총집합 퇴장: 레드카드가 번쩍이고 빌런은 빙글빙글 날아간다
const EJECT_LIFE = 1.3;
interface StampLook {
  main: string;
  top: string;
  bottom: string;
}
const GRAD_STAMP: StampLook = { main: '졸업', top: '전설의 졸업생', bottom: '★ ★ ★ ★ ★' };
// 「사람 100%」: AI가 3분 만에 만점 받는 시대, 이 수능은 사람이 끝까지 풀었다
const FINALE_STAMP: StampLook = { main: '완주', top: '대학수학능력시험', bottom: '★ 사람 100% ★' };
// 학사모를 머리카락 맨 윗줄보다 이만큼 위에 그린다
const CAP_OY = -19;
// 5콤보 첫 발동 연출 (초)
const INTRO_POP = 0.15;
const INTRO_STAR = 0.74;
const INTRO_CONV = 1.12;
const INTRO_CAP = 1.22;
const INTRO_HIT = 1.52;
const INTRO_END = 2.9;
const RING_RES = 1.5;

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

interface GradPillar {
  x: number;
  y: number;
  e: Enemy | null;
  at: number;
  fired: boolean;
  vertex: boolean;
}

function newGrad() {
  return {
    timer: 3, // 다음 졸업 선언까지 (게임 시간)
    t: -1, // 진행 중인 졸업 선언의 경과 시간, -1이면 없음
    intro: -1, // 5콤보 첫 발동 연출의 경과 시간, -1이면 없음
    pending: false, // 상자를 닫으면 첫 발동 연출을 시작한다
    capOn: false, // 학사모를 쓰고 있는지
    cx: 0,
    cy: 0,
    r: 300,
    pillars: [] as GradPillar[],
    marked: [] as Enemy[], // 첫 발동 때 표식이 새겨진 적 (시간이 풀리면 한꺼번에 맞는다)
    cutinSeen: false, // 이번 판에 졸업 선언 컷인을 이미 봤는지
  };
}

const glowCache = new Map<string, HTMLCanvasElement>();
function glow(color: string): HTMLCanvasElement {
  let c = glowCache.get(color);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, color);
  grad.addColorStop(0.35, color.replace(/[\d.]+\)$/, '0.35)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  glowCache.set(color, c);
  return c;
}

let shadowCanvas: HTMLCanvasElement | null = null;
function shadowDisc(): HTMLCanvasElement {
  if (shadowCanvas) return shadowCanvas;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 16;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(0,0,0,0.32)';
  g.beginPath();
  g.ellipse(32, 8, 32, 8, 0, 0, Math.PI * 2);
  g.fill();
  shadowCanvas = c;
  return c;
}

let lightDiscCanvas: HTMLCanvasElement | null = null;
function lightDisc(): HTMLCanvasElement {
  if (lightDiscCanvas) return lightDiscCanvas;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,1)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.6)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  lightDiscCanvas = c;
  return c;
}

function hash2(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// 교실 마룻바닥: 엇갈려 깔린 긴 나무 판자 (256px 타일이 끊김 없이 반복되도록 가장자리를 감싼다)
function buildGround(): HTMLCanvasElement {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const px = 4;
  const rowH = 32;
  const woods = ['#86603e', '#8e6644', '#80593a', '#926a48', '#896240'];
  const fill = (x: number, y: number, w: number, h: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
    g.fillRect(x - S, y, w, h);
  };
  for (let row = 0; row < S / rowH; row++) {
    const y0 = row * rowH;
    const first = Math.floor(hash2(row, 7) * 16) * 16;
    const seams = hash2(row, 9) > 0.4 ? [first, (first + 112 + Math.floor(hash2(row, 11) * 3) * 16) % S] : [first];
    seams.sort((a, b) => a - b);
    seams.forEach((start, b) => {
      const end = b + 1 < seams.length ? seams[b + 1] : seams[0] + S;
      fill(start, y0, end - start, rowH, woods[Math.floor(hash2(row * 5 + b, 3) * woods.length)]);
      for (let i = 0; i < 9; i++) {
        const gx = start + Math.floor(hash2(row * 13 + b, i) * ((end - start) / px)) * px;
        const gy = y0 + 4 + Math.floor(hash2(i, row * 7 + b) * ((rowH - 10) / 2)) * 2;
        const gl = (5 + Math.floor(hash2(i + 3, row + b) * 12)) * px;
        fill(gx, gy, Math.min(gl, end - gx), 2, 'rgba(58,32,16,0.3)');
      }
      if (hash2(row, b + 40) > 0.6) {
        const kx = start + 16 + Math.floor(hash2(row, b + 50) * ((end - start - 32) / px)) * px;
        fill(kx, y0 + 12, px * 2, px, 'rgba(58,32,16,0.45)');
      }
      fill(start, y0, px, rowH - px, '#4a2e1a');
    });
    g.fillStyle = '#4a2e1a';
    g.fillRect(0, y0 + rowH - px, S, px);
    g.fillStyle = 'rgba(255,232,196,0.14)';
    g.fillRect(0, y0, S, 2);
  }
  // stray eraser crumbs and pencil shavings
  for (let i = 0; i < 10; i++) {
    const x = Math.floor(hash2(i, 311) * (S / px)) * px;
    const y = Math.floor(hash2(i, 277) * (S / px)) * px;
    g.fillStyle = i % 3 === 0 ? '#e8a0a8' : i % 3 === 1 ? '#d8cfc0' : '#e8c070';
    g.fillRect(x, y, px, px);
  }
  return c;
}

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private light: HTMLCanvasElement;
  private lctx: CanvasRenderingContext2D;
  private groundPattern: CanvasPattern | null = null;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private scale = 1;

  private cfg: RunConfig | null = null;
  private heroSprite: Sprite | null = null;

  private player = this.freshPlayer();
  private cam = { x: 0, y: 0 };
  private shake = 0;
  private enemies: Enemy[] = [];
  private projectiles: Projectile[] = [];
  private enemyShots: EnemyShot[] = [];
  private hazards: Hazard[] = [];
  private zones: Zone[] = [];
  private sweeps: Sweep[] = [];
  private bombs: Bomb[] = [];
  private pickups: Pickup[] = [];
  private texts: FloatText[] = [];
  // 보스를 쓰러뜨린 자리의 도장 (실제 시간으로 흐른다)
  private deathStamps: { x: number; y: number; text: string; round: boolean; color: string; rot: number; t: number; landed: boolean }[] = [];
  private particles: Particle[] = [];
  private decals: Decal[] = [];
  private fx: Fx[] = [];
  private grid = new Map<number, Enemy[]>();
  private fireflies: { x: number; y: number; p: number }[] = [];

  private weapons = new Map<WeaponId, number>();
  private evolved = new Set<WeaponId>();
  private weaponTimers = new Map<WeaponId, number>();
  private passives = new Map<PassiveId, number>();
  private damageBy = new Map<WeaponId, number>();
  private relics = new Set<RelicId>();
  private trophies = new Map<TrophyId, number>();
  private trophyTimers = new Map<TrophyId, number>();
  private trophyCombos = new Set<string>();
  private limits = new Map<WeaponId, number>();
  private synergies = new Set<string>();

  private time = 0;
  private clock = 0;
  private kills = 0;
  private gold = 0;
  private level = 1;
  private xp = 0;
  private pendingLevelUps = 0;
  private nextId = 1;
  private spawnAcc = 0;
  private nextElite = 50;
  private nextSwarm = 60;
  private swarmIdx = 0;
  private bossIdx = 0;
  private nextSecret = FIRST_SECRET;
  private secretBag: number[] = [];
  private secretCount = 0;
  cleared = false;
  private orbitAngle = 0;
  private auraTick = 0;
  private auraPulse = 3;
  private trailTick = 0;
  private projAngle = 0;
  private projTick = 0;
  private projHum = 0;
  // 손에 잠깐 나타나는 필기구 (샤프 · 레이저 포인터 · 수정테이프)
  private tools = { pen: { t: 0, ang: 0 }, laser: { t: 0, ang: 0 }, tape: { t: 0, ang: 0 } };
  private projOn = false;
  private heavenTimer = 3;
  private stormTimer = 5;
  private caseTimer = 4;
  // 밤샘 폭풍: 차례로 떨어질 벼락 목록 / 잠깐 밤처럼 어두워지는 정도
  private stormQueue: { e: Enemy | null; x: number; y: number; t: number }[] = [];
  // 5콤보 · 졸업 선언
  private grad = newGrad();
  // 실제로 흐른 시간 (슬로모·시간 정지와 무관)
  private rdt = 0;
  private gradRing: { r: number; c: HTMLCanvasElement } | null = null;
  private pillarTexC: HTMLCanvasElement | null = null;
  private goldHero = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  private nightFlash = 0;
  // 필통 터뜨리기: 필통이 흔들리다 터지기까지 남은 시간
  private caseBurst = 0;
  private healBudget = 0;
  private flash = 0;
  private banner: Banner | null = null;
  private bannerQueue: Banner[] = [];
  private slowmo = 0;
  private lead = { x: 0, y: 0 };
  private pickChain = 0;
  private pickChainT = 0;
  private heartT = 0;
  private warnPulse = 0;
  private bossWarned = 0;
  private secretWarnedAt = 0;
  private parade: Sprite[] = [];
  paradeOn = true;
  // 화면 위쪽 HUD가 끝나는 높이 (알림판이 HUD를 가리지 않도록 main에서 알려 준다)
  uiTop = 0;
  private bossKills: number[] = [];
  private event: { kind: EventKind; life: number; max: number; tick: number } | null = null;
  private eventIdx = 0;
  private nextOtEvent = 640;
  private bossIntro: { tier: number; life: number; max: number; duo: boolean; again: boolean; landed: boolean; stamped: boolean } | null = null;
  private story: StoryState | null = null;
  private finale: Finale | null = null;
  private finaleDrop: { x: number; y: number } | null = null; // 마지막 빌런이 쓰러진 자리 (수험표가 날아오는 곳)
  private paperRing: PaperRing | null = null;
  // 자유 시간의 해방 선언: 학생 머리 위에서 시험 종료 종이 흔들린다 (실제 시간)
  private libBell: { t: number } | null = null;
  // 레드카드 퇴장 (실제 시간)
  private ejects: { x: number; y: number; vx: number; vy: number; rot: number; spin: number; t: number; img: HTMLCanvasElement; cx: number; cy: number }[] = [];
  private watchSweep: WatchSweep | null = null; // 아날로그 시계: 지금 도는 초침
  private teaT = 0; // 보리차를 마시는 중 (손에 든 보온병을 보여 준다)
  private clouds: Cloud[] = [];
  shakeOn = localStorage.getItem('vs-shake') !== '0';
  // 졸업 선언 컷인(시간 정지 + 띠)을 매번 보여줄지. 기본은 판마다 처음 한 번만
  gradCutinAlways = localStorage.getItem('vs-gradcut') === '1';
  // 점심시간(트리플 콤보) 종이 울릴 때 소리를 낼지. 끄면 소리만 꺼지고 피해 · 회복 · 연출은 그대로
  lunchBellOn = localStorage.getItem('vs-lunchbell') !== '0';
  private revives = 0;
  rerolls = 0;
  // 다시 고르기를 다 쓰면 이번 판 용돈으로 산다 (50원, 100원, 150원 …)
  private paidRerolls = 0;
  private currentChoices: Choice[] = [];

  running = false;
  paused = false;
  private ended = false;

  private keys = new Set<string>();
  private joy: { id: number; ox: number; oy: number; x: number; y: number } | null = null;

  onLevelUp: (choices: Choice[]) => void = () => {};
  onChest: (rewards: ChestReward[], title?: string, eyebrow?: string) => void = () => {};
  onEnd: (r: RunResult) => void = () => {};
  // 도감 기록용: 시크릿 보스를 처음 만났을 때, 전리품 조합을 처음 발동했을 때
  onDiscover: (kind: 'secret' | 'combo' | 'villain', id: string) => void = () => {};
  onHud: (h: HudState) => void = () => {};

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D를 지원하지 않는 브라우저입니다.');
    this.ctx = ctx;
    this.light = document.createElement('canvas');
    this.lctx = this.light.getContext('2d')!;
    this.groundPattern = ctx.createPattern(buildGround(), 'repeat');
    for (let i = 0; i < 26; i++) this.fireflies.push({ x: Math.random(), y: Math.random(), p: Math.random() * 10 });
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.bindInput();
    let last = performance.now();
    const loop = (now: number) => {
      // 첫 프레임의 타임스탬프가 생성 시점보다 앞설 수 있어 음수가 되지 않게 막는다
      const dt = Math.max(0, Math.min(0.033, (now - last) / 1000));
      last = now;
      this.clock += dt;
      this.rdt = dt;
      if (this.running && !this.paused) {
        // 보스 격파 순간 잠깐 슬로모션
        const k = this.slowmo > 0 ? 0.3 : 1;
        this.slowmo = Math.max(0, this.slowmo - dt);
        this.update(dt * k);
      }
      else if (!this.running) this.idle(dt);
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // 알림판이 겹치면 순서대로 보여준다 (앞 알림은 짧게 줄이고 넘긴다)
  // urgent: 보스 예고·등장처럼 바로 보여야 하는 알림은 줄 맨 앞으로
  private announce(b: Banner, urgent = false) {
    if (!this.banner || this.banner.life < 0.4) {
      this.banner = b;
      return;
    }
    this.banner.life = Math.min(this.banner.life, urgent ? 0.3 : 0.9);
    if (urgent) this.bannerQueue.unshift(b);
    else this.bannerQueue.push(b);
    if (this.bannerQueue.length > 4) this.bannerQueue.pop();
  }

  setParade(sprites: Sprite[]) {
    this.parade = sprites;
  }

  private freshPlayer() {
    return { x: 0, y: 0, r: 10, hp: 120, maxHp: 120, facing: 1, dirX: 1, dirY: 0, iframes: 0, hurt: 0, moving: false, step: 0 };
  }

  start(cfg: RunConfig) {
    this.cfg = cfg;
    this.heroSprite = heroSprite(cfg.character.palette);
    this.player = this.freshPlayer();
    this.player.maxHp = this.player.hp = this.maxHpFor(0);
    this.cam = { x: 0, y: 0 };
    this.enemies = [];
    this.projectiles = [];
    this.enemyShots = [];
    this.hazards = [];
    this.zones = [];
    this.sweeps = [];
    this.bombs = [];
    this.pickups = [];
    this.texts = [];
    this.particles = [];
    this.decals = [];
    this.fx = [];
    // 선행 학습반: 주무기를 한 단계 올린 채로 시작
    this.weapons = new Map([[cfg.character.weapon, 1 + this.meta('prestudy')]]);
    this.evolved = new Set();
    this.weaponTimers = new Map();
    this.passives = new Map();
    this.damageBy = new Map();
    this.relics = new Set();
    this.trophies = new Map();
    this.trophyTimers = new Map();
    this.trophyCombos = new Set();
    this.limits = new Map();
    this.synergies = new Set();
    this.heavenTimer = 3;
    this.stormTimer = 5;
    this.caseTimer = 4;
    this.stormQueue = [];
    this.grad = newGrad();
    this.nightFlash = 0;
    this.caseBurst = 0;
    this.tools = { pen: { t: 0, ang: 0 }, laser: { t: 0, ang: 0 }, tape: { t: 0, ang: 0 } };
    this.auraPulse = 3;
    this.trailTick = 0;
    this.projOn = false;
    this.time = 0;
    this.kills = 0;
    this.gold = 0;
    this.level = 1;
    this.xp = 0;
    this.pendingLevelUps = 0;
    this.spawnAcc = 0;
    this.nextElite = 50;
    this.nextSwarm = 60;
    this.swarmIdx = 0;
    this.bossIdx = 0;
    this.nextSecret = FIRST_SECRET;
    this.secretBag = [];
    this.secretCount = 0;
    this.cleared = false;
    this.shake = 0;
    this.flash = 0;
    this.slowmo = 0;
    this.bossKills = [];
    this.bossIntro = null;
    this.event = null;
    this.eventIdx = 0;
    this.nextOtEvent = 640;
    this.lead = { x: 0, y: 0 };
    this.pickChain = 0;
    this.warnPulse = 0;
    this.bossWarned = 0;
    this.secretWarnedAt = 0;
    this.story = cfg.mode === 'story' ? newStory() : null;
    this.finale = null;
    this.finaleDrop = null;
    this.paperRing = null;
    this.libBell = null;
    this.ejects = [];
    this.deathStamps = [];
    this.watchSweep = null;
    this.teaT = 0;
    this.clouds = [];
    this.revives = cfg.meta.revive + (this.snack('charm') ? 1 : 0);
    this.rerolls = 2 + cfg.meta.reroll;
    this.paidRerolls = 0;
    // 얇은 참고서: 레벨 2로 시작해서 첫 프레임에 바로 레벨업 선택지가 뜬다
    if (this.snack('book')) {
      this.level = 2;
      this.pendingLevelUps = 1;
    }
    this.bannerQueue = [];
    this.banner = this.story
      ? { text: '수능 당일 아침', sub: '제12시험실 입실 완료 · 08:40 1교시 국어 영역 시작', life: 3.2, color: '#8ad0ff' }
      : { text: '시험을 격파하라!', sub: '방학까지 10분 · 중간고사 · 기말고사 · 수능', life: 2.8, color: '#ffe46a' };
    if (cfg.tutorial) {
      this.bannerQueue.push(
        { text: '이동만 하면 돼요', sub: '공격은 자동 · WASD / 방향키 / 화면 드래그 / 게임패드', life: 3.2, color: '#d8f04a' },
        { text: '별 스티커를 모아 레벨업', sub: '레벨업마다 필기구와 소지품을 골라 강해지세요', life: 3.2, color: '#8ad0ff' },
      );
    }
    if (cfg.snacks?.length) {
      this.bannerQueue.push({ text: '매점 간식 챙김', sub: cfg.snacks.map((id) => SNACKS[id].name).join(' · '), life: 2.4, color: '#ffd04a' });
    }
    this.running = true;
    this.paused = false;
    this.ended = false;
    setIntensity(0);
    sfx.bell();
    this.emitHud();
  }

  stop() {
    this.running = false;
    this.paused = false;
  }

  applyChoice(c: Choice) {
    if (c.kind === 'weapon') {
      this.weapons.set(c.id, c.nextLevel);
      this.checkSynergies();
    } else if (c.kind === 'fuse') {
      this.fuse(c.id);
    } else if (c.kind === 'limit') {
      this.limits.set(c.id, c.nextLevel);
    } else if (c.kind === 'passive') {
      this.passives.set(c.id, c.nextLevel);
      if (c.id === 'vitality') this.refreshMaxHp(20);
    } else if (c.kind === 'heal') {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + (this.trait('bomber') ? 80 : 40));
    } else {
      this.gold += 25;
    }
    this.pendingLevelUps--;
    this.emitHud();
    if (this.pendingLevelUps > 0) this.offerLevelUp();
    else this.paused = false;
  }

  get shownGold() {
    return Math.round(this.gold * this.goldMult);
  }
  get rerollCost() {
    return REROLL_GOLD * (this.paidRerolls + 1);
  }

  reroll() {
    if (this.pendingLevelUps <= 0) return;
    if (this.rerolls > 0) this.rerolls--;
    else {
      const cost = this.rerollCost;
      if (this.shownGold < cost) return;
      this.gold = Math.max(0, this.gold - cost / this.goldMult);
      this.paidRerolls++;
      sfx.buy();
      this.emitHud();
    }
    this.currentChoices = rollChoices(this.weapons, this.passives, this.relics, this.limits, this.trait('mage') ? 4 : 3);
    this.onLevelUp(this.currentChoices);
  }

  private fuse(id: RelicId) {
    this.relics.add(id);
    if (id === 'phoenix') this.revives++;
    this.announce({ text: '꿀템 합성!', sub: RELICS[id].name, life: 2.4, color: RELICS[id].color });
    this.flash = 0.4;
    sfx.evolve();
  }

  private checkSynergies() {
    for (const syn of SYNERGIES) {
      if (this.synergies.has(syn.id)) continue;
      if (synergyReady(syn, this.weapons)) {
        this.synergies.add(syn.id);
        const triple = syn.parts.length === 3;
        this.announce({
          text: `${triple ? '트리플 콤보' : '콤보'} · ${syn.name}`,
          sub: syn.ability ? `새 능력 · ${syn.ability.name}` : syn.lore,
          life: triple ? 3.4 : 2.8,
          color: triple ? '#ffd36b' : '#8ad0ff',
        });
        this.flash = 0.4;
        sfx.evolve();
      }
    }
  }

  closeChest() {
    if (this.pendingLevelUps > 0) this.offerLevelUp();
    else this.paused = false;
  }

  setPaused(p: boolean) {
    if (!this.running || this.pendingLevelUps > 0) return;
    this.paused = p;
  }

  get build() {
    return {
      trophies: this.trophies, weapons: this.weapons, passives: this.passives, relics: this.relics, synergies: this.synergies, limits: this.limits, evolved: this.evolved };
  }

  get stats() {
    return [
      ['특성', this.ch.trait.name],
      ['최대 체력', `${Math.round(this.player.maxHp)}`],
      ['피해량', `${Math.round(this.might * 100)}%`],
      ['치명타', `${Math.round(this.critChance * 100)}% · ${this.critMult}배`],
      ['재사용 대기', `${Math.round(this.cdMult * 100)}%`],
      ['공격 범위', `${Math.round(this.areaMult * 100)}%`],
      ['이동 속도', `${Math.round((this.moveSpeed / 165) * 100)}%`],
      ['방어', `${this.armor}`],
      ['회복', `${this.regen.toFixed(1)}/초`],
      ['지속시간', `${Math.round(this.durMult * 100)}%`],
      ['경험치', `${Math.round(this.xpMult * 100)}%`],
      ['획득 범위', `${Math.round(this.magnet)}`],
    ];
  }

  // ---------- stats ----------
  private pl(id: PassiveId) {
    return this.passives.get(id) ?? 0;
  }
  private meta(id: MetaId) {
    return this.cfg?.meta[id] ?? 0;
  }
  private snack(id: SnackId) {
    return this.cfg?.snacks?.includes(id) ?? false;
  }
  private get ch() {
    return this.cfg!.character;
  }
  private trait(id: string) {
    return this.cfg?.character.id === id;
  }
  private maxHpFor(vit: number) {
    return 120 + this.ch.maxHp + this.meta('hp') * 10 + 20 * vit + (this.snack('gimbap') ? 25 : 0);
  }
  private refreshMaxHp(heal: number) {
    this.player.maxHp = this.maxHpFor(this.pl('vitality'));
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
  }
  // 실제 효과에 쓰는 전리품 레벨: 5콤보가 켜지면 최대 레벨을 넘어 +1
  private tl(id: TrophyId) {
    const lv = this.trophies.get(id) ?? 0;
    return lv && this.trophyCombos.has('graduate') ? lv + GRAD_LV_BONUS : lv;
  }
  private get gradDmg() {
    return this.trophyCombos.has('graduate') ? GRAD_SKILL_DMG : 1;
  }
  private get might() {
    return (
      (1 + 0.1 * this.pl('might')) *
      (1 + 0.05 * this.meta('might')) *
      (this.snack('choco') ? 1.08 : 1) *
      this.ch.might *
      (1 + gritStats(this.tl('grit')).might) *
      (this.trophyCombos.has('graduate') ? 1.25 : 1) *
      (this.trophyCombos.has('tycoon') ? 1 + tycoonMight(this.shownGold) : 1) *
      (this.story?.liberation ? 1.2 : 1)
    );
  }
  private get cdMult() {
    return (1 - 0.08 * this.pl('haste')) * (1 - 0.03 * this.meta('haste')) * this.ch.cd * (this.relics.has('hourglass') ? 0.85 : 1);
  }
  private get areaMult() {
    return (1 + 0.1 * this.pl('area')) * (1 + 0.04 * this.meta('area')) * (this.relics.has('compass') ? 1.2 : 1) * (this.relics.has('eclipse') ? 1.1 : 1) * (this.trait('bomber') ? 1.1 : 1);
  }
  private get moveSpeed() {
    return 165 * (1 + 0.1 * this.pl('speed')) * (1 + 0.04 * this.meta('speed')) * (this.snack('energy') ? 1.08 : 1) * this.ch.speed * (this.relics.has('gale') ? 1.15 : 1) * (this.relics.has('gambler') ? 1.1 : 1);
  }
  private get magnet() {
    return 70 * (1 + 0.3 * this.pl('magnet')) * (1 + 0.15 * this.meta('magnet')) * (this.relics.has('compass') ? 2 : 1) * (this.trait('lampkeeper') ? 1.2 : 1);
  }
  private get armor() {
    return this.pl('armor') + this.ch.armor + this.meta('armor') + (this.relics.has('gale') ? 2 : 0);
  }
  private get regen() {
    return 0.4 * this.pl('regen') + 0.2 * this.meta('regen') + (this.relics.has('phoenix') ? 2 : 0);
  }
  private get amount() {
    return this.pl('amount') + (this.relics.has('hourglass') ? 1 : 0);
  }
  private get critChance() {
    return 0.08 + 0.04 * this.pl('luck') + 0.02 * this.meta('crit') + (this.relics.has('berserk') ? 0.1 : 0) + (this.relics.has('gambler') ? 0.08 : 0) + omrStats(this.tl('omr')).crit + (this.trophyCombos.has('perfect') ? 0.1 : 0);
  }
  private get durMult() {
    return (1 + 0.12 * this.pl('duration')) * (1 + 0.05 * this.meta('duration')) * (this.relics.has('eclipse') ? 1.3 : 1);
  }
  private get xpMult() {
    const ticket = this.tl('ticket');
    return (
      (1 + 0.08 * this.pl('wisdom') + 0.08 * this.meta('growth')) *
      (this.relics.has('sage') ? 1.25 : 1) *
      (this.trait('lampkeeper') ? 1.15 : 1) *
      (ticket ? 1 + ticketStats(ticket).xp : 1)
    );
  }
  private get goldMult() {
    const cash = this.tl('money1');
    const ticket = this.tl('ticket');
    return (1 + 0.15 * this.meta('gold')) * (this.relics.has('sage') ? 1.25 : 1) * (cash ? 1 + cashStats(cash).gold : 1) * (ticket ? 1 + ticketStats(ticket).gold : 1);
  }
  private get critMult() {
    return (this.relics.has('berserk') ? 3 : 2) + omrStats(this.tl('omr')).critDmg;
  }
  private weaponMult(id: WeaponId) {
    let m = 1 + LIMIT_BONUS * (this.limits.get(id) ?? 0);
    if (id === 'aura' && this.synergies.has('purgatory')) m *= 1.5;
    if (id === 'whip' && this.synergies.has('bladestorm')) m *= 1.3;
    if ((id === 'axe' || id === 'cross') && this.synergies.has('crusade')) m *= 1.4;
    if (id === 'spirit' && this.synergies.has('ghostfire')) m *= 1.4;
    if ((id === 'fire' || id === 'frost' || id === 'lightning') && this.synergies.has('elements')) m *= 1.4;
    if ((id === 'orbit' || id === 'axe' || id === 'whip') && this.synergies.has('armory')) m *= 1.35;
    if ((id === 'aura' || id === 'cross' || id === 'beam') && this.synergies.has('heaven')) m *= 1.3;
    return m;
  }

  // ---------- input ----------
  private bindInput() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
      if (e.key.startsWith('Arrow')) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.joy || !this.running) return;
      this.canvas.setPointerCapture(e.pointerId);
      this.joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.joy && this.joy.id === e.pointerId) {
        this.joy.x = e.clientX;
        this.joy.y = e.clientY;
      }
    });
    const end = (e: PointerEvent) => {
      if (this.joy && this.joy.id === e.pointerId) this.joy = null;
    };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
  }

  private readMove(): [number, number] {
    let x = 0;
    let y = 0;
    const k = this.keys;
    if (k.has('a') || k.has('arrowleft') || k.has('ㅁ')) x -= 1;
    if (k.has('d') || k.has('arrowright') || k.has('ㅇ')) x += 1;
    if (k.has('w') || k.has('arrowup') || k.has('ㅈ')) y -= 1;
    if (k.has('s') || k.has('arrowdown') || k.has('ㄴ')) y += 1;
    const pad = navigator.getGamepads?.().find((g) => g && g.connected);
    if (pad) {
      let ax = pad.axes[0] ?? 0;
      let ay = pad.axes[1] ?? 0;
      if (pad.buttons[14]?.pressed) ax = -1;
      if (pad.buttons[15]?.pressed) ax = 1;
      if (pad.buttons[12]?.pressed) ay = -1;
      if (pad.buttons[13]?.pressed) ay = 1;
      const m = Math.hypot(ax, ay);
      if (m > 0.2) {
        const k = Math.min(1, m) / m;
        return [ax * k, ay * k];
      }
    }
    if (this.joy) {
      const dx = this.joy.x - this.joy.ox;
      const dy = this.joy.y - this.joy.oy;
      const d = Math.hypot(dx, dy);
      if (d > 8) {
        const m = Math.min(1, d / 50);
        return [(dx / d) * m, (dy / d) * m];
      }
    }
    const len = Math.hypot(x, y);
    return len > 0 ? [x / len, y / len] : [0, 0];
  }

  // ---------- update ----------
  private idle(dt: number) {
    this.cam.x += 22 * dt;
    this.cam.y += 8 * dt;
    this.player.x = this.cam.x;
    this.player.y = this.cam.y;
    this.updateParticles(dt);
  }

  private update(dt: number) {
    // 5콤보 연출(첫 발동 · 졸업 선언 컷인) 동안에는 시간이 멈춘다
    if (this.gradFrozen) {
      this.updateGradFrozen(this.rdt);
      return;
    }
    // 피날레 「해방 선언」 컷인 동안에도 시간이 멈춘다
    if (this.finaleFrozen) {
      this.updateFinaleFrozen(this.rdt);
      return;
    }
    if (this.grad.pending) {
      this.grad.pending = false;
      this.startGradIntro();
      return;
    }
    this.time += dt;
    if (this.story) this.updateStory(dt);
    if (this.finale) this.updateFinale(dt);
    const p = this.player;

    const [mx, my] = this.readMove();
    p.moving = mx !== 0 || my !== 0;
    if (p.moving) {
      p.x += mx * this.moveSpeed * dt;
      p.y += my * this.moveSpeed * dt;
      const l = Math.hypot(mx, my);
      p.dirX = mx / l;
      p.dirY = my / l;
      if (Math.abs(mx) > 0.15) p.facing = mx > 0 ? 1 : -1;
      p.step += dt * 8;
      if (Math.random() < dt * 8) this.dust(p.x, p.y + 18);
    }
    p.iframes = Math.max(0, p.iframes - dt);
    p.hurt = Math.max(0, p.hurt - dt);
    p.hp = Math.min(p.maxHp, p.hp + this.regen * dt);
    this.healBudget = Math.min(8, this.healBudget + dt * 8);

    // 이동 방향을 조금 앞서 보여주는 카메라
    const lk = Math.min(1, dt * 2.5);
    this.lead.x += ((p.moving ? p.dirX * 46 : 0) - this.lead.x) * lk;
    this.lead.y += ((p.moving ? p.dirY * 34 : 0) - this.lead.y) * lk;
    this.cam.x += (p.x + this.lead.x - this.cam.x) * Math.min(1, dt * 10);
    this.cam.y += (p.y + this.lead.y - this.cam.y) * Math.min(1, dt * 10);
    this.shake = Math.max(0, this.shake - dt * 30);
    this.warnPulse = Math.max(0, this.warnPulse - dt);
    this.pickChainT += dt;
    if (p.hp < p.maxHp * 0.3 && p.hp > 0) {
      this.heartT -= dt;
      if (this.heartT <= 0) {
        this.heartT = 0.4 + (p.hp / p.maxHp) * 2;
        sfx.heartbeat();
      }
    }
    this.flash = Math.max(0, this.flash - dt * 3);

    this.spawn(dt);
    this.updateEvent(dt);
    this.buildGrid();
    this.updateEnemies(dt);
    for (const tool of Object.values(this.tools)) tool.t = Math.max(0, tool.t - dt);
    if (this.finale) {
      // 피날레 연출 동안에는 필기구 · 전리품 스킬이 쉰다: 빌런 총집합은 맞지도 않고, 전리품 합체를 가리지 않게
      const orbit = this.weapons.get('orbit');
      if (orbit) this.orbitAngle += this.orbitParams(orbit, this.evolved.has('orbit')).speed * dt;
    } else {
      this.updateWeapons(dt);
      this.updateTrophies(dt);
    }
    this.updatePaperRing(dt);
    this.updateSweeps(dt);
    this.updateSticky();
    this.updateProjectiles(dt);
    this.updateEnemyShots(dt);
    this.updateHazards(dt);
    this.updateClouds(dt);
    this.updateZones(dt);
    this.updateBombs(dt);
    this.updatePickups(dt);
    this.updateParticles(dt);

    for (const t of this.texts) {
      t.life -= dt;
      t.y += t.vy * dt;
      t.vy *= 0.92;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const f of this.fx) f.life -= dt;
    this.fx = this.fx.filter((f) => f.life > 0);
    for (const d of this.decals) d.life -= dt;
    this.decals = this.decals.filter((d) => d.life > 0);
    if (this.banner) {
      this.banner.life -= dt;
      // 기다리는 알림이 있으면 지금 알림은 짧게 보여주고 넘긴다
      if (this.bannerQueue.length) this.banner.life = Math.min(this.banner.life, 1.1);
      if (this.banner.life <= 0) this.banner = this.bannerQueue.shift() ?? null;
    }
    if (this.libBell) {
      this.libBell.t += dt / (this.slowmo > 0 ? 0.3 : 1);
      if (this.libBell.t >= LIB_BELL_DUR) this.libBell = null;
    }
    if (this.ejects.length) {
      const rd = dt / (this.slowmo > 0 ? 0.3 : 1);
      for (const ej of this.ejects) {
        ej.t += rd;
        ej.x += ej.vx * rd;
        ej.y += ej.vy * rd;
        ej.vy += 1300 * rd;
        ej.rot += ej.spin * rd;
      }
      this.ejects = this.ejects.filter((ej) => ej.t < EJECT_LIFE);
    }
    for (const st of this.deathStamps) {
      st.t += dt / (this.slowmo > 0 ? 0.3 : 1);
      if (!st.landed && st.t >= DEATH_STAMP_LAND) {
        st.landed = true;
        this.shake = Math.max(this.shake, 9);
        sfx.stamp();
        // 인주가 튄다
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + Math.random() * 0.5;
          const sp = 90 + Math.random() * 120;
          this.particles.push({ x: st.x, y: st.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, life: 0.45, max: 0.45, color: st.color, size: 3 + Math.random() * 3, grav: 0, glow: false });
        }
      }
    }
    if (this.deathStamps.length) this.deathStamps = this.deathStamps.filter((st) => st.t < DEATH_STAMP_LIFE);
    if (this.bossIntro) {
      const bi = this.bossIntro;
      bi.life -= dt / (this.slowmo > 0 ? 0.3 : 1);
      if (isVillain(bi.tier)) {
        const age = bi.max - bi.life;
        if (!bi.landed && age >= WANTED_DROP) {
          bi.landed = true;
          this.shake = Math.max(this.shake, 7);
          sfx.poster();
        }
        if (!bi.stamped && age >= WANTED_STAMP) {
          bi.stamped = true;
          sfx.stamp();
        }
      }
      if (bi.life <= 0) this.bossIntro = null;
    }
    this.enemies = this.enemies.filter((e) => !e.dead);

    if (p.hp <= 0) {
      if (this.revives > 0) {
        this.revive();
      } else {
        p.hp = 0;
        this.finish(false);
        return;
      }
    }
    if (!this.story && !this.cleared && this.time >= VICTORY_TIME) this.startOvertime();
    // 피날레 연출 중에는 레벨업 창을 미뤘다가 완주 보상 창을 닫은 뒤에 띄운다
    if (this.pendingLevelUps > 0 && !this.paused && !this.finale) this.offerLevelUp();
    this.emitHud();
  }

  // 10분 = 방학 클리어. 게임은 끝나지 않고 '보충수업'으로 넘어가 급격히 어려워진다
  private startOvertime() {
    this.cleared = true;
    this.announce({ text: '방학 취소! 보충수업 시작', sub: '지금부터 진짜 지옥이다 · 버틸수록 더 어려워진다', life: 3.4, color: '#ff4a5a' }, true);
    this.flash = 0.7;
    this.shake = 16;
    sfx.bell();
    sfx.boss();
    setIntensity(3);
  }

  // 보스 등장 연출: 위아래 검은 띠 + 이름표, 잠깐 느려진다
  private startEvent(kind: EventKind) {
    const info = EVENT_INFO[kind];
    this.event = { kind, life: info.dur, max: info.dur, tick: 0.6 };
    this.announce({ text: info.text, sub: info.sub, life: 2.6, color: info.color }, true);
    this.warnPulse = Math.max(this.warnPulse, 1.5);
    sfx.siren();
  }

  private randomEvent() {
    const kinds: EventKind[] = ['blackout', 'quiz', 'rush'];
    this.startEvent(kinds[Math.floor(Math.random() * kinds.length)]);
  }

  private updateEvent(dt: number) {
    const t = this.time;
    if (!this.story) {
      if (this.eventIdx < EVENTS.length && t >= EVENTS[this.eventIdx].t) {
        this.startEvent(EVENTS[this.eventIdx].kind);
        this.eventIdx++;
      }
      if (t >= VICTORY_TIME && t >= this.nextOtEvent) {
        this.nextOtEvent += 50;
        this.randomEvent();
      }
    }
    const ev = this.event;
    if (!ev) return;
    ev.life -= dt;
    if (ev.kind === 'quiz') {
      ev.tick -= dt;
      if (ev.tick <= 0) {
        ev.tick = 0.42;
        const p = this.player;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() < 0.35 ? 0 : 40 + Math.random() * 220;
        this.warnCircle(p.x + p.dirX * 50 + Math.cos(a) * r, p.y + p.dirY * 50 + Math.sin(a) * r, 52, 0.95, this.bossDmg(9), '#ff3a3a');
      }
    }
    if (ev.life <= 0) this.event = null;
  }

  // 정전 강도 (0~1): 서서히 꺼졌다가 서서히 켜진다
  private get blackout() {
    const ev = this.event;
    if (!ev || ev.kind !== 'blackout') return 0;
    return Math.min(1, (ev.max - ev.life) / 0.6, ev.life / 1.2);
  }

  private startBossIntro(tier: number, duo = false, again = false) {
    // 수능 빌런은 현상수배 전단이 떨어지고 도장이 찍히는 동안 조금 더 길게
    const life = isVillain(tier) ? 3 : 2.6;
    this.bossIntro = { tier, life, max: life, duo, again, landed: false, stamped: false };
    if (this.banner && this.banner.life > 0.3) this.banner.life = 0.3;
    this.slowmo = Math.max(this.slowmo, 0.7);
  }

  // 보충수업 도중 스스로 하교하면 결과 화면으로 (방학 보상 포함)
  retire() {
    if (!this.running || !this.cleared) return;
    this.paused = false;
    this.finish(true);
  }

  // 난이도 시간: 일반 모드는 버틴 시간 그대로, 스토리 모드는 교시 진행에 맞춘 값 (자유 시간은 10분 + 자유 시간)
  private get dtime() {
    const st = this.story;
    if (!st) return this.time;
    return st.phase === 'free' ? VICTORY_TIME + st.free : st.diff;
  }
  private get overMinutes() {
    return Math.max(0, (this.dtime - VICTORY_TIME) / 60);
  }
  // 보충수업 잔몹 체력: 후반 강화(3배)에 이어 분마다 1.25배씩
  private get otHp() {
    return this.dtime >= VICTORY_TIME ? Math.pow(1.25, this.overMinutes) : 1;
  }
  // 보충수업 공격력 (잔몹 · 보스 공통): 10분에 1.2배로 뛰고, 15분까지 천천히 올라 1.4배에서 멈춘다
  private get otDmg() {
    if (this.dtime < VICTORY_TIME) return 1;
    return 1.2 + (OT_DMG_CAP - 1.2) * Math.min(1, this.overMinutes / OT_DMG_RAMP);
  }
  // 공격력이 시간에 따라 오르는 몫은 10분에서 멈춘다 (보충수업에서는 otDmg만 오른다)
  private get dmgTime() {
    return Math.min(this.dtime, VICTORY_TIME);
  }
  private get otSpeed() {
    return this.dtime >= VICTORY_TIME ? Math.min(1.6, 1.1 + 0.05 * this.overMinutes) : 1;
  }
  // 보충수업 보스 체력: 등장 순서 · 시간에 따라 오르는 몫에 분마다 1.1배를 더해 잔몹과 상승폭을 맞춘다
  private get otBossHp() {
    return this.dtime >= VICTORY_TIME ? Math.pow(1.1, this.overMinutes) : 1;
  }
  // 초반 완화: 시작할 때 EASE_START배에서 EASE_TIME초까지 서서히 1배로 올라간다
  private get earlyEase() {
    return Math.min(1, EASE_START + (1 - EASE_START) * (this.dtime / EASE_TIME));
  }
  // 후반 강화 진행도: LATE_FROM초부터 10분까지 0 → 1 (S자: 처음과 끝은 완만하고 7분 무렵 가장 가파르다)
  private get lateRamp() {
    const k = Math.min(1, Math.max(0, (this.dtime - LATE_FROM) / (VICTORY_TIME - LATE_FROM)));
    return k * k * (3 - 2 * k);
  }
  private get lateMobHp() {
    return 1 + LATE_MOB_HP * this.lateRamp;
  }
  // 보스 체력이 시간에 따라 오르는 몫 (정규 시험 · 시크릿 · 빌런 공통): 첫 보스는 가볍게, 뒤로 갈수록 무겁게
  private get bossTimeHp() {
    const t = this.dtime;
    const ease = Math.min(1, BOSS_EASE_START + (1 - BOSS_EASE_START) * (t / BOSS_EASE_TIME));
    return (1 + t / 240) * ease * (1 + LATE_BOSS_HP * this.lateRamp) * this.otBossHp;
  }

  private get enemyCap() {
    return this.dtime >= VICTORY_TIME ? MAX_ENEMIES_OVERTIME : MAX_ENEMIES;
  }

  private revive() {
    const p = this.player;
    this.revives--;
    p.hp = p.maxHp * 0.6;
    p.iframes = 2.5;
    this.nova(p.x, p.y, 320, 9999, '#ffe9a0');
    this.announce({ text: '재시험!', sub: '한 번 더 기회가 주어졌다', life: 2.4, color: '#ffe9a0' }, true);
    sfx.evolve();
  }

  private nova(x: number, y: number, r: number, dmg: number, color: string) {
    this.query(x, y, r, (e) => {
      if (e.kind === 'reaper') this.hitEnemy(e, 300, x, y, 0, null);
      else this.hitEnemy(e, dmg, x, y, 600, null);
    });
    this.fx.push({ kind: 'nova', x, y, life: 0.6, max: 0.6, dir: 0, len: 0, r, color, seed: 0 });
    this.shake = 14;
    this.flash = 0.6;
  }

  // ======================= 스토리 모드: 수능 보러 가는 날 =======================
  // 쉬는 시간 · 점심시간에는 잔몹이 덜 나온다 (1교시 전 입실 시간은 그대로)
  private get storyRate() {
    const st = this.story;
    if (!st || st.phase !== 'wave' || st.stage === 0) return 1;
    const stage = STORY_STAGES[st.stage];
    if (st.clock >= stage.start) return 1;
    return st.clock >= LUNCH.start && st.clock < LUNCH.end ? 0.4 : 0.6;
  }

  private updateStory(dt: number) {
    const st = this.story!;
    st.t += dt;
    if (st.phase === 'wave') {
      const stage = STORY_STAGES[st.stage];
      const prog = Math.min(1, st.t / stage.wave);
      st.clock = waveClock(stage, stageFrom(st.stage), prog);
      st.diff = st.diff0 + (stage.anchor - st.diff0) * prog;
      // 예비령: 시작 5분 전 문제지 배부 (차임) → 본령: 시험 시작 (종)
      if (st.prepped < st.stage && st.clock >= stage.start - PREP_LEAD && st.clock < stage.start) {
        st.prepped = st.stage;
        // 올해는 매 교시 안경 점검까지 (AI 스마트안경 대책)
        this.announce({ text: '예비령', sub: `${stage.period} ${stage.subject} 문제지 배부 · 안경 점검 · 본령 전까지 넘기지 마세요`, life: 2.6, color: '#b8e0ff' });
        sfx.chime();
      }
      if (st.announced < st.stage && st.clock >= stage.start) {
        st.announced = st.stage;
        this.announce({ text: `${stage.period} · ${stage.subject}`, sub: `본령 · ${stage.flavor}`, life: 3, color: '#8ad0ff' });
        sfx.bell();
        setIntensity(1);
      }
      if (st.lunch === 0 && st.clock >= LUNCH.start) {
        st.lunch = 1;
        const p = this.player;
        const heal = Math.round(p.maxHp * 0.4);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        this.texts.push({ x: p.x, y: p.y - 40, vy: -40, text: `+${heal}`, life: 1.2, max: 1.2, color: '#7dff9a', size: 18 });
        this.announce({ text: '점심시간!', sub: '싸 온 도시락 먹고 체력 40% 회복 · 잠깐 숨 돌리기', life: 3, color: '#7dff9a' });
        sfx.heal();
      }
      if (st.lunch === 1 && st.clock >= LUNCH.end) {
        st.lunch = 2;
        this.announce({ text: '점심시간 끝', sub: `곧 ${stage.period} ${stage.subject} · 자리로 돌아가세요`, life: 2.4, color: '#ffe46a' });
      }
      // 4교시: 한국사가 끝나면 탐구 영역 (문제지를 바꿔 끼우는 시간)
      if (st.stage === 3 && !st.tamgu && st.clock >= TAMGU_START) {
        st.tamgu = true;
        this.announce({ text: '탐구 영역 시작', sub: '한국사 문제지 회수 · 선택 과목 순서를 어기면 부정행위', life: 2.6, color: '#8ad0ff' });
        sfx.chime();
      }
      // 2교시부터는 시험 도중에 한 번씩 기믹 이벤트
      if (!st.event && st.stage >= 1 && prog >= 0.45 && st.clock >= stage.start) {
        st.event = true;
        this.randomEvent();
      }
      if (!st.warned && st.t >= stage.wave - 3) {
        st.warned = true;
        this.announce({ text: `시험 종료 ${VILLAIN_LEAD}분 전…`, sub: VILLAIN_WARN[stage.bosses[0]] ?? '무언가 다가온다', life: 2.6, color: '#5ab0ff' }, true);
        this.warnPulse = 3;
        sfx.siren();
      }
      if (st.t >= stage.wave) this.spawnStoryVillains();
    } else if (st.phase === 'boss') {
      // 빌런과 싸우는 동안 시계는 종료 1분 전까지 천천히 다가간다
      const stage = STORY_STAGES[st.stage];
      st.clock = stage.end - VILLAIN_LEAD + (VILLAIN_LEAD - 1) * (1 - Math.exp(-st.t / 45));
      st.diff = Math.min(VICTORY_TIME - 1, st.diff + 0.25 * dt);
      if (st.bosses.every((e) => e.dead)) this.clearStage();
    } else if (st.phase === 'free') {
      st.free += dt;
      this.updateFreeTime(dt);
    }
  }

  private spawnStoryVillains() {
    const st = this.story!;
    const stage = STORY_STAGES[st.stage];
    st.phase = 'boss';
    st.t = 0;
    st.bosses = this.spawnVillains(stage.bosses, false);
    this.startBossIntro(stage.bosses[0], stage.bosses.length > 1);
    this.shake = 12;
    sfx.bell();
    sfx.boss();
    setIntensity(2);
  }

  // 빌런 무리를 화면 밖에서 불러낸다 (듀오는 서로 반대편에서). again: 자유 시간에 돌아온 빌런
  private spawnVillains(tiers: number[], again: boolean): Enemy[] {
    const st = this.story!;
    const p = this.player;
    const a0 = Math.random() * Math.PI * 2;
    const d = Math.hypot(this.viewW, this.viewH) / 2 + 40;
    const list = tiers.map((tier, i) => {
      const a = a0 + (i * Math.PI * 2) / tiers.length;
      const e = this.spawnEnemy('reaper', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
      const def = VILLAIN_DEFS[tier];
      e.tier = tier;
      e.r = def.r;
      e.speed = def.speed + (again ? 10 + st.villains * 3 : 0);
      const hp = again ? (4 + st.villains * 1.5) * (tiers.length > 1 ? 0.6 : 1) : def.hp;
      e.maxHp = e.hp = ENEMY_DEFS.reaper.hp * hp * BOSS_HP * this.bossTimeHp;
      if (again) {
        e.dmg *= 1.2;
        e.xp = 300;
      }
      if (tier === 11) e.lives = 1;
      this.onDiscover('villain', String(tier));
      return e;
    });
    if (list.length === 2) {
      list[0].partner = list[1];
      list[1].partner = list[0];
    }
    return list;
  }

  private clearStage() {
    const st = this.story!;
    const stage = STORY_STAGES[st.stage];
    st.clock = stage.end;
    st.cleared = st.stage + 1;
    st.bosses = [];
    if (st.stage === STORY_STAGES.length - 1) {
      this.startFinale();
      return;
    }
    const next = STORY_STAGES[st.stage + 1];
    this.announce({ text: `${stage.period} 종료!`, sub: `종료령 · ${breakName(stage.end)} · 다음은 ${next.period} ${next.subject}`, life: 3, color: '#ffe46a' });
    sfx.bell();
    st.stage++;
    st.phase = 'wave';
    st.t = 0;
    st.diff0 = st.diff;
    st.warned = false;
    st.event = false;
    setIntensity(1);
  }

  // ---------- 피날레 ----------
  private get finaleFrozen() {
    const f = this.finale;
    return !!f && f.cut >= 0 && f.cut < FIN_CUT;
  }

  // 5교시 빌런이 쓰러진 순간: 잔몹이 사라지고 고요해진다
  private startFinale() {
    const st = this.story!;
    st.phase = 'finale';
    st.t = 0;
    this.finale = { t: 0, cut: -1, after: -1, gifts: [], combos: [] };
    this.watchSweep = null;
    this.teaT = 0;
    for (const e of this.enemies) {
      if (e.dead || e.kind === 'reaper') continue;
      e.dead = true;
      if (this.fx.length < 300) this.fx.push({ kind: 'puff', x: e.x, y: e.y, life: 0.6, max: 0.6, dir: 0, len: 0, r: e.r * 2.4, color: '#ffffff', seed: Math.random() * 1000 });
    }
    this.enemyShots = [];
    this.hazards = [];
    this.clouds = [];
    this.event = null;
    this.announce({ text: '5교시 종료!', sub: '…그런데 시험장이 아직 시끄럽다?', life: 2.2, color: '#ffe46a' }, true);
    sfx.bell();
    setIntensity(1);
  }

  private updateFinale(dt: number) {
    const f = this.finale!;
    const prev = f.t;
    f.t += dt;
    const at = (x: number) => prev < x && f.t >= x;
    if (f.t >= FIN_TICKET0 && f.t < FIN_TICKET && this.particles.length < 800) {
      // 날아오는 수험표 뒤로 반짝이 꼬리
      const [x, y] = this.ticketFlight(f.t);
      this.particles.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, life: 0.5, max: 0.5, color: Math.random() < 0.5 ? '#9ac0ff' : '#fff8c0', size: 4, grav: 0, glow: true });
    }
    if (at(FIN_TICKET)) this.finaleTicket();
    if (at(FIN_SUMMON)) this.summonPhantoms();
    if (at(FUSE_POP)) this.fillStoryLoot();
    for (let i = 0; i < STORY_LOOT.length; i++) if (at(FUSE_POP + i * FUSE_GAP)) sfx.ping(i);
    if (at(FUSE_STAR)) sfx.ice();
    if (at(FUSE_HIT)) this.fuseHit();
    if (f.cut < 0 && f.t >= FIN_CAST) {
      // 해방 선언: 컷인이 나오는 동안 시간이 멈춘다
      f.cut = 0;
      this.flash = Math.max(this.flash, 0.6);
      sfx.cutin();
      return;
    }
    if (f.after >= 0) {
      const pa = f.after;
      f.after += dt;
      if (pa < FIN_STAMP && f.after >= FIN_STAMP) {
        this.flash = Math.max(this.flash, 0.7);
        this.shake = Math.max(this.shake, 16);
        sfx.stamp();
      }
      if (f.after >= FIN_END) this.endFinale();
    }
  }

  // 빌런 총집합: 지금까지 쓰러뜨린 빌런이 한꺼번에 둘러싼다 (공격하지 않고 다가오기만 한다)
  private summonPhantoms() {
    const p = this.player;
    const r = Math.max(150, Math.min(300, Math.min(this.viewW, this.viewH) / 2 - 50));
    VILLAIN_TIERS.forEach((tier, i) => {
      const a = -Math.PI / 2 + (i / VILLAIN_TIERS.length) * Math.PI * 2;
      const e = this.spawnEnemy('reaper', p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
      e.tier = tier;
      e.phantom = true;
      e.r = VILLAIN_DEFS[tier].r;
      e.hp = e.maxHp = 1;
      this.fx.push({ kind: 'puff', x: e.x, y: e.y, life: 0.7, max: 0.7, dir: 0, len: 0, r: 80, color: '#ffffff', seed: Math.random() * 1000 });
    });
    this.announce({ text: '빌런 총집합!', sub: '쓰러뜨린 빌런들이 몰려왔다 · 모은 전리품을 하나로!', life: 2.4, color: '#ff6a5a' }, true);
    this.warnPulse = 2;
    this.shake = 12;
    sfx.siren();
    sfx.boss();
  }

  // 컷인 동안: 연출 시계만 실제 시간으로 흐른다
  private updateFinaleFrozen(dt: number) {
    const f = this.finale!;
    this.shake = Math.max(0, this.shake - dt * 30);
    this.flash = Math.max(0, this.flash - dt * 3);
    f.cut += dt;
    if (f.cut >= FIN_CUT) {
      f.cut = FIN_CUT;
      f.after = 0;
      // 시간이 다시 흐르는 순간: 시험 종료 종과 함께 시험지 폭풍이 빌런들을 쓸어 간다
      const p = this.player;
      this.paperRing = { x: p.x, y: p.y, t: 0, dur: 1.2, R: Math.hypot(this.viewW, this.viewH) / 2 + 80, dmg: 99999, hit: new Set(), freeze: 0 };
      this.flash = 1;
      this.shake = 14;
      sfx.bell();
      sfx.domain();
    }
  }

  // 수험표가 마지막 빌런이 쓰러진 자리에서 포물선을 그리며 학생에게 날아온다
  private ticketFlight(t: number): [number, number] {
    const p = this.player;
    const d = this.finaleDrop ?? { x: p.x + 160, y: p.y - 40 };
    const k = Math.min(1, Math.max(0, (t - FIN_TICKET0) / (FIN_TICKET - FIN_TICKET0)));
    const e = k * k * (3 - 2 * k);
    return [d.x + (p.x - d.x) * e, d.y + (p.y - 20 - d.y) * e - Math.sin(k * Math.PI) * 90];
  }

  // 마지막 전리품: 종합 선물 세트가 떨어뜨린 수험표가 학생 손에 들어온다
  private finaleTicket() {
    const f = this.finale!;
    const p = this.player;
    const cur = this.trophies.get('ticket') ?? 0;
    if (cur < TROPHY_MAX) {
      this.trophies.set('ticket', cur + 1);
      f.gifts.push('ticket');
    }
    this.texts.push({ x: p.x, y: p.y - 58, vy: -30, text: '수험표 획득!', life: 1.2, max: 1.2, color: '#9ac0ff', size: 16 });
    this.fx.push({ kind: 'nova', x: p.x, y: p.y, life: 0.4, max: 0.4, dir: 0, len: 0, r: 90, color: '#9ac0ff', seed: 0 });
    sfx.chest();
    this.emitHud();
  }

  // 합체 직전: 줍지 못한 전리품이 있어도 다섯 개를 모두 채운다 (바닥에 남은 빌런 전리품은 거둬 간다)
  private fillStoryLoot() {
    const f = this.finale!;
    this.pickups = this.pickups.filter((pk) => {
      if (pk.kind !== 'trophy') return true;
      const id = trophyForBoss(pk.value);
      return !id || !STORY_LOOT.includes(id);
    });
    for (const id of STORY_LOOT) {
      if ((this.trophies.get(id) ?? 0) > 0) continue;
      this.trophies.set(id, 1);
      f.gifts.push(id);
    }
    for (const c of TROPHY_COMBOS) {
      if (this.trophyCombos.has(c.id) || !trophyComboReady(c, this.trophies)) continue;
      this.trophyCombos.add(c.id);
      this.onDiscover('combo', c.id);
      f.combos.push(c.id);
    }
    this.emitHud();
  }

  // 다섯 전리품이 하나로: 시험 종료 종이 된다
  private fuseHit() {
    const p = this.player;
    this.flash = Math.max(this.flash, 0.8);
    this.shake = Math.max(this.shake, 10);
    this.fx.push({ kind: 'nova', x: p.x, y: p.y - 16, life: 0.5, max: 0.5, dir: 0, len: 0, r: 170, color: '#ffd23f', seed: 0 });
    for (let i = 0; i < 30 && this.particles.length < 840; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 120 + Math.random() * 220;
      this.particles.push({ x: p.x, y: p.y - 60, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0.9, max: 0.9, color: GRAD_CONFETTI[i % GRAD_CONFETTI.length], size: 5, grav: 260, glow: false, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 18 });
    }
    this.texts.push({ x: p.x, y: p.y + 34, vy: -12, text: '전리품 합체!', life: 1.1, max: 1.1, color: '#ffd23f', size: 18 });
    sfx.evolve();
    sfx.bell();
  }

  // 빌런 하나가 시험지 폭풍에 휩쓸려 사라진다
  private popPhantom(e: Enemy) {
    e.dead = true;
    const spr = this.spriteFor(e);
    const frame = Math.floor(e.anim) % spr.frames.length;
    // 레드카드 퇴장: 그 자리에 레드카드가 번쩍 들리고, 빌런은 빙글빙글 돌며 화면 밖으로 날아간다
    const dir = e.x >= this.player.x ? 1 : -1;
    this.ejects.push({
      x: e.x,
      y: e.y,
      vx: dir * (240 + Math.random() * 140),
      vy: -560 - Math.random() * 160,
      rot: 0,
      spin: dir * (8 + Math.random() * 6),
      t: 0,
      img: spr.frames[frame],
      cx: e.x,
      cy: e.y - e.r,
    });
    for (let i = 0; i < 22 && this.particles.length < 840; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 100 + Math.random() * 240;
      const paper = i % 3 === 0;
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 120,
        life: 1.1,
        max: 1.1,
        color: paper ? '#f6f2e4' : GRAD_CONFETTI[i % GRAD_CONFETTI.length],
        size: paper ? 7 : 5,
        grav: 240,
        glow: false,
        rot: Math.random() * 6,
        spin: (Math.random() - 0.5) * 18,
      });
    }
    this.shake = Math.max(this.shake, 10);
    sfx.whistle();
    sfx.boom();
  }

  // 피날레가 끝나면 해방 선언 능력을 받고 무한 자유 시간으로
  private endFinale() {
    const f = this.finale;
    this.finale = null;
    this.finaleDrop = null;
    for (const e of this.enemies) if (e.phantom && !e.dead) this.popPhantom(e);
    this.startFreeTime();
    this.paused = true;
    this.gold += 300 / this.goldMult;
    sfx.fanfare();
    this.emitHud();
    const rewards: ChestReward[] = [
      {
        icon: 'liberation',
        name: '해방 선언',
        desc: `${STORY_LOOT.map((id) => TROPHIES[id].name).join(' + ')} → 하나로! ${LIBERATION_DESC}`,
        color: '#ffd23f',
        evo: true,
      },
    ];
    for (const id of f?.gifts ?? []) {
      const def = TROPHIES[id];
      rewards.push({ icon: `trophy-${id}`, name: def.name, desc: `[${def.kind}] ${describeTrophy(id, this.tl(id))}${def.lore ? ` · ${def.lore}` : ''}`, color: def.color, evo: true });
    }
    for (const cid of f?.combos ?? []) {
      const c = TROPHY_COMBOS.find((x) => x.id === cid);
      if (c) rewards.push({ icon: 'trophy-combo', name: `전리품 조합 · ${c.name}`, desc: trophyComboText(c), color: '#b06aff', evo: true });
    }
    rewards.push({ icon: 'gold', name: '수능 완주 보상', desc: '용돈 +300원', color: '#ffd04a', evo: false });
    this.onChest(rewards, '전리품 합체! 해방 선언', 'SUNEUNG COMPLETE · 수능 완주');
  }

  private startFreeTime() {
    const st = this.story!;
    st.phase = 'free';
    st.done = true;
    st.t = 0;
    st.free = 0;
    st.nextVillain = 90;
    st.nextEvent = 40;
    st.villainWarned = false;
    st.liberation = true;
    st.libTimer = 8;
    this.cleared = true;
    this.nextElite = Math.max(this.nextElite, VICTORY_TIME + 10);
    this.nextSwarm = Math.max(this.nextSwarm, VICTORY_TIME + 20);
    this.announce({ text: '무한 자유 시간', sub: '이제부터는 끝이 없다 · 빌런이 몇 분마다 돌아온다', life: 3.2, color: '#ffd23f' });
    setIntensity(3);
  }

  private updateFreeTime(dt: number) {
    const st = this.story!;
    st.nextEvent -= dt;
    if (st.nextEvent <= 0) {
      st.nextEvent = 50;
      this.randomEvent();
    }
    // 돌아온 빌런: 처음엔 90초, 점점 짧아져 60초마다 (듀오는 둘이 함께)
    st.nextVillain -= dt;
    if (!st.villainWarned && st.nextVillain <= 3) {
      st.villainWarned = true;
      this.announce({ text: '빌런이 돌아온다…', sub: '시험이 끝나도 소음은 끝나지 않는다', life: 2.6, color: '#5ab0ff' }, true);
      this.warnPulse = 3;
      sfx.siren();
    }
    if (st.nextVillain <= 0) {
      st.villains++;
      st.villainWarned = false;
      st.nextVillain = Math.max(60, 90 - st.villains * 6);
      if (!st.villainBag.length) st.villainBag = [[8], [9], [10], [11, 12], [13]].sort(() => Math.random() - 0.5);
      const tiers = st.villainBag.pop()!;
      st.bosses = st.bosses.filter((e) => !e.dead).concat(this.spawnVillains(tiers, true));
      this.startBossIntro(tiers[0], tiers.length > 1, true);
      this.shake = 14;
      this.flash = 0.4;
      sfx.bell();
      sfx.boss();
    }
    // 해방 선언
    if (st.liberation) {
      st.libTimer -= dt;
      if (st.libTimer <= 0 && !this.bossIntro && !this.paperRing) {
        st.libTimer = LIB_CD * this.cdMult;
        this.castLiberation();
      }
    }
  }

  private castLiberation() {
    const p = this.player;
    this.paperRing = { x: p.x, y: p.y, t: 0, dur: 0.8, R: Math.max(this.viewW, this.viewH) * 0.75, dmg: 260 * this.otHp * this.lateMobHp, hit: new Set(), freeze: LIB_FREEZE };
    this.texts.push({ x: p.x, y: p.y - 50, vy: -26, text: '시험 종료!', life: 1.2, max: 1.2, color: '#ffd23f', size: 18 });
    // 보리차 한 모금만큼 회복
    const heal = Math.round(p.maxHp * LIB_HEAL);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    this.texts.push({ x: p.x + 18, y: p.y - 30, vy: -50, text: `+${heal}`, life: 0.9, max: 0.9, color: '#7dff9a', size: 16 });
    // 회복 반짝이가 학생 둘레에서 피어오른다
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = 8 + Math.random() * 22;
      this.particles.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.6, vx: Math.cos(a) * 20, vy: -70 - Math.random() * 70, life: 0.9, max: 0.9, color: i % 3 ? '#7dff9a' : '#e0ffe8', size: 3 + Math.random() * 3, grav: -30, glow: true });
    }
    this.libBell = { t: 0 };
    this.flash = Math.max(this.flash, 0.35);
    this.shake = Math.max(this.shake, 8);
    sfx.bell();
    sfx.domain();
  }

  // 시험지 폭풍: 고리가 지나간 적은 한 번씩 맞는다 (피날레의 빌런은 휩쓸려 사라진다)
  private updatePaperRing(dt: number) {
    const ring = this.paperRing;
    if (!ring) return;
    ring.t += dt;
    const k = Math.min(1, ring.t / ring.dur);
    const r = ring.R * (1 - Math.pow(1 - k, 2));
    for (const e of this.enemies) {
      if (e.dead || ring.hit.has(e.id)) continue;
      if (Math.hypot(e.x - ring.x, e.y - ring.y) > r + e.r) continue;
      ring.hit.add(e.id);
      if (e.phantom) this.popPhantom(e);
      else {
        this.hitEnemy(e, ring.dmg, ring.x, ring.y, 500, null);
        if (ring.freeze > 0) {
          this.chill(e, ring.freeze, ring.freeze);
          e.stopT = this.time + ring.freeze * this.durMult;
        }
      }
    }
    for (let i = 0; i < 4 && this.particles.length < 800; i++) {
      const a = Math.random() * Math.PI * 2;
      this.particles.push({
        x: ring.x + Math.cos(a) * r,
        y: ring.y + Math.sin(a) * r,
        vx: Math.cos(a) * 160,
        vy: Math.sin(a) * 160 - 60,
        life: 0.7,
        max: 0.7,
        color: i % 2 ? '#f6f2e4' : '#ffe9a0',
        size: 6,
        grav: 180,
        glow: false,
        rot: Math.random() * 6,
        spin: (Math.random() - 0.5) * 16,
      });
    }
    if (ring.t >= ring.dur) this.paperRing = null;
  }

  private updateClouds(dt: number) {
    const p = this.player;
    for (const c of this.clouds) {
      c.life -= dt;
      c.tick -= dt;
      if (c.tick > 0) continue;
      c.tick = 0.5;
      // 피어오르는 0.6초 동안은 예고만
      if (c.max - c.life >= 0.6 && p.iframes <= 0 && Math.hypot(p.x - c.x, p.y - c.y) < c.r + p.r * 0.4) this.damagePlayer(c.dmg, c.x, c.y);
    }
    this.clouds = this.clouds.filter((c) => c.life > 0);
  }

  // 스토리 HUD: 시험장 시계 + 지금 교시
  private storyHud(st: StoryState) {
    if (st.phase === 'free') {
      const s = Math.floor(st.free);
      return { clock: `+${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, label: '수능 끝 · 자유 시간', late: false, free: true };
    }
    if (st.phase === 'finale') return { clock: fmtClock(STORY_STAGES[STORY_STAGES.length - 1].end), label: '시험 종료', late: false, free: false };
    const stage = STORY_STAGES[st.stage];
    const label = st.clock < stage.start ? (st.stage === 0 ? '시험장 입실' : breakName(stageFrom(st.stage))) : `${stage.period} · ${stage.subject}`;
    return { clock: fmtClock(st.clock), label, late: st.phase === 'boss', free: false };
  }

  // ---------- 수능 빌런 기술 ----------
  // 다리떨기: 빌런에게서 학생 쪽으로 책상 지진이 갈라져 나간다 (폭주하면 세 갈래)
  private villainQuake(e: Enemy, side: boolean) {
    const p = this.player;
    const base = Math.atan2(p.y - e.y, p.x - e.x);
    const len = Math.min(640, Math.hypot(p.x - e.x, p.y - e.y) + 110);
    const n = 7;
    for (const off of side ? [0, -0.42, 0.42] : [0]) {
      const a = base + off;
      for (let i = 1; i <= n; i++) {
        const d = (i / n) * len;
        this.warnCircle(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 46, 0.65 + i * 0.09, this.bossDmg(13), '#ffb03a');
      }
    }
    this.say(e, '책상 지진!');
    sfx.warn();
  }

  // 기침: 부채꼴로 튀는 침방울
  private villainCough(e: Enemy, n: number) {
    const p = this.player;
    const base = Math.atan2(p.y - e.y, p.x - e.x);
    for (let i = 0; i < n; i++) this.shot(e.x, e.y - 14, base + (Math.random() - 0.5) * 0.9, 140 + Math.random() * 110, this.bossDmg(8), 'germ', 8, 3.2);
    sfx.bossShot();
  }

  // 기침 구름: 학생 근처에 피어올라 한동안 남는다
  private villainClouds(e: Enemy, n: number) {
    const p = this.player;
    for (let i = 0; i < n && this.clouds.length < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = i === 0 ? 0 : 80 + Math.random() * 120;
      this.clouds.push({ x: p.x + p.dirX * 30 + Math.cos(a) * r, y: p.y + p.dirY * 30 + Math.sin(a) * r, r: 66, life: 5.5, max: 5.5, tick: 0, dmg: this.bossDmg(7), seed: Math.random() * 1000 });
    }
    this.say(e, '콜록콜록!');
  }

  // AI 안경: 부채꼴로 훑고 지나가는 스캔 레이저
  private villainScan(e: Enemy, n: number) {
    const p = this.player;
    const base = Math.atan2(p.y - e.y, p.x - e.x);
    const flip = Math.random() < 0.5 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const a = base + flip * (i / (n - 1) - 0.5) * 1.15;
      this.warnLine(e.x + Math.cos(a) * 380, e.y + Math.sin(a) * 380, a, 380, 12, 0.7 + i * 0.1, this.bossDmg(15), '#3ad8ff', 0.25);
    }
    this.say(e, '정답 스캔 중…');
    sfx.warn();
  }

  // AI 안경: 학생이 갈 곳을 미리 계산해서 쏜다
  private villainPredict(e: Enemy, n: number) {
    const p = this.player;
    const sp = 270;
    const t = Math.hypot(p.x - e.x, p.y - e.y) / sp;
    const lead = p.moving ? this.moveSpeed * t * 0.55 : 0;
    const base = Math.atan2(p.y + p.dirY * lead - e.y, p.x + p.dirX * lead - e.x);
    for (let i = 0; i < n; i++) this.shot(e.x, e.y - 18, base + (n === 1 ? 0 : (i / (n - 1) - 0.5) * 0.22), sp, this.bossDmg(9), 'data', 7, 4);
    sfx.bossShot();
  }

  // 리트라이 고양이: 작년에 쓰던 커닝 페이퍼 한 장
  private villainCheat(e: Enemy, dmg: number) {
    const p = this.player;
    const a = Math.atan2(p.y - e.y, p.x - e.x) + (Math.random() - 0.5) * 0.25;
    this.shot(e.x, e.y - 10, a, 300, this.bossDmg(dmg), 'cheat', 6, 3.5);
    sfx.click();
  }

  // 리트라이 고양이: 옆자리 답안 훔쳐보기 (곁눈질 레이저, 가운데 줄은 학생을 노린다)
  private villainPeek(e: Enemy, n: number) {
    const p = this.player;
    const base = Math.atan2(p.y - e.y, p.x - e.x);
    for (let i = 0; i < n; i++) {
      const a = base + (n === 1 ? 0 : (i / (n - 1) - 0.5) * 0.5);
      this.warnLine(e.x + Math.cos(a) * 340, e.y + Math.sin(a) * 340, a, 340, 14, 0.85 + i * 0.06, this.bossDmg(14), '#ffd23f', 0.3);
    }
    this.say(e, '옆자리 답 좀 보자냥…');
    sfx.warn();
  }

  // 세무냥이: 찰칵 찍어 보낸 문제의 AI 답이 폰으로 도착, 말풍선 한 발 (한 글자씩 생성하듯 좌우로 흔들린다)
  private villainToken(e: Enemy, dmg: number) {
    const p = this.player;
    const a = Math.atan2(p.y - e.y, p.x - e.x) + Math.sin(e.burst * 1.3) * 0.18 + (Math.random() - 0.5) * 0.1;
    this.shot(e.x, e.y - 10, a, 300, this.bossDmg(dmg), 'token', 6, 3.5);
    sfx.click();
  }

  // 세무냥이: 가산세 폭탄
  private villainTax(e: Enemy, n: number) {
    const p = this.player;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = i === 0 ? 0 : 70 + Math.random() * 140;
      this.warnCircle(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 62, 1.2 + i * 0.06, this.bossDmg(15), '#ff5a3a');
    }
    this.say(e, '가산세 폭탄이다냥!');
    sfx.warn();
  }

  // 세무냥이: 냐옹 음파 고리 + 세금 고지서 부채꼴
  private villainMeow(e: Enemy, n: number) {
    this.ring(e.x, e.y, n, Math.random(), 175, this.bossDmg(9), 'wave');
    this.fan(e, 5, 0.8, 230, this.bossDmg(9), 'bill');
    this.say(e, '고지서 발송이다냥~');
    sfx.meow();
  }

  // 세무냥이: 초소형 카메라로 찰칵 찍어 생성형 AI에게 보내고, 잠시 뒤 폰으로 받은 답을 쏜다
  private villainSnap(e: Enemy) {
    const p = this.player;
    const n = e.enraged ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = i === 0 ? 0 : 90 + Math.random() * 60;
      this.warnCircle(p.x + p.dirX * 30 + Math.cos(a) * r, p.y + p.dirY * 30 + Math.sin(a) * r, i === 0 ? 92 : 60, 1.1 + i * 0.1, this.bossDmg(16), '#fff2a8');
    }
    this.say(e, '찰칵! 찍었다냥!');
    sfx.shutter();
    e.burst = e.enraged ? 6 : 4;
    e.burstKind = 'token';
    e.shoot = 0.7;
    const mate = e.partner;
    if (mate && !mate.dead && !(mate.revT && mate.revT > 0)) this.say(mate, '나도 좀 보여줘냥!');
  }

  // 종합 선물 세트: 빌런 다섯의 대표 기술 (리트라이 고양이는 커닝 페이퍼 연사 + 곁눈질, 세무냥이는 찰칵 → AI 답 연사 · 냐옹 + 고지서)
  private giftMove(e: Enemy, i: number) {
    if (i === 0) this.villainQuake(e, false);
    else if (i === 1) {
      this.villainCough(e, 11);
      this.villainClouds(e, 2);
    } else if (i === 2) this.villainScan(e, 7);
    else if (i === 3) {
      e.burst = 7;
      e.burstKind = 'cheat';
      e.shoot = 0;
      this.villainPeek(e, 3);
    } else if (i === 4) this.villainSnap(e);
    else this.villainMeow(e, 18);
  }

  // 리트라이 고양이: 쓰러져도 한 번은 재시험을 봐서 다시 일어난다
  private retakeExam(e: Enemy) {
    e.lives = (e.lives ?? 1) - 1;
    e.hp = e.maxHp * 0.6;
    e.revT = 1.6;
    e.enraged = true;
    e.desperate = false;
    e.burst = 0;
    e.windup = 0;
    e.dash = 0;
    this.announce({ text: '재시험!', sub: '리트라이 고양이가 시험을 한 번 더 본다 · 체력 60%', life: 2.4, color: '#ff6a5a' }, true);
    this.say(e, '한 번 더 본다냥!');
    this.flash = Math.max(this.flash, 0.5);
    this.shake = Math.max(this.shake, 12);
    for (let i = 0; i < 24 && this.particles.length < 820; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 80 + Math.random() * 220;
      this.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6, max: 0.6, color: i % 2 ? '#e8383f' : '#fff2a0', size: 4, grav: 0, glow: true });
    }
    sfx.bell();
    sfx.boss();
  }

  // 듀오: 짝꿍이 쓰러지면 남은 쪽이 강해진다
  private duoRage(o: Enemy) {
    o.rage = true;
    o.speed *= 1.25;
    o.dmg *= 1.3;
    o.r *= 1.12;
    o.flash = 0.3;
    this.say(o, o.tier === 11 ? '세무 선배 몫까지 붙는다냥!' : o.tier === 12 ? '혼자서도 찍을 수 있다냥!' : '짝꿍의 복수다!');
    sfx.boss();
  }

  // ---------- 수능 빌런 전리품: 아날로그 시계 · 보리차 보온병 · 1억원 · 2억원 · 수험표 ----------
  // 아날로그 시계: 째깍! 초침이 12시 방향부터 시계 방향으로 한 바퀴 돈다
  private startWatch(lv: number) {
    const st = watchStats(lv);
    const p = this.player;
    this.watchSweep = { t: 0, dur: 0.55, r: st.r * this.areaMult, dmg: st.dmg * this.gradDmg, slow: st.slow, a0: -Math.PI / 2, hit: new Set() };
    this.texts.push({ x: p.x, y: p.y - 48, vy: -24, text: '째깍!', life: 0.9, max: 0.9, color: '#ffe9b0', size: 15 });
    sfx.tick();
  }

  private updateWatch(dt: number) {
    const w = this.watchSweep;
    if (!w) return;
    w.t += dt;
    if (w.t <= w.dur + dt) {
      const p = this.player;
      const TAU = Math.PI * 2;
      const swept = Math.min(1, w.t / w.dur) * TAU;
      this.query(p.x, p.y, w.r, (e) => {
        if (w.hit.has(e.id) || e.phantom) return;
        const rel = (((Math.atan2(e.y - p.y, e.x - p.x) - w.a0) % TAU) + TAU) % TAU;
        if (rel > swept) return;
        w.hit.add(e.id);
        this.hitEnemy(e, w.dmg, p.x, p.y, 120, null);
        this.chill(e, w.slow, 0);
      });
    }
    if (w.t >= w.dur + WATCH_FADE) this.watchSweep = null;
  }

  // 보리차 한 모금: 체력 회복 + 따끈한 김이 퍼져 주변 적을 밀어내고 기침 구름을 걷어 낸다
  private sipTea(lv: number) {
    const st = teaStats(lv);
    const p = this.player;
    const heal = Math.round(p.maxHp * st.heal);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    const r = st.r * this.areaMult;
    this.query(p.x, p.y, r, (e) => this.hitEnemy(e, st.dmg * this.gradDmg, p.x, p.y, 520, null));
    this.clouds = this.clouds.filter((c) => Math.hypot(c.x - p.x, c.y - p.y) > r + c.r * 0.5);
    this.fx.push({ kind: 'nova', x: p.x, y: p.y, life: 0.55, max: 0.55, dir: 0, len: 0, r, color: '#f0c890', seed: 0 });
    for (let i = 0; i < 26 && this.particles.length < 800; i++) {
      const a = (i / 26) * Math.PI * 2;
      const sp = 90 + Math.random() * 120;
      this.particles.push({
        x: p.x + Math.cos(a) * 14,
        y: p.y - 10 + Math.sin(a) * 10,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * 0.7 - 50,
        life: 0.9,
        max: 0.9,
        color: i % 3 ? '#f4efe6' : '#f0c890',
        size: 7,
        grav: -40,
        glow: false,
      });
    }
    this.texts.push({ x: p.x, y: p.y - 52, vy: -26, text: '후루룩~', life: 1, max: 1, color: '#f0c890', size: 14 });
    this.texts.push({ x: p.x + 18, y: p.y - 30, vy: -50, text: `+${heal}`, life: 0.9, max: 0.9, color: '#7dff9a', size: 16 });
    this.teaT = 0.7;
    sfx.sip();
  }

  private get tycoon() {
    return this.trophyCombos.has('tycoon') ? TYCOON_SKILL : 1;
  }

  // 1억원: 가까운 적에게 오만원권 다발을 던진다 (꿰뚫는다)
  private throwCash(lv: number) {
    const p = this.player;
    const st = cashStats(lv);
    const targets = this.nearestEnemies(st.n, 560);
    for (let i = 0; i < st.n; i++) {
      const t = targets.length ? targets[i % targets.length] : null;
      const base = t ? Math.atan2(t.y - p.y, t.x - p.x) : Math.atan2(p.dirY, p.dirX) + (i - (st.n - 1) / 2) * 0.35;
      const a = base + (Math.random() - 0.5) * 0.14;
      this.projectiles.push(this.mkProjectile('cash', null, p.x, p.y - 10, Math.cos(a) * 400, Math.sin(a) * 400, 11 * this.areaMult, st.dmg * this.tycoon * this.gradDmg, 5, 1.2, false));
    }
    if (Math.random() < 0.3) this.texts.push({ x: p.x, y: p.y - 44, vy: -24, text: '돈으로 해결!', life: 0.9, max: 0.9, color: '#ffd23f', size: 13 });
    sfx.coin();
  }

  // 2억원: 화면 안의 적에게 돈벼락 (보스 · 우등생부터)
  private moneyBolt(lv: number) {
    const st = boltStats(lv);
    const p = this.player;
    const hw = this.viewW / 2;
    const hh = this.viewH / 2;
    const vis = this.enemies.filter((e) => !e.dead && !e.phantom && Math.abs(e.x - this.cam.x) < hw && Math.abs(e.y - this.cam.y) < hh);
    vis.sort((a, b) => Number(b.kind === 'reaper') - Number(a.kind === 'reaper') || Number(b.elite) - Number(a.elite) || Math.random() - 0.5);
    const r = st.r * this.areaMult;
    for (let i = 0; i < st.n; i++) {
      const e = vis[i];
      const a = Math.random() * Math.PI * 2;
      const x = e ? e.x : p.x + Math.cos(a) * 160;
      const y = e ? e.y : p.y + Math.sin(a) * 160;
      this.query(x, y, r, (o) => this.hitEnemy(o, st.dmg * this.tycoon * this.gradDmg, x, y, 160, null));
      this.fx.push({ kind: 'bolt', x, y, life: 0.3, max: 0.3, dir: 0, len: 0, r, color: '#ffd23f', seed: Math.random() * 1000 });
      this.fx.push({ kind: 'nova', x, y, life: 0.3, max: 0.3, dir: 0, len: 0, r: r * 1.2, color: '#ffd23f', seed: 0 });
      for (let k = 0; k < 8 && this.particles.length < 800; k++) {
        const pa = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const sp = 120 + Math.random() * 200;
        this.particles.push({ x, y, vx: Math.cos(pa) * sp, vy: Math.sin(pa) * sp, life: 0.8, max: 0.8, color: k % 2 ? '#ffd23f' : '#e8a83a', size: 5, grav: 420, glow: false, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 14 });
      }
    }
    this.shake = Math.max(this.shake, 6);
    sfx.zap();
    sfx.coin();
  }

  private finish(victory: boolean) {
    if (this.ended) return;
    this.ended = true;
    this.running = false;
    this.joy = null;
    this.emitHud();
    const st = this.story;
    const win = st ? st.done : victory;
    if (win) sfx.victory();
    else sfx.gameOver();
    const goldMult = this.goldMult;
    this.onEnd({
      victory: win,
      time: this.time,
      kills: this.kills,
      level: this.level,
      // 스토리 모드의 완주 보상 300원은 피날레에서 이미 받았다
      gold: Math.round(this.gold * goldMult) + (win && !st ? 300 : 0) + Math.floor(this.overMinutes) * 80,
      damage: [...this.damageBy.entries()].sort((a, b) => b[1] - a[1]),
      bosses: [...this.bossKills],
      evolved: this.evolved.size,
      evolvedIds: [...this.evolved],
      mode: st ? 'story' : 'normal',
      storyStage: st ? st.cleared : 0,
      storyDone: st ? st.done : false,
      freeTime: st ? st.free : 0,
      storyClock: st ? this.storyHud(st).clock : '',
    });
  }

  private offerLevelUp() {
    this.paused = true;
    sfx.levelUp();
    this.currentChoices = rollChoices(this.weapons, this.passives, this.relics, this.limits, this.trait('mage') ? 4 : 3);
    this.onLevelUp(this.currentChoices);
  }

  private emitHud() {
    const boss = this.enemies.find((e) => e.kind === 'reaper' && !e.dead && !e.phantom);
    let bossFrac = boss ? boss.hp / boss.maxHp : -1;
    let bossName = boss ? (isSecret(boss.tier) ? `시크릿 · ${BOSS_NAMES[boss.tier]}` : BOSS_NAMES[boss.tier]) : '';
    // 듀오: 두 빌런의 체력을 합쳐 한 줄로
    if (boss && boss.partner) {
      const pair = [boss, boss.partner];
      bossFrac = pair.reduce((a, x) => a + (x.dead ? 0 : Math.max(0, x.hp)), 0) / pair.reduce((a, x) => a + x.maxHp, 0);
      bossName = '세무냥이 · 리트라이 고양이';
    }
    this.onHud({
      bossName,
      bossClass: boss ? (isVillain(boss.tier) ? 'villain' : isSecret(boss.tier) ? 'secret' : '') : '',
      story: this.story ? this.storyHud(this.story) : null,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      level: this.level,
      xp: this.xp,
      xpNeed: xpForLevel(this.level),
      time: this.time,
      kills: this.kills,
      gold: this.shownGold,
      boss: bossFrac,
      weapons: [...this.weapons.entries()].map(([id, lv]) => [id, lv, this.evolved.has(id), this.limits.get(id) ?? 0]),
      passives: [...this.passives.entries()],
      relics: [...this.relics],
      trophies: [...this.trophies.keys()].map((id) => [id, this.tl(id)] as [TrophyId, number]),
      trophyCombos: [...this.trophyCombos],
      synergies: [...this.synergies],
    });
  }

  private get viewW() {
    return this.w / this.scale;
  }
  private get viewH() {
    return this.h / this.scale;
  }

  private pickKind(): EnemyKind {
    const t = this.dtime;
    const r = Math.random();
    if (t >= VICTORY_TIME) return r < 0.05 ? 'bat' : r < 0.14 ? 'zombie' : r < 0.24 ? 'slime' : r < 0.42 ? 'skeleton' : r < 0.6 ? 'ghost' : r < 0.77 ? 'witch' : 'knight';
    if (t < 50) return r < 0.75 ? 'bat' : 'zombie';
    if (t < 120) return r < 0.35 ? 'bat' : r < 0.65 ? 'zombie' : r < 0.85 ? 'slime' : 'skeleton';
    if (t < 240) return r < 0.2 ? 'bat' : r < 0.4 ? 'zombie' : r < 0.55 ? 'slime' : r < 0.8 ? 'skeleton' : r < 0.92 ? 'ghost' : 'witch';
    if (t < 400) return r < 0.12 ? 'bat' : r < 0.27 ? 'zombie' : r < 0.4 ? 'slime' : r < 0.58 ? 'skeleton' : r < 0.75 ? 'ghost' : r < 0.86 ? 'witch' : 'knight';
    return r < 0.08 ? 'bat' : r < 0.2 ? 'zombie' : r < 0.32 ? 'slime' : r < 0.5 ? 'skeleton' : r < 0.68 ? 'ghost' : r < 0.8 ? 'witch' : 'knight';
  }

  private spawnPos(): [number, number] {
    const p = this.player;
    let a = Math.random() * Math.PI * 2;
    // bias spawns toward the direction of travel so running away isn't free
    if (p.moving && Math.random() < 0.5) a = Math.atan2(p.dirY, p.dirX) + (Math.random() - 0.5) * 1.6;
    const d = Math.hypot(this.viewW, this.viewH) / 2 + 40;
    return [p.x + Math.cos(a) * d, p.y + Math.sin(a) * d];
  }

  private spawnEnemy(kind: EnemyKind, x?: number, y?: number): Enemy {
    const def = ENEMY_DEFS[kind];
    const [sx, sy] = x !== undefined && y !== undefined ? [x, y] : this.spawnPos();
    const hpScale = (1 + (this.dtime / 60) * 0.6 + Math.pow(this.dtime / 300, 2) * 1.1) * this.lateMobHp;
    const hp = def.hp * hpScale * (kind === 'reaper' ? 1 : this.otHp * this.earlyEase);
    const e: Enemy = {
      id: this.nextId++,
      kind,
      x: sx,
      y: sy,
      r: def.r,
      hp,
      maxHp: hp,
      speed: def.speed * (0.9 + Math.random() * 0.2) * (kind === 'reaper' ? 1 : this.otSpeed),
      dmg: def.dmg * ENEMY_DMG * (1 + this.dmgTime / 200) * this.otDmg * (kind === 'reaper' ? 1 : this.earlyEase),
      xp: def.xp,
      flash: 0,
      kx: 0,
      ky: 0,
      hitAt: {},
      dead: false,
      anim: Math.random() * 10,
      face: 1,
      shoot: 1 + Math.random() * 2,
      slow: 0,
      frozen: 0,
      dash: 0,
      dx: 0,
      dy: 0,
      tier: 0,
      skill: 2 + Math.random() * 2,
      skill2: 5 + Math.random() * 3,
      burst: 0,
      angle: Math.random() * Math.PI * 2,
      windup: 0,
      enraged: false,
      elite: false,
      sticky: 0,
      stickyDmg: 0,
      skill3: 5 + Math.random() * 3,
      fury: 2,
      desperate: false,
    };
    this.enemies.push(e);
    return e;
  }

  private spawn(dt: number) {
    const st = this.story;
    // 피날레 연출 동안에는 아무도 나오지 않는다
    if (st && st.phase === 'finale') return;
    const t = this.dtime;
    const over = t >= VICTORY_TIME;
    const rate = over ? Math.min(48, 22 + this.overMinutes * 5) : Math.min(20, 1 + t / 14 + Math.pow(t / 160, 2));
    this.spawnAcc += dt * rate * this.earlyEase * this.storyRate;
    while (this.spawnAcc >= 1) {
      this.spawnAcc -= 1;
      if (this.enemies.length < this.enemyCap) {
        const e = this.spawnEnemy(this.pickKind());
        // 우등생: 1분 15초부터 가끔 왕관을 쓴 강화 개체가 섞여 나온다
        const eliteChance = t < 90 ? 0 : 0.04 + 0.06 * Math.min(1, (t - 90) / 420) + (over ? 0.04 : 0);
        if (Math.random() < eliteChance) this.makeElite(e);
      }
    }

    if (t >= this.nextElite) {
      this.nextElite += over ? 18 : 35;
      this.spawnEnemy('golem');
    }

    if (t >= this.nextSwarm) {
      this.nextSwarm += over ? 30 : 60;
      const kinds: EnemyKind[] = over ? ['bat', 'skeleton', 'ghost', 'knight', 'witch'] : ['bat', 'skeleton', 'ghost'];
      const kind = kinds[this.swarmIdx % kinds.length];
      this.swarmIdx++;
      const n = (kind === 'bat' ? 30 : 20) + Math.floor(t / 25) + (over ? 20 + Math.floor(this.overMinutes * 6) : 0);
      const d = Math.hypot(this.viewW, this.viewH) / 2 + 20;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.spawnEnemy(kind, this.player.x + Math.cos(a) * d, this.player.y + Math.sin(a) * d);
      }
      const label = { bat: '쪽지시험이 쏟아진다', skeleton: '문제집 군단이 포위한다', ghost: '5교시 졸음이 몰려온다', knight: '알람시계가 일제히 울린다', witch: '학생주임 총출동' }[
        kind as 'bat'
      ];
      this.announce({ text: label, sub: '포위망을 뚫어라', life: 2.2, color: '#ff9a8a' });
    }
    // 스토리 모드의 빌런은 교시 진행(updateStory)이 부른다
    if (st) return;

    if (this.bossWarned === this.bossIdx && this.bossIdx < BOSS_TIMES.length && t >= BOSS_TIMES[this.bossIdx] - 3) {
      this.bossWarned++;
      this.announce({ text: `${BOSS_NAMES[this.bossIdx]} 3초 전!`, sub: '시험지를 나눠 주는 중… 자리를 정돈하세요', life: 2.6, color: '#ff7a5a' }, true);
      this.warnPulse = 3;
      sfx.siren();
    }
    if (this.secretWarnedAt !== this.nextSecret && t >= this.nextSecret - 3) {
      this.secretWarnedAt = this.nextSecret;
      this.announce({ text: '무언가 다가온다…', sub: '복도 끝에서 발소리가 들린다', life: 2.6, color: '#d08aff' }, true);
      this.warnPulse = 3;
      sfx.siren();
    }

    if (this.bossIdx < BOSS_TIMES.length && t >= BOSS_TIMES[this.bossIdx]) {
      this.bossIdx++;
      const boss = this.spawnEnemy('reaper');
      boss.tier = this.bossIdx - 1;
      boss.maxHp = boss.hp = ENEMY_DEFS.reaper.hp * this.bossIdx * BOSS_HP * this.bossTimeHp;
      boss.speed = ENEMY_DEFS.reaper.speed + this.bossIdx * 8;
      this.startBossIntro(boss.tier);
      this.shake = 12;
      sfx.bell();
      sfx.boss();
      setIntensity(2);
    } else if (t > 60 && this.bossIdx === 0) {
      setIntensity(1);
    }

    if (t >= this.nextSecret) {
      this.nextSecret += Math.max(35, 70 - this.secretCount * 5);
      if (!this.secretBag.length) this.secretBag = [...SECRET_TIERS].sort(() => Math.random() - 0.5);
      const tier = this.secretBag.pop()!;
      this.secretCount++;
      const boss = this.spawnEnemy('reaper');
      boss.tier = tier;
      boss.maxHp = boss.hp = ENEMY_DEFS.reaper.hp * (4 + this.secretCount * 1.5) * BOSS_HP * this.bossTimeHp;
      boss.speed = ENEMY_DEFS.reaper.speed + 10 + this.secretCount * 4;
      boss.dmg *= 1.2;
      boss.xp = 300;
      this.startBossIntro(tier);
      this.onDiscover('secret', String(tier));
      this.shake = 14;
      this.flash = 0.4;
      sfx.bell();
      sfx.boss();
    }
  }

  private key(cx: number, cy: number) {
    return (cx + 32768) * 65536 + (cy + 32768);
  }

  private buildGrid() {
    this.grid.clear();
    for (const e of this.enemies) {
      const k = this.key(Math.floor(e.x / CELL), Math.floor(e.y / CELL));
      const b = this.grid.get(k);
      if (b) b.push(e);
      else this.grid.set(k, [e]);
    }
  }

  private query(x: number, y: number, r: number, fn: (e: Enemy) => void) {
    const pad = r + 40;
    const x0 = Math.floor((x - pad) / CELL);
    const x1 = Math.floor((x + pad) / CELL);
    const y0 = Math.floor((y - pad) / CELL);
    const y1 = Math.floor((y + pad) / CELL);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cy = y0; cy <= y1; cy++) {
        const b = this.grid.get(this.key(cx, cy));
        if (!b) continue;
        for (const e of b) {
          if (e.dead) continue;
          const dx = e.x - x;
          const dy = e.y - y;
          const rr = r + e.r;
          if (dx * dx + dy * dy <= rr * rr) fn(e);
        }
      }
    }
  }

  private updateEnemies(dt: number) {
    const p = this.player;
    const far = Math.hypot(this.viewW, this.viewH) * 0.85;
    let contact: Enemy | null = null;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const d = Math.hypot(dx, dy) || 1;

      if (d > far && e.kind !== 'reaper') {
        const [nx, ny] = this.spawnPos();
        e.x = nx;
        e.y = ny;
        continue;
      }
      if (e.phantom) {
        // 피날레의 빌런 총집합: 공격하지 않고 천천히 다가오기만 한다
        e.x += (dx / d) * 26 * dt;
        e.y += (dy / d) * 26 * dt;
        e.anim += dt * 5;
        e.flash = Math.max(0, e.flash - dt);
        if (Math.abs(dx) > 4) e.face = dx > 0 ? 1 : -1;
        continue;
      }

      let speed = e.speed;
      let mx = dx / d;
      let my = dy / d;
      if (e.kind === 'witch') {
        if (d < 230) {
          mx = -my * 0.8 - mx * 0.4;
          my = (dx / d) * 0.8 - my * 0.4;
        }
        e.shoot -= dt;
        if (e.shoot <= 0 && d < 460) {
          e.shoot = 2.6;
          const sp = 170;
          this.enemyShots.push({ x: e.x, y: e.y - 8, vx: (dx / d) * sp, vy: (dy / d) * sp, r: 7, dmg: 7 * (1 + this.dmgTime / 400) * this.otDmg, life: 4, look: 'chalk' });
        }
      }
      if (e.kind === 'knight') {
        e.shoot -= dt;
        if (e.dash > 0) {
          e.dash -= dt;
          mx = e.dx;
          my = e.dy;
          speed *= 4.2;
        } else if (e.windup > 0) {
          // 따르릉… 울리는 동안 멈춰 서서 돌진 방향을 정한다
          e.windup -= dt;
          speed = 0;
          if (e.windup <= 0) e.dash = 0.45;
        } else if (e.shoot <= 0 && d < 320) {
          e.shoot = 3.5;
          e.windup = 0.45;
          e.dx = dx / d;
          e.dy = dy / d;
        }
      }
      if (e.kind === 'reaper') {
        const m = this.bossSkill(e, dt, dx / d, dy / d);
        if (m) {
          mx = m[0];
          my = m[1];
          speed *= m[2];
        } else if (d > 500) speed *= 2.2;
      }
      if (e.kind === 'golem') this.golemSkill(e, dt, d);
      if (this.event?.kind === 'rush' && e.kind !== 'reaper') speed *= 1.35;
      if (e.frozen > this.time) speed = 0;
      else if (e.slow > this.time) speed *= 0.5;

      e.x += mx * speed * dt + e.kx * dt;
      e.y += my * speed * dt + e.ky * dt;
      const decay = Math.pow(0.0008, dt);
      e.kx *= decay;
      e.ky *= decay;
      e.flash = Math.max(0, e.flash - dt);
      e.anim += dt * (e.kind === 'bat' ? 10 : 5);
      if (Math.abs(dx) > 4) e.face = dx > 0 ? 1 : -1;

      if (e.kind !== 'ghost') {
        const bucket = this.grid.get(this.key(Math.floor(e.x / CELL), Math.floor(e.y / CELL)));
        if (bucket) {
          for (const o of bucket) {
            if (o === e || o.kind === 'ghost') continue;
            const ox = e.x - o.x;
            const oy = e.y - o.y;
            const od = Math.hypot(ox, oy);
            const min = (e.r + o.r) * 0.85;
            if (od > 0 && od < min) {
              const push = ((min - od) / od) * 0.5;
              e.x += ox * push;
              e.y += oy * push;
            }
          }
        }
      }

      if (d < e.r + p.r && (!contact || e.dmg > contact.dmg)) contact = e;
    }
    if (contact && p.iframes <= 0) this.damagePlayer(contact.dmg, contact.x, contact.y);
  }

  private makeElite(e: Enemy) {
    e.elite = true;
    e.hp *= 4;
    e.maxHp = e.hp;
    e.r *= 1.3;
    e.dmg *= 1.5;
    e.speed *= 1.1;
    e.xp *= 5;
  }

  // ---------- boss skills ----------
  private bossDmg(base: number) {
    return base * BOSS_DMG * (1 + this.dmgTime / 220) * this.otDmg;
  }

  private shot(x: number, y: number, a: number, sp: number, dmg: number, look: ShotLook, r = 7, life = 4.5) {
    if (this.enemyShots.length >= 500) return;
    this.enemyShots.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r, dmg, life, look });
  }

  private fan(e: Enemy, n: number, spread: number, sp: number, dmg: number, look: ShotLook) {
    const base = Math.atan2(this.player.y - e.y, this.player.x - e.x);
    for (let i = 0; i < n; i++) this.shot(e.x, e.y, base + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread), sp, dmg, look);
  }

  private ring(x: number, y: number, n: number, off: number, sp: number, dmg: number, look: ShotLook) {
    for (let i = 0; i < n; i++) this.shot(x, y, off + (i / n) * Math.PI * 2, sp, dmg, look);
  }

  private summonRing(kind: EnemyKind, n: number, r: number, cx: number, cy: number) {
    for (let i = 0; i < n && this.enemies.length < this.enemyCap; i++) {
      const a = (i / n) * Math.PI * 2;
      this.spawnEnemy(kind, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
  }

  private warnCircle(x: number, y: number, r: number, delay: number, dmg: number, color: string) {
    if (this.hazards.length >= 90) return;
    this.hazards.push({ kind: 'circle', x, y, r, ang: 0, len: 0, delay, total: delay, active: 0, activeMax: 0, dmg, color, fired: false, hit: false });
  }

  private warnLine(x: number, y: number, ang: number, len: number, w: number, delay: number, dmg: number, color: string, active = 0.35) {
    if (this.hazards.length >= 90) return;
    this.hazards.push({ kind: 'line', x, y, r: w, ang, len, delay, total: delay, active, activeMax: active, dmg, color, fired: false, hit: false });
  }

  private omrLines(n: number, ang: number, dmg: number, delay: number) {
    const p = this.player;
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 110 + (Math.random() - 0.5) * 30;
      this.warnLine(p.x + nx * off, p.y + ny * off, ang, 760, 16, delay, dmg, '#ff5a7a');
    }
    sfx.warn();
  }

  private say(e: Enemy, text: string) {
    this.texts.push({ x: e.x, y: e.y - e.r - 34, vy: -18, text, life: 1.6, max: 1.6, color: '#ffe46a', size: 15 });
  }

  private dashSpeed(e: Enemy) {
    return e.tier === 4 ? 6.5 : 4.5;
  }
  private dashTime(e: Enemy) {
    return e.tier === 4 ? 0.32 : 0.45;
  }

  private startDash(e: Enemy, windup: number) {
    const dx = this.player.x - e.x;
    const dy = this.player.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    e.dx = dx / d;
    e.dy = dy / d;
    e.windup = windup;
    const len = (e.speed * this.dashSpeed(e) * this.dashTime(e)) / 2 + 20;
    this.warnLine(e.x + e.dx * len, e.y + e.dy * len, Math.atan2(e.dy, e.dx), len, e.r, windup, 0, '#ff4a5a', 0);
    if (e.tier === 4) e.burst--;
  }

  private ghostArrive(e: Enemy) {
    const p = this.player;
    const a = Math.random() * Math.PI * 2;
    e.x = p.x + Math.cos(a) * 170;
    e.y = p.y + Math.sin(a) * 170;
    this.ring(e.x, e.y, e.enraged ? 18 : 12, Math.random(), 180, this.bossDmg(10), 'paper');
    this.say(e, '한 번만 더…');
    for (let i = 0; i < 14 && this.particles.length < 800; i++) {
      const pa = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 140;
      this.particles.push({ x: e.x, y: e.y, vx: Math.cos(pa) * sp, vy: Math.sin(pa) * sp, life: 0.5, max: 0.5, color: '#b89aff', size: 4, grav: 0, glow: true });
    }
    sfx.zap();
  }

  // 반환값: [이동 x, 이동 y, 속도 배율] — null이면 기본 추적
  private bossSkill(e: Enemy, dt: number, ux: number, uy: number): [number, number, number] | null {
    const p = this.player;
    if (e.revT && e.revT > 0) {
      // 리트라이 고양이가 재시험 준비 중: 멈춰서 깜빡인다
      e.revT -= dt;
      if (Math.floor(e.revT * 12) % 2 === 0) e.flash = 0.05;
      if (e.revT <= 0) {
        this.ring(e.x, e.y, 20, Math.random(), 190, this.bossDmg(9), 'cheat');
        this.say(e, '재시험 시작이다냥!');
      }
      return [ux, uy, 0];
    }
    if (!e.enraged && e.hp < e.maxHp * 0.5) {
      e.enraged = true;
      this.announce({ text: `${BOSS_NAMES[e.tier]} · ${ENRAGE_TEXT[e.tier]}`, sub: isVillain(e.tier) ? '빌런이 폭주한다!' : '보스가 폭주한다!', life: 2.4, color: '#ff4a5a' });
      this.shake = Math.max(this.shake, 10);
      sfx.boss();
    }
    if (!e.desperate && e.hp < e.maxHp * 0.25) {
      e.desperate = true;
      this.announce({ text: `${BOSS_NAMES[e.tier]} · 최후의 발악!`, sub: '마지막 문제가 쏟아진다', life: 2.2, color: '#ff4a5a' }, true);
      this.shake = Math.max(this.shake, 12);
      sfx.boss();
    }
    const k = (e.enraged ? 0.65 : 1) * (e.rage ? 0.7 : 1);
    e.skill -= dt;
    e.skill2 -= dt;
    e.skill3 -= dt;
    e.shoot -= dt;
    if (e.desperate) {
      e.fury -= dt;
      if (e.fury <= 0) {
        e.fury = 4.5;
        for (let i = 0; i < 4; i++) {
          const a = Math.random() * Math.PI * 2;
          const r = i === 0 ? 0 : 70 + Math.random() * 110;
          this.warnCircle(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 64, 1.0 + i * 0.1, this.bossDmg(14), '#ff3a3a');
        }
        this.say(e, '마지막 문제!');
      }
    }
    const ready = (key: 'skill' | 'skill2' | 'skill3' | 'shoot', cd: number) => {
      if (e[key] > 0) return false;
      e[key] = cd * k;
      return true;
    };

    if (e.windup > 0) {
      e.windup -= dt;
      if (Math.floor(e.windup * 20) % 2 === 0) e.flash = 0.03;
      if (e.windup <= 0) {
        if (e.tier === 7) this.ghostArrive(e);
        else e.dash = this.dashTime(e);
      }
      return [ux, uy, 0];
    }
    if (e.dash > 0) {
      e.dash -= dt;
      if (this.particles.length < 760) this.dust(e.x, e.y + e.r);
      if (e.dash <= 0 && e.tier === 4 && e.burst > 0) this.startDash(e, 0.3);
      return [e.dx, e.dy, this.dashSpeed(e)];
    }

    switch (e.tier) {
      case 0: // 중간고사: 시험지 부채꼴 + 쪽지시험 소환
        if (ready('skill', 3.2)) {
          this.fan(e, e.enraged ? 7 : 5, 0.9, 210, this.bossDmg(8), 'paper');
          sfx.bossShot();
        }
        if (ready('skill2', 9)) {
          this.summonRing('bat', 8, 70, e.x, e.y);
          this.say(e, '쪽지시험 시작!');
        }
        if (ready('skill3', 7)) {
          // 출제 범위: 보스에서 플레이어 쪽으로 나란한 레이저
          const ang = Math.atan2(p.y - e.y, p.x - e.x);
          const nx = -Math.sin(ang);
          const ny = Math.cos(ang);
          for (let i = -1; i <= 1; i++) {
            const off = i * 95;
            this.warnLine((e.x + p.x) / 2 + nx * off, (e.y + p.y) / 2 + ny * off, ang, 520, 14, 0.95, this.bossDmg(12), '#ff5a7a');
          }
          this.say(e, '여기서 나온다!');
          sfx.warn();
        }
        break;
      case 1: // 기말고사: 시험지 + 빨간펜 채점 장판, 폭주 시 돌진
        if (ready('skill', 2.8)) {
          this.fan(e, 7, 1.1, 230, this.bossDmg(9), 'paper');
          sfx.bossShot();
        }
        if (ready('skill2', 6)) {
          this.warnCircle(p.x, p.y, 70, 1.0, this.bossDmg(14), '#ff3a3a');
          for (let i = 0; i < 3; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = 90 + Math.random() * 90;
            this.warnCircle(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 70, 1.0 + i * 0.15, this.bossDmg(14), '#ff3a3a');
          }
          this.say(e, '빨간펜 채점!');
          sfx.warn();
        }
        if (e.enraged && ready('shoot', 4)) this.startDash(e, 0.55);
        if (ready('skill3', 11)) {
          // 벼락 공부: 지각 알람시계 소환
          this.summonRing('knight', e.enraged ? 4 : 3, 230, p.x, p.y);
          this.say(e, '벼락 공부 시간!');
        }
        break;
      case 2: // 수능: OMR 탄막과 레이저를 번갈아, 문제집 군단 소환
        if (ready('skill', 4)) {
          e.burst++;
          if (e.burst % 2) {
            e.angle += 0.3;
            this.ring(e.x, e.y, e.enraged ? 22 : 16, e.angle, 190, this.bossDmg(10), 'mark');
            sfx.bossShot();
          } else {
            this.omrLines(e.enraged ? 4 : 3, Math.random() < 0.5 ? 0 : Math.PI / 2, this.bossDmg(18), 1.0);
            this.say(e, '마킹 시작!');
          }
        }
        if (ready('skill2', 10)) {
          this.summonRing('skeleton', 8, 280, p.x, p.y);
          this.say(e, '문제집 군단!');
        }
        if (ready('shoot', 2.2)) this.fan(e, 3, 0.35, 260, this.bossDmg(9), 'mark');
        if (e.hp < e.maxHp * 0.5 && ready('skill3', 2.6)) {
          // 듣기 평가: 퍼져 나가는 음파 고리
          this.ring(e.x, e.y, 26, Math.random(), 175, this.bossDmg(10), 'wave');
          if (Math.random() < 0.4) this.say(e, '듣기 평가 시작합니다');
          sfx.whistle();
        }
        break;
      case 3: // 교장 선생님: 끝없는 훈화 말씀 나선 탄막 + 잔소리 소환
        if (e.burst > 0) {
          e.burst -= dt;
          e.angle += dt * 2.4;
          if (e.shoot <= 0) {
            e.shoot = e.enraged ? 0.11 : 0.16;
            for (let i = 0; i < 3; i++) this.shot(e.x, e.y - 20, e.angle + (i / 3) * Math.PI * 2, 170, this.bossDmg(9), 'bubble', 8, 5);
          }
          return [ux, uy, 0.25];
        }
        if (ready('skill', 6)) {
          e.burst = 3.2;
          this.say(e, '에… 또… 훈화 말씀이…');
        }
        if (ready('skill2', 8)) this.summonRing('slime', 4, 60, e.x, e.y);
        break;
      case 4: // 체육 선생님: 3연속 돌진 + 호루라기 충격파
        if (ready('skill', 6)) {
          e.burst = e.enraged ? 4 : 3;
          this.say(e, '전원 집합!');
          this.startDash(e, 0.5);
          return [ux, uy, 0];
        }
        if (ready('skill2', 7)) {
          this.ring(e.x, e.y, 24, Math.random(), 200, this.bossDmg(10), 'wave');
          this.say(e, '삐이익!');
          sfx.whistle();
        }
        break;
      case 5: // 수행평가 폭탄: 예고 폭격 + 거대 마감 폭발
        if (ready('skill', 1.3)) {
          for (let i = 0; i < (e.enraged ? 4 : 3); i++) {
            const a = Math.random() * Math.PI * 2;
            const r = i === 0 ? 0 : 50 + Math.random() * 130;
            this.warnCircle(p.x + p.dirX * 40 + Math.cos(a) * r, p.y + p.dirY * 40 + Math.sin(a) * r, 55 + Math.random() * 30, 1.1, this.bossDmg(16), '#ff8a2a');
          }
          sfx.warn();
        }
        if (ready('skill2', 9)) {
          this.warnCircle(p.x, p.y, 170, 1.7, this.bossDmg(28), '#ff5a2a');
          this.say(e, '마감 1분 전!!');
        }
        break;
      case 6: // OMR 카드: 줄 맞춘 레이저 격자 + 마킹 탄
        if (ready('skill', 3.5)) {
          e.burst++;
          const ang = e.burst % 2 ? 0 : Math.PI / 2;
          this.omrLines(4, ang, this.bossDmg(18), 1.0);
          if (e.enraged) this.omrLines(4, ang + Math.PI / 2, this.bossDmg(18), 1.4);
        }
        if (ready('shoot', 2)) this.fan(e, 3, 0.3, 260, this.bossDmg(9), 'mark');
        break;
      case 7: // N수생의 망령: 순간이동 후 원형 탄막 + 졸음 소환
        if (ready('skill', 5)) {
          e.windup = 0.45;
          return [ux, uy, 0];
        }
        if (ready('skill2', 8)) this.summonRing('ghost', 6, 300, p.x, p.y);
        break;
      case 8: // 다리떨기 빌런: 다리를 떨 때마다 책상 진동 고리, 책상 지진, 문제집 소환
        if (Math.random() < dt * 4) this.shake = Math.max(this.shake, 2);
        if (e.burst > 0) {
          if (ready('shoot', 0.3)) {
            e.burst--;
            e.angle += 0.23;
            this.ring(e.x, e.y + 16, e.enraged ? 18 : 14, e.angle, 165, this.bossDmg(9), 'wave');
            this.shake = Math.max(this.shake, 4);
            sfx.bossShot();
          }
          return [ux, uy, 0.3];
        }
        if (ready('skill', 3.6)) {
          e.burst = 3;
          e.shoot = 0;
          this.say(e, '덜덜덜덜…');
        }
        if (ready('skill2', 6.5)) this.villainQuake(e, e.enraged);
        if (ready('skill3', 11)) {
          this.summonRing('skeleton', e.enraged ? 6 : 4, 90, e.x, e.y);
          this.say(e, '문제집이 쏟아진다!');
        }
        break;
      case 9: // 기침 빌런: 침방울 부채꼴, 기침 구름, 잔소리 소환, 폭주하면 나선형 기침
        if (ready('skill', 2.6)) this.villainCough(e, e.enraged ? 13 : 9);
        if (ready('skill2', 7)) this.villainClouds(e, e.enraged ? 4 : 3);
        if (ready('skill3', 11)) {
          this.summonRing('slime', 5, 80, e.x, e.y);
          this.say(e, '에취!');
        }
        if (e.enraged && ready('shoot', 0.25)) {
          e.angle += 0.45;
          for (let i = 0; i < 2; i++) this.shot(e.x, e.y - 14, e.angle + i * Math.PI, 150, this.bossDmg(8), 'germ', 8, 3);
        }
        break;
      case 10: // AI 안경 빌런: 스캔 레이저, 예측 사격, 알람 해킹, 폭주하면 정답 전송(OMR 레이저)
        if (ready('skill', 5)) this.villainScan(e, e.enraged ? 9 : 7);
        if (ready('shoot', 1.6)) this.villainPredict(e, 3);
        if (ready('skill2', 10)) {
          this.summonRing('knight', e.enraged ? 4 : 3, 230, p.x, p.y);
          this.say(e, '알람 해킹 완료');
        }
        if (e.enraged && ready('skill3', 6.5)) {
          this.omrLines(4, Math.random() < 0.5 ? 0 : Math.PI / 2, this.bossDmg(18), 1.0);
          this.say(e, '정답 전송!');
        }
        break;
      case 11: // 리트라이 고양이: 작년 커닝 페이퍼 연사, 곁눈질 레이저, 돌진 (쓰러져도 한 번 재시험)
        if (e.burst > 0) {
          if (ready('shoot', 0.12)) {
            e.burst--;
            this.villainCheat(e, 8);
          }
          return [ux, uy, 0.45];
        }
        if (ready('skill', 3.2)) {
          e.burst = e.enraged ? 9 : 6;
          e.shoot = 0;
          this.say(e, '작년 커닝 페이퍼다냥!');
        }
        if (ready('skill2', 6)) this.villainPeek(e, e.enraged ? 5 : 3);
        if (ready('skill3', 7.5)) {
          this.startDash(e, 0.5);
          this.say(e, '올해는 꼭 붙는다냥!');
          return [ux, uy, 0];
        }
        break;
      case 12: // 세무냥이: 냐옹 음파 + 고지서, 찰칵(플래시 → AI 답 말풍선)과 가산세 폭탄을 번갈아, 납부 독촉 잔소리 소환
        if (e.burst > 0) {
          if (ready('shoot', 0.13)) {
            if (e.burst === (e.enraged ? 6 : 4)) this.say(e, 'AI 답 도착이다냥!');
            e.burst--;
            this.villainToken(e, 8);
          }
          return [ux, uy, 0.5];
        }
        if (ready('skill', 3)) this.villainMeow(e, e.enraged ? 22 : 16);
        if (ready('skill2', 6.5)) {
          e.combo = (e.combo ?? 0) + 1;
          if (e.combo % 2) this.villainSnap(e);
          else this.villainTax(e, e.enraged ? 6 : 5);
        }
        if (ready('skill3', 9)) {
          this.summonRing('slimeling', 8, 60, e.x, e.y);
          this.say(e, '납부 독촉이다냥!');
        }
        break;
      case 13: {
        // 빌런 종합 선물 세트: 다섯 빌런의 기술을 돌아가며 쓴다 (폭주하면 두 개씩)
        if (Math.random() < dt * 3) this.shake = Math.max(this.shake, 2);
        if (e.burst > 0) {
          if (ready('shoot', 0.12)) {
            e.burst--;
            if (e.burstKind === 'token') this.villainToken(e, 9);
            else this.villainCheat(e, 9);
          }
          return [ux, uy, 0.5];
        }
        if (ready('skill', 2.6)) {
          const i = (e.combo ?? 0) % 6;
          e.combo = (e.combo ?? 0) + 1;
          this.giftMove(e, i);
          if (e.enraged) this.giftMove(e, (i + 3) % 6);
        }
        if (ready('skill2', 12)) {
          this.summonRing('skeleton', 4, 100, e.x, e.y);
          this.summonRing('slime', 3, 60, e.x, e.y);
          this.say(e, '빌런 대방출!');
        }
        if (ready('skill3', 1.9)) this.villainPredict(e, e.enraged ? 4 : 3);
        break;
      }
    }
    return null;
  }

  // 참고서 탑(엘리트): 근처에 책이 무너져 내린다
  private golemSkill(e: Enemy, dt: number, d: number) {
    e.skill -= dt;
    if (e.skill > 0) return;
    e.skill = 5;
    if (d > 520) return;
    const p = this.player;
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = i === 0 ? 0 : 60 + Math.random() * 80;
      this.warnCircle(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 42, 1.0 + i * 0.12, this.bossDmg(8), '#6a8ae8');
    }
    this.say(e, '책이 무너진다!');
  }

  private updateHazards(dt: number) {
    const p = this.player;
    for (const h of this.hazards) {
      if (!h.fired) {
        h.delay -= dt;
        if (h.delay > 0) continue;
        h.fired = true;
        if (h.kind === 'circle') {
          if (Math.hypot(p.x - h.x, p.y - h.y) < h.r + p.r * 0.5 && p.iframes <= 0) this.damagePlayer(h.dmg, h.x, h.y);
          this.fx.push({ kind: 'nova', x: h.x, y: h.y, life: 0.3, max: 0.3, dir: 0, len: 0, r: h.r, color: h.color, seed: 0 });
          for (let i = 0; i < 10 && this.particles.length < 800; i++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 60 + Math.random() * 160;
            this.particles.push({ x: h.x, y: h.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4, max: 0.4, color: h.color, size: 4, grav: 0, glow: true });
          }
          this.shake = Math.max(this.shake, 4);
          sfx.boom();
        } else if (h.dmg > 0) sfx.zap();
      } else if (h.kind === 'line' && h.active > 0) {
        h.active -= dt;
        if (h.hit || h.dmg <= 0 || p.iframes > 0) continue;
        const ca = Math.cos(h.ang);
        const sa = Math.sin(h.ang);
        const rx = p.x - h.x;
        const ry = p.y - h.y;
        const along = rx * ca + ry * sa;
        if (Math.abs(along) <= h.len && Math.abs(-rx * sa + ry * ca) <= h.r + p.r * 0.6) {
          h.hit = true;
          this.damagePlayer(h.dmg, h.x + ca * along, h.y + sa * along);
        }
      }
    }
    this.hazards = this.hazards.filter((h) => !h.fired || (h.kind === 'line' && h.active > 0));
  }

  private damagePlayer(raw: number, fromX: number, fromY: number) {
    const p = this.player;
    if (this.finale) return;
    // 지각 대장: 지각 회피술
    if (this.trait('hunter') && Math.random() < 0.15) {
      p.iframes = 0.35;
      this.texts.push({ x: p.x, y: p.y - 30, vy: -60, text: 'MISS', life: 0.7, max: 0.7, color: '#9ad8ff', size: 15 });
      return;
    }
    // 체육부장: 투혼
    const grit = this.trait('knight') && p.hp <= p.maxHp * 0.5 ? 0.7 : 1;
    const dmg = Math.max(1, (raw - this.armor) * grit);
    p.hp -= dmg;
    p.iframes = 0.5;
    p.hurt = 0.25;
    this.shake = Math.max(this.shake, 7);
    if (this.shakeOn && 'vibrate' in navigator) navigator.vibrate(30);
    sfx.hurt();
    this.texts.push({ x: p.x, y: p.y - 30, vy: -60, text: `-${Math.round(dmg)}`, life: 0.8, max: 0.8, color: '#ff4a5a', size: 16 });
    const a = Math.atan2(p.y - fromY, p.x - fromX);
    for (let i = 0; i < 8; i++) {
      const s = 60 + Math.random() * 120;
      const aa = a + (Math.random() - 0.5) * 1.5;
      this.particles.push({ x: p.x, y: p.y, vx: Math.cos(aa) * s, vy: Math.sin(aa) * s, life: 0.4, max: 0.4, color: '#ff3a4a', size: 3, grav: 200, glow: false });
    }
  }

  private hitEnemy(e: Enemy, dmg: number, fromX: number, fromY: number, knock: number, src: WeaponId | null) {
    if (e.dead || e.phantom || (e.revT ?? 0) > 0) return;
    const crit = Math.random() < this.critChance;
    const chilled =
      (this.evolved.has('frost') && e.frozen > this.time ? 2 : 1) *
      (this.synergies.has('superconduct') && e.slow > this.time ? 1.5 : 1) *
      (this.trait('frostmage') && (e.slow > this.time || e.frozen > this.time) ? 1.25 : 1) *
      (this.trait('berserker') && (e.kind === 'golem' || e.kind === 'reaper') ? 1.15 : 1) *
      (e.kind === 'reaper' ? 1 + 0.05 * this.meta('exam') : 1);
    const aura = this.weapons.get('aura');
    const blessed =
      aura && this.synergies.has('sanctuary') && Math.hypot(e.x - this.player.x, e.y - this.player.y) < this.auraRadius(aura, this.evolved.has('aura')) + e.r ? 1.25 : 1;
    const cliff = this.trophyCombos.has('cliff') && this.player.hp <= this.player.maxHp * 0.4 ? 1.5 : 1;
    const amount = dmg * this.might * (src ? this.weaponMult(src) : 1) * chilled * blessed * cliff * (0.9 + Math.random() * 0.2) * (crit ? this.critMult : 1);
    if (crit && this.trophyCombos.has('perfect')) this.lifesteal(0.6);
    e.hp -= amount;
    e.flash = 0.09;
    if (src) this.damageBy.set(src, (this.damageBy.get(src) ?? 0) + Math.min(amount, e.hp + amount));
    const def = ENEMY_DEFS[e.kind];
    if (def.knock > 0 && knock > 0) {
      const dx = e.x - fromX;
      const dy = e.y - fromY;
      const d = Math.hypot(dx, dy) || 1;
      const judo = this.trait('berserker') ? 1.6 : 1;
      e.kx += (dx / d) * knock * def.knock * judo;
      e.ky += (dy / d) * knock * def.knock * judo;
    }
    // 화면이 숫자로 뒤덮이지 않게: 붐빌 때는 일반 피해 숫자를 줄인다
    if (this.texts.length < 110 && (crit || this.texts.length < 55 || Math.random() < 0.25)) {
      this.texts.push({
        x: e.x + (Math.random() - 0.5) * 14,
        y: e.y - e.r - 4,
        vy: -70,
        text: crit ? `${Math.round(amount)}!` : String(Math.round(amount)),
        life: crit ? 0.8 : 0.55,
        max: crit ? 0.8 : 0.55,
        color: crit ? '#ffd36b' : '#ffffff',
        size: crit ? 18 : 12,
      });
    }
    if (crit) sfx.crit();
    else sfx.hit();
    if (this.particles.length < 700) {
      const cols = (src && HIT_COLORS[src]) || ['#ffffff', '#ffffff'];
      for (let i = 0; i < 3; i++) {
        this.particles.push({
          x: e.x,
          y: e.y,
          vx: (Math.random() - 0.5) * 180,
          vy: (Math.random() - 0.5) * 180 - 30,
          life: 0.25,
          max: 0.25,
          color: cols[i % 2],
          size: 2 + (i % 2),
          grav: 220,
          glow: false,
        });
      }
    }
    if (e.hp <= 0) this.killEnemy(e);
  }

  private spriteFor(e: Enemy): Sprite {
    const s = sprites();
    if (e.kind === 'reaper') return bossSprite(e.tier);
    return s[e.kind];
  }

  private killEnemy(e: Enemy) {
    if (e.lives && e.lives > 0) {
      this.retakeExam(e);
      return;
    }
    e.dead = true;
    this.kills++;
    sfx.kill();
    const def = ENEMY_DEFS[e.kind];
    const spr = this.spriteFor(e);
    this.fx.push({ kind: 'corpse', x: e.x, y: e.y, life: 0.18, max: 0.18, dir: 0, len: 0, r: 0, color: '', seed: 0, sprite: spr.white[0], flip: e.face });
    const n = e.kind === 'reaper' ? 60 : e.kind === 'golem' ? 24 : 7;
    for (let i = 0; i < n && this.particles.length < 800; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * (e.kind === 'reaper' ? 400 : 160);
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 40,
        life: 0.5 + Math.random() * 0.3,
        max: 0.8,
        color: Math.random() < 0.6 ? def.color : Math.random() < 0.5 ? '#f4efe2' : '#9ab0d8',
        size: 2 + Math.random() * 3,
        grav: 260,
        glow: false,
      });
    }
    // 화이트아웃: 굳은 채로 쓰러진 적은 테이프 조각으로 산산이 흩어진다
    if (this.evolved.has('frost') && e.frozen > this.time && this.projectiles.length < 400) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.random() * 0.5;
        this.projectiles.push(this.mkProjectile('ice', 'frost', e.x, e.y, Math.cos(a) * 340, Math.sin(a) * 340, 6 * this.areaMult, 18, 2, 0.5, false));
      }
    }
    const paper = PAPER_KINDS.has(e.kind) || (e.kind === 'reaper' && [0, 1, 2, 5, 6].includes(e.tier));
    if (paper) {
      const scraps = e.kind === 'reaper' ? 24 : 4;
      for (let i = 0; i < scraps && this.particles.length < 820; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const sp = 70 + Math.random() * (e.kind === 'reaper' ? 260 : 120);
        this.particles.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.8 + Math.random() * 0.4,
          max: 1.2,
          color: Math.random() < 0.8 ? '#f6f2e4' : '#9ab0d8',
          size: 5 + Math.random() * 3,
          grav: 160,
          glow: false,
          rot: Math.random() * 6,
          spin: (Math.random() - 0.5) * 18,
        });
      }
    }
    if (this.decals.length < 160 && e.kind !== 'ghost') {
      this.decals.push({ x: e.x, y: e.y + e.r * 0.5, r: e.r * (0.6 + Math.random() * 0.5), life: 8, seed: Math.random() * 1000 });
    }

    if (e.kind === 'reaper') {
      this.bossKills.push(e.tier);
      const villain = isVillain(e.tier);
      // 듀오: 먼저 쓰러진 쪽은 용돈만, 마지막 하나가 쓰러질 때 족보와 전리품
      const partner = e.partner && !e.partner.dead ? e.partner : null;
      // 스토리 5교시의 종합 선물 세트는 피날레로 이어진다 (보상은 피날레에서)
      const finale = !!this.story && this.story.phase === 'boss' && e.tier === 13;
      // 전리품: 시크릿 보스는 자기 것, 수능 빌런은 교시마다 하나
      // (다리떨기 아날로그 시계 · 기침 보리차 보온병 · AI 안경 1억원 · 세무냥이와 리트라이 고양이 듀오 2억원(신고 포상금 1억 × 2명) · 종합 선물 세트 수험표)
      const loot = villain && e.tier === 12 ? 11 : e.tier;
      const trophy = !partner ? trophyForBoss(loot) : undefined;
      if (!partner && !finale) this.pickups.push(this.mkPickup(e.x, e.y, 'chest', 3));
      // 피날레로 이어지는 마지막 빌런의 수험표는 바닥에 떨어지지 않고 학생에게 날아온다 (startFinale)
      if (trophy && !finale) this.pickups.push(this.mkPickup(e.x + 50, e.y, 'trophy', loot));
      if (finale) this.finaleDrop = { x: e.x, y: e.y };
      for (let i = 0; i < 12; i++) this.pickups.push(this.mkPickup(e.x + (Math.random() - 0.5) * 80, e.y + (Math.random() - 0.5) * 80, 'coin', 5));
      if (partner) this.duoRage(partner);
      // 쓰러진 자리에 도장 쾅 (5교시 피날레는 해방 선언 도장이 따로 찍힌다)
      if (!finale && !e.phantom) {
        const look = DEFEAT_STAMP[e.tier] ?? DEFEAT_STAMP[0];
        // 듀오는 둘 다 잡아야 포상금: 마지막 하나에는 '둘 다'
        const both = (e.tier === 11 || e.tier === 12) && !!e.partner && !partner;
        this.deathStamps.push({
          x: e.x,
          y: e.y - 6,
          text: both ? '둘 다 적발!' : look.text,
          round: !!look.round,
          color: villain ? '#e8283a' : isSecret(e.tier) ? '#9a3ad8' : '#e8283a',
          rot: -0.22 + Math.random() * 0.12,
          t: 0,
          landed: false,
        });
      }
      this.announce({
        text: `${BOSS_NAMES[e.tier]} 격파!`,
        sub: partner
          ? '남은 짝꿍이 복수하러 온다!'
          : finale
            ? '마지막 전리품 「수험표」를 되찾았다!'
            : villain
              ? trophy
                ? `전리품 「${TROPHIES[trophy].name}」과 족보를 챙기세요`
                : '족보를 챙기세요'
              : isSecret(e.tier)
                ? '보스 전리품과 전설의 족보를 챙기세요'
                : '전설의 족보를 획득하세요',
        life: 3,
        color: villain ? '#5ab0ff' : isSecret(e.tier) ? '#d08aff' : '#ffd36b',
      });
      this.shake = 18;
      this.flash = 0.8;
      this.slowmo = 0.75;
      setIntensity(this.dtime >= VICTORY_TIME ? 3 : partner ? 2 : 1);
    } else if (e.kind === 'golem') {
      this.pickups.push(this.mkPickup(e.x, e.y, 'chest', 1));
      // 무너진 참고서 탑에서 문제집이 쏟아진다
      for (let i = 0; i < 3 && this.enemies.length < this.enemyCap; i++) {
        const a = (i / 3) * Math.PI * 2;
        this.spawnEnemy('skeleton', e.x + Math.cos(a) * 26, e.y + Math.sin(a) * 26);
      }
    } else if (e.kind === 'slime' && this.enemies.length < this.enemyCap) {
      for (const off of [-12, 12]) this.spawnEnemy('slimeling', e.x + off, e.y + (Math.random() - 0.5) * 10);
    }
    this.dropGem(e.x, e.y, e.xp);
    if (e.elite) for (let i = 0; i < 3; i++) this.pickups.push(this.mkPickup(e.x + (Math.random() - 0.5) * 30, e.y + (Math.random() - 0.5) * 30, 'coin', 2));
    const r = Math.random();
    if (r < 0.007) this.pickups.push(this.mkPickup(e.x, e.y, 'heal', 30));
    else if (r < 0.0085) this.pickups.push(this.mkPickup(e.x, e.y, 'magnet', 0));
    else if (r < 0.05) this.pickups.push(this.mkPickup(e.x + 6, e.y, 'coin', 1 + Math.floor(Math.random() * 3)));
  }

  private mkPickup(x: number, y: number, kind: PickupKind, value: number): Pickup {
    return { x, y, kind, value, vacuum: false, speed: 0, bob: Math.random() * 6, taken: false };
  }

  private dropGem(x: number, y: number, value: number) {
    let gems = 0;
    for (const pk of this.pickups) if (pk.kind === 'gem') gems++;
    if (gems > 450) {
      const target = this.pickups.find((pk) => pk.kind === 'gem' && !pk.vacuum);
      if (target) {
        target.value += value;
        return;
      }
    }
    this.pickups.push(this.mkPickup(x, y, 'gem', value));
  }

  private nearestEnemies(n: number, maxDist: number): Enemy[] {
    const p = this.player;
    const list: { e: Enemy; d: number }[] = [];
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
      if (d < maxDist * maxDist) list.push({ e, d });
    }
    list.sort((a, b) => a.d - b.d);
    return list.slice(0, n).map((x) => x.e);
  }

  private tickTimer(id: WeaponId, dt: number, cd: number): boolean {
    const t = (this.weaponTimers.get(id) ?? 0) - dt;
    if (t <= 0) {
      const steel = this.synergies.has('armory') && (id === 'axe' || id === 'whip') ? 0.8 : 1;
      this.weaponTimers.set(id, cd * this.cdMult * steel);
      return true;
    }
    this.weaponTimers.set(id, t);
    return false;
  }

  private lifesteal(amount: number) {
    const take = Math.min(amount, this.healBudget);
    if (take <= 0) return;
    this.healBudget -= take;
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + take);
  }

  private orbitParams(lv: number, evo: boolean) {
    const extra = this.amount + (this.synergies.has('bladestorm') ? 4 : 0);
    if (evo) {
      // 연필 토네이도(각성): 3초마다 회오리처럼 바깥으로 크게 퍼졌다가 돌아온다
      const ph = this.time % 3;
      const burst = ph < 1.1 ? Math.sin((ph / 1.1) * Math.PI) : 0;
      return { count: 6 + extra, dmg: 30, speed: 4.4 + burst * 3, radius: (115 + burst * 220) * this.areaMult, size: 1.5 };
    }
    return {
      count: [1, 2, 2, 3, 3, 4, 4, 5][lv - 1] + extra,
      dmg: 10 + (lv >= 3 ? 4 : 0) + (lv >= 5 ? 4 : 0) + (lv >= 7 ? 4 : 0),
      speed: 3 + (lv >= 3 ? 0.6 : 0) + (lv >= 7 ? 0.6 : 0),
      radius: (80 + (lv >= 5 ? 20 : 0)) * this.areaMult,
      size: 1,
    };
  }

  private auraRadius(lv: number, evo: boolean) {
    return (60 + 10 * lv + (evo ? 50 : 0)) * this.areaMult * (this.synergies.has('sanctuary') ? 1.2 : 1);
  }

  private updateWeapons(dt: number) {
    const p = this.player;
    const area = this.areaMult;

    const wand = this.weapons.get('wand');
    if (wand) {
      const evo = this.evolved.has('wand');
      const cd = evo ? 0.45 : Math.max(0.35, 1.0 - 0.06 * (wand - 1));
      if (this.tickTimer('wand', dt, cd)) {
        const count = (evo ? 4 : 1 + (wand >= 3 ? 1 : 0) + (wand >= 6 ? 1 : 0)) + this.amount;
        const dmg = (12 + 5 * (Math.min(wand, 2) - 1) + (wand >= 4 ? 5 : 0) + (wand >= 7 ? 5 : 0) + (evo ? 12 : 0)) * (this.synergies.has('prism') ? 1.25 : 1);
        // 황금 샤프(각성): 샤프심 4개, 관통 대신 다음 적에게 튕긴다 (pierce = 맞힐 수 있는 적 수)
        // 발사체가 늘 때마다 튕김이 통째로 곱해지므로 튕김 수는 낮게 두고, 광속 필기는 샤프심 수 대신 피해를 올린다
        const pierce = evo ? 4 : 1 + (wand >= 5 ? 1 : 0) + (wand >= 8 ? 1 : 0);
        const targets = this.nearestEnemies(count, 650);
        const aim = targets[0] ? Math.atan2(targets[0].y - (p.y - 8), targets[0].x - p.x) : Math.atan2(p.dirY, p.dirX);
        this.tools.pen = { t: 0.28, ang: aim };
        const tip = this.toolTip(aim);
        for (let i = 0; i < count; i++) {
          const t = targets[i] ?? targets[0];
          let dx = p.dirX;
          let dy = p.dirY;
          if (t) {
            dx = t.x - tip.x;
            dy = t.y - tip.y;
            const d = Math.hypot(dx, dy) || 1;
            dx /= d;
            dy /= d;
          }
          if (!targets[i] && i > 0) {
            const a = Math.atan2(dy, dx) + (i % 2 ? 0.25 : -0.25) * Math.ceil(i / 2);
            dx = Math.cos(a);
            dy = Math.sin(a);
          }
          this.projectiles.push(
            this.mkProjectile('orb', 'wand', tip.x, tip.y, dx * (evo ? 620 : 460), dy * (evo ? 620 : 460), (wand >= 8 ? 8 : 6) * area * (evo ? 1.3 : 1), dmg, pierce, 1.6, evo),
          );
        }
        sfx.shoot();
      }
    }

    const aura = this.weapons.get('aura');
    if (aura) {
      const evo = this.evolved.has('aura');
      this.auraTick -= dt;
      if (this.auraTick <= 0) {
        this.auraTick = 0.45;
        const r = this.auraRadius(aura, evo);
        const dmg = (5 + 3 * aura) * (evo ? 1.3 : 1);
        this.query(p.x, p.y, r, (e) => {
          this.hitEnemy(e, dmg, p.x, p.y, 70, 'aura');
          // 몰입의 경지(각성): 범위 안의 적은 느려진다
          if (evo) this.chill(e, 0.6, 0);
        });
        this.fx.push({ kind: 'wave', x: p.x, y: p.y, life: 0.42, max: 0.42, dir: 0, len: 0, r, color: evo ? '255,140,210' : '110,232,192', seed: 0 });
      }
      if (evo) {
        // 3초마다 음파 폭발: 크게 밀쳐내며 큰 피해
        this.auraPulse -= dt;
        if (this.auraPulse <= 0) {
          this.auraPulse = 3;
          const r = this.auraRadius(aura, evo) * 1.35;
          this.query(p.x, p.y, r, (e) => this.hitEnemy(e, (5 + 3 * aura) * 6, p.x, p.y, 650, 'aura'));
          this.fx.push({ kind: 'nova', x: p.x, y: p.y, life: 0.5, max: 0.5, dir: 0, len: 0, r, color: '#ff8ad0', seed: 0 });
          for (let i = 0; i < 3; i++) this.fx.push({ kind: 'wave', x: p.x, y: p.y, life: 0.5 + i * 0.1, max: 0.5 + i * 0.1, dir: 0, len: 0, r, color: '255,120,200', seed: 0 });
          this.shake = Math.max(this.shake, 6);
          sfx.boom();
        }
      }
    }

    const orbit = this.weapons.get('orbit');
    if (orbit) {
      const o = this.orbitParams(orbit, this.evolved.has('orbit'));
      this.orbitAngle += o.speed * (this.synergies.has('armory') ? 1.5 : 1) * dt;
      for (let i = 0; i < o.count; i++) {
        const a = this.orbitAngle + (i / o.count) * Math.PI * 2;
        const bx = p.x + Math.cos(a) * o.radius;
        const by = p.y + Math.sin(a) * o.radius;
        this.query(bx, by, 13 * area * o.size, (e) => {
          if ((e.hitAt.orbit ?? -1) > this.time) return;
          e.hitAt.orbit = this.time + 0.35;
          this.hitEnemy(e, o.dmg, p.x, p.y, 240, 'orbit');
        });
      }
    }

    const lightning = this.weapons.get('lightning');
    if (lightning) {
      const evo = this.evolved.has('lightning');
      const cd = evo ? 1.0 : Math.max(0.9, 2.4 - 0.15 * lightning);
      if (this.tickTimer('lightning', dt, cd)) {
        const strikes = 1 + (lightning >= 3 ? 1 : 0) + (lightning >= 5 ? 1 : 0) + (lightning >= 7 ? 1 : 0) + (lightning >= 8 ? 1 : 0) + this.amount;
        const dmg = (25 + 10 * (lightning - 1)) * (evo ? 1.4 : 1);
        const r = (lightning >= 6 ? 55 : 40) * area * (evo ? 1.4 : 1);
        const vw = this.viewW / 2;
        const vh = this.viewH / 2;
        const visible = this.enemies.filter((e) => !e.dead && Math.abs(e.x - p.x) < vw && Math.abs(e.y - p.y) < vh);
        let struck = 0;
        for (let i = 0; i < strikes && visible.length > 0; i++) {
          const t = visible.splice(Math.floor(Math.random() * visible.length), 1)[0];
          this.strike(t.x, t.y, r, dmg, 'lightning', evo);
          if (evo) this.chainLightning(t, dmg * 0.6);
          if (this.synergies.has('superconduct')) this.query(t.x, t.y, r, (e) => this.chill(e, 2, 0.5));
          if (this.synergies.has('elements')) {
            this.query(t.x, t.y, r * 1.3, (e) => this.chill(e, 1.5, 0));
            const dur = 1.6 * this.durMult;
            if (this.zones.length < 60) this.zones.push({ x: t.x, y: t.y, r: r * 0.9, dps: 18, life: dur, maxLife: dur, tick: 0, evo: false });
          }
          struck++;
        }
        if (struck) {
          sfx.zap();
          this.shake = Math.max(this.shake, 3);
        }
      }
    }

    const whip = this.weapons.get('whip');
    if (whip) {
      const evo = this.evolved.has('whip');
      const cd = Math.max(0.6, 1.3 - (whip >= 3 ? 0.15 : 0) - (whip >= 6 ? 0.15 : 0)) * (evo ? 0.8 : 1);
      if (this.tickTimer('whip', dt, cd)) {
        const dmg = (15 + 6 * (whip - 1 - (whip >= 4 ? 1 : 0))) * (evo ? 1.7 : 1);
        const len = (140 + (whip >= 2 ? 20 : 0) + (whip >= 5 ? 20 : 0) + (whip >= 7 ? 20 : 0)) * area * (evo ? 1.2 : 1);
        const half = (whip >= 8 ? 34 : 24) * area * (evo ? 1.2 : 1);
        // 1m 지휘봉(각성): 한 바퀴 크게 돌린다
        const dirs = evo ? [p.facing] : whip >= 4 ? [p.facing, -p.facing] : [p.facing];
        if (evo) {
          const a0 = -Math.PI / 2 - 0.4;
          this.sweeps.push({ dir: p.facing, offY: -4, t: 0, a0, a1: a0 + Math.PI * 2 + 0.4, swing: 0.3, life: 0.4, prev: a0, len, half, dmg, evo, hit: new Set() });
        } else dirs.forEach((dir, i) => {
          this.sweeps.push({ dir, offY: -4 + i * 10, t: 0, a0: RULER_A0, a1: RULER_A1, swing: RULER_SWING, life: RULER_LIFE, prev: RULER_A0, len, half, dmg, evo, hit: new Set() });
        });
        sfx.whip();
      }
    }

    const fire = this.weapons.get('fire');
    if (fire) {
      const evo = this.evolved.has('fire');
      const cd = fire >= 7 ? 2.4 : 3;
      if (this.tickTimer('fire', dt, cd)) {
        const count = 1 + (fire >= 4 ? 1 : 0) + (fire >= 8 ? 1 : 0) + this.amount;
        const r = (45 + (fire >= 3 ? 12 : 0) + (fire >= 6 ? 12 : 0)) * area * (evo ? 1.3 : 1);
        const dps = (16 + (fire >= 2 ? 8 : 0) + (fire >= 5 ? 8 : 0) + (fire >= 7 ? 8 : 0)) * (evo ? 1.4 : 1);
        const dur = (2.6 + (fire >= 2 ? 0.5 : 0) + (fire >= 5 ? 0.5 : 0) + (evo ? 1 : 0)) * this.durMult;
        const targets = this.nearestEnemies(14, 400);
        for (let i = 0; i < count; i++) {
          const t = targets.length ? targets[Math.floor(Math.random() * targets.length)] : null;
          const a = Math.random() * Math.PI * 2;
          const x = t ? t.x : p.x + Math.cos(a) * 140;
          const y = t ? t.y : p.y + Math.sin(a) * 140;
          this.zones.push({ x, y, r, dps, life: dur, maxLife: dur, tick: 0, evo, pen: true });
        }
        sfx.fire();
      }
      // 무지개 형광펜(각성): 걸어간 자리에 형광 자국이 길게 남는다
      if (evo && p.moving) {
        this.trailTick -= dt;
        if (this.trailTick <= 0 && this.zones.length < 90) {
          this.trailTick = 0.09;
          const life = 2.4 * this.durMult;
          this.zones.push({ x: p.x, y: p.y + 8, r: 30 * area, dps: 30, life, maxLife: life, tick: 0, evo: true });
        }
      }
    }

    const crusade = this.synergies.has('crusade') ? 1.25 : 1;

    const axe = this.weapons.get('axe');
    if (axe) {
      const evo = this.evolved.has('axe');
      if (this.tickTimer('axe', dt, evo ? 1.3 : 1.4)) {
        const dmg = (26 + (axe >= 2 ? 6 : 0) + (axe >= 3 ? 10 : 0) + (axe >= 6 ? 10 : 0) + (axe >= 8 ? 10 : 0)) * (evo ? 1.5 : 1);
        const size = (axe >= 8 ? 1.3 : 1) * (evo ? 1.4 : 1) * area * crusade;
        if (evo) {
          // 백과사전 낙하(각성): 적 무리 위로 거대한 사전을 떨어뜨려 쿵!
          const n = 3 + this.amount;
          const targets = this.nearestEnemies(12, 520);
          for (let i = 0; i < n; i++) {
            const t = targets.length ? targets[Math.floor(Math.random() * targets.length)] : null;
            const a = Math.random() * Math.PI * 2;
            const tx = t ? t.x : p.x + Math.cos(a) * 170;
            const ty = t ? t.y : p.y + Math.sin(a) * 170;
            this.bombs.push({ sx: p.x, sy: p.y - 10, tx, ty, t: 0, dur: 0.6 + i * 0.08, r: 105 * size * 0.75, dmg: dmg * 1.6, evo: false, mini: false, src: 'axe' });
          }
        } else {
          const n = 2 + (axe >= 5 ? 1 : 0) + this.amount;
          const pierce = 3 + (axe >= 4 ? 2 : 0) + (axe >= 7 ? 2 : 0);
          for (let i = 0; i < n; i++) {
            const vx = p.facing * 60 + (i - (n - 1) / 2) * 140 + (Math.random() - 0.5) * 40;
            const pr = this.mkProjectile('axe', 'axe', p.x, p.y - 10, vx, -560 - Math.random() * 80, 14 * size, dmg, pierce, 2, false);
            pr.grav = 1100;
            this.projectiles.push(pr);
          }
        }
        sfx.whip();
      }
    }

    const cross = this.weapons.get('cross');
    if (cross) {
      const evo = this.evolved.has('cross');
      if (this.tickTimer('cross', dt, evo ? 1.4 : 1.8)) {
        const dmg = (18 + (cross >= 2 ? 10 : 0) + (cross >= 5 ? 10 : 0) + (cross >= 7 ? 10 : 0)) * (evo ? 1.6 : 1);
        const size = (cross >= 8 ? 1.3 : 1) * (evo ? 1.5 : 1) * area * crusade;
        const speed = cross >= 4 ? 600 : 520;
        const span = cross >= 4 ? 1.6 : 1.4;
        const n = (evo ? 2 : 1 + (cross >= 3 ? 1 : 0) + (cross >= 6 ? 1 : 0)) + this.amount;
        const targets = this.nearestEnemies(n, 600);
        for (let i = 0; i < n; i++) {
          let a: number;
          if (targets[i]) a = Math.atan2(targets[i].y - p.y, targets[i].x - p.x);
          else a = Math.atan2(p.dirY, p.dirX) + (i - (n - 1) / 2) * 0.5;
          this.projectiles.push(this.mkProjectile('cross', 'cross', p.x, p.y - 4, Math.cos(a) * speed, Math.sin(a) * speed, 13 * size, dmg, 999, span * 1.15, evo));
        }
        sfx.shoot();
      }
    }

    const frost = this.weapons.get('frost');
    if (frost) {
      const evo = this.evolved.has('frost');
      if (this.tickTimer('frost', dt, evo ? 1.1 : frost >= 7 ? 1.3 : 1.6)) {
        const n = 6 + (frost >= 2 ? 2 : 0) + (frost >= 5 ? 2 : 0) + (frost >= 8 ? 2 : 0) + this.amount * 2;
        const dmg = (8 + (frost >= 3 ? 6 : 0) + (frost >= 6 ? 6 : 0) + (frost >= 8 ? 6 : 0)) * (evo ? 1.5 : 1);
        const pierce = evo ? 3 : 1 + (frost >= 6 ? 1 : 0);
        const off = this.clock * 2.3;
        for (let i = 0; i < n; i++) {
          const a = off + (i / n) * Math.PI * 2;
          this.projectiles.push(this.mkProjectile('ice', 'frost', p.x, p.y - 4, Math.cos(a) * 380, Math.sin(a) * 380, 7 * area * (evo ? 1.3 : 1), dmg, pierce, 0.9 * this.durMult, evo));
        }
        this.tools.tape = { t: 0.45, ang: off };
        sfx.ice();
      }
    }

    const beam = this.weapons.get('beam');
    this.projOn = !!beam && this.evolved.has('beam');
    if (beam && this.projOn) {
      // 빔 프로젝터(각성): 머리 위에 뜬 프로젝터가 목표를 따라 빛을 비추고, 끝에 펼쳐진 스크린이 적을 태운다
      const dev = this.projectorDevice();
      const t = this.nearestEnemies(1, 650)[0];
      const want = t ? Math.atan2(t.y - dev.y, t.x - dev.x) : this.projAngle;
      let diff = want - this.projAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.projAngle += Math.max(-3 * dt, Math.min(3 * dt, diff));
      this.projTick -= dt;
      if (this.projTick <= 0) {
        this.projTick = 0.12;
        const dmg = (20 + 8 * 3) * 0.32;
        const g = this.projectorGeo();
        const reach = g.len + g.depth;
        let sparks = 0;
        // 빛(점점 넓어지는 사다리꼴)과 스크린(사각형)을 한 번에 판정한다
        this.query(g.lx + g.ca * reach * 0.5, g.ly + g.sa * reach * 0.5, reach * 0.5 + g.half, (e) => {
          const rx = e.x - g.lx;
          const ry = e.y - g.ly;
          const along = rx * g.ca + ry * g.sa;
          const perp = Math.abs(-rx * g.sa + ry * g.ca);
          let mult = 0;
          if (along >= -e.r && along <= g.len) {
            const w = g.w0 + (g.w1 - g.w0) * (Math.max(0, along) / g.len);
            if (perp <= w + e.r) mult = 1;
          } else if (along > g.len && along <= reach + e.r && perp <= g.half + e.r) mult = 1.3;
          if (!mult) return;
          this.hitEnemy(e, dmg * mult, g.lx, g.ly, 30, 'beam');
          if (sparks < 4 && this.particles.length < 760) {
            sparks++;
            const a = Math.random() * Math.PI * 2;
            this.particles.push({ x: e.x, y: e.y - 4, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 40, life: 0.3, max: 0.3, color: Math.random() < 0.5 ? '#bfe8ff' : '#ffffff', size: 3, grav: 120, glow: true });
          }
        });
      }
      // 낮게 웅웅거리는 프로젝터 팬 소리
      this.projHum -= dt;
      if (this.projHum <= 0) {
        this.projHum = 1.6;
        sfx.projector();
      }
    } else if (beam) {
      if (this.tickTimer('beam', dt, beam >= 8 ? 1.8 : 2.2)) {
        const prism = this.synergies.has('prism') ? 2 : 0;
        const dmg = 20 + (beam >= 2 ? 8 : 0) + (beam >= 5 ? 8 : 0) + (beam >= 8 ? 8 : 0);
        const len = (300 + (beam >= 3 ? 80 : 0)) * area;
        const width = (10 + (beam >= 6 ? 6 : 0)) * area;
        const n = 1 + (beam >= 4 ? 1 : 0) + (beam >= 7 ? 1 : 0) + prism + this.amount;
        const t = this.nearestEnemies(1, 600)[0];
        const base = t ? Math.atan2(t.y - (p.y - 8), t.x - p.x) : Math.atan2(p.dirY, p.dirX);
        this.tools.laser = { t: 0.4, ang: base };
        const tip = this.toolTip(base, 26);
        for (let i = 0; i < n; i++) this.fireBeam(tip.x, tip.y, base + (i - (n - 1) / 2) * 0.35, len, width, dmg, false);
        sfx.beam();
      }
    }

    const spirit = this.weapons.get('spirit');
    if (spirit) {
      const evo = this.evolved.has('spirit');
      if (this.tickTimer('spirit', dt, evo ? 0.9 : 1.5)) {
        const n = 1 + (spirit >= 2 ? 1 : 0) + (spirit >= 4 ? 1 : 0) + (spirit >= 6 ? 1 : 0) + (spirit >= 8 ? 2 : 0) + this.amount;
        const dmg = (12 + (spirit >= 3 ? 5 : 0) + (spirit >= 7 ? 5 : 0)) * (evo ? 1.3 : 1);
        const pierce = evo ? 1 : 1 + (spirit >= 5 ? 1 : 0);
        const sp = spirit >= 7 || evo ? 320 : 260;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
          this.projectiles.push(this.mkProjectile('wisp', 'spirit', p.x, p.y - 6, Math.cos(a) * sp, Math.sin(a) * sp, 8 * area, dmg, pierce, 3 * this.durMult, evo));
        }
      }
    }

    const bomb = this.weapons.get('bomb');
    if (bomb) {
      const evo = this.evolved.has('bomb');
      if (this.tickTimer('bomb', dt, evo ? 2 : bomb >= 6 ? 2.2 : 2.8)) {
        const n = 1 + (bomb >= 4 ? 1 : 0) + (bomb >= 7 ? 1 : 0) + this.amount;
        const dmg = (30 + (bomb >= 2 ? 12 : 0) + (bomb >= 5 ? 12 : 0) + (bomb >= 8 ? 12 : 0)) * (evo ? 1.4 : 1);
        const r = (60 + (bomb >= 3 ? 15 : 0) + (bomb >= 8 ? 15 : 0)) * area;
        const targets = this.nearestEnemies(10, 450);
        for (let i = 0; i < n; i++) {
          const t = targets.length ? targets[Math.floor(Math.random() * targets.length)] : null;
          const a = Math.random() * Math.PI * 2;
          const tx = t ? t.x : p.x + Math.cos(a) * 160;
          const ty = t ? t.y : p.y + Math.sin(a) * 160;
          this.bombs.push({ sx: p.x, sy: p.y - 10, tx, ty, t: 0, dur: 0.55, r, dmg, evo, mini: false, src: 'bomb' });
        }
        sfx.whip();
      }
    }

    if (this.synergies.has('heaven')) {
      this.heavenTimer -= dt;
      if (this.heavenTimer <= 0) {
        this.heavenTimer = 6;
        const r = 360 * area;
        this.query(p.x, p.y, r, (e) => this.hitEnemy(e, 140, p.x, p.y, 260, null));
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20);
        // 종소리가 금빛 음파로 퍼진다
        for (let i = 0; i < 3; i++) {
          const life = 0.55 + i * 0.2;
          this.fx.push({ kind: 'wave', x: p.x, y: p.y, life, max: life, dir: 0, len: 0, r: r * (0.55 + i * 0.22), color: '255,215,90', seed: 0 });
        }
        // 음표가 사방으로 튀어 나간다
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + Math.random() * 0.3;
          this.fx.push({ kind: 'note', x: p.x, y: p.y - 30, life: 0.9, max: 0.9, dir: a, len: 120 + Math.random() * 60, r: 0, color: i % 2 ? '#fff3b0' : '#ffd36b', seed: i });
        }
        // 급식(바나나우유)이 튀어나왔다가 학생에게 돌아오며 회복
        for (let i = 0; i < 6; i++) {
          this.fx.push({ kind: 'food', x: p.x, y: p.y, life: 1, max: 1, dir: (i / 6) * Math.PI * 2 + 0.3, len: 70, r: 0, color: '', seed: i });
        }
        for (let i = 0; i < 14 && this.particles.length < 800; i++) {
          this.particles.push({ x: p.x + (Math.random() - 0.5) * 30, y: p.y + 10 - Math.random() * 30, vx: (Math.random() - 0.5) * 20, vy: -60 - Math.random() * 60, life: 0.8, max: 0.8, color: Math.random() < 0.5 ? '#7dff9a' : '#d8ffe4', size: 3, grav: 0, glow: true });
        }
        this.texts.push({ x: p.x, y: p.y - 40, vy: -50, text: '+20', life: 0.9, max: 0.9, color: '#7dff9a', size: 15 });
        this.fx.push({ kind: 'icon', x: p.x, y: p.y, life: 1.2, max: 1.2, dir: 0, len: 0, r: 0, color: 'bell', seed: 0 });
        this.flash = Math.max(this.flash, 0.25);
        this.shake = Math.max(this.shake, 6);
        if (this.lunchBellOn) {
          sfx.bell();
          sfx.zap();
        }
      }
    }

    // 시험 전날 밤 · 밤샘 폭풍: 초승달이 뜨고 푸른 벼락이 쏟아진다
    if (this.synergies.has('elements')) {
      this.stormTimer -= dt;
      if (this.stormTimer <= 0) {
        this.stormTimer = 10;
        const vw = this.viewW / 2;
        const vh = this.viewH / 2;
        const pool = this.enemies.filter((e) => !e.dead && Math.abs(e.x - p.x) < vw && Math.abs(e.y - p.y) < vh);
        for (let i = 0; i < 8; i++) {
          const delay = 0.25 + i * 0.09;
          if (pool.length) {
            const t = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
            this.stormQueue.push({ e: t, x: t.x, y: t.y, t: delay });
          } else {
            const a = (i / 8) * Math.PI * 2;
            this.stormQueue.push({ e: null, x: p.x + Math.cos(a) * 180, y: p.y + Math.sin(a) * 180, t: delay });
          }
        }
        this.nightFlash = 1.5;
        this.fx.push({ kind: 'icon', x: p.x, y: p.y, life: 1.5, max: 1.5, dir: 0, len: 0, r: 0, color: 'moon', seed: 0 });
        this.texts.push({ x: p.x, y: p.y - 136, vy: -16, text: '밤샘 폭풍!', life: 1.3, max: 1.3, color: '#a8c8ff', size: 16 });
      }
    }
    this.nightFlash = Math.max(0, this.nightFlash - dt);
    if (this.stormQueue.length) {
      const r = 62 * area;
      for (const q of this.stormQueue) {
        q.t -= dt;
        if (q.t > 0) continue;
        if (q.e && !q.e.dead) {
          q.x = q.e.x;
          q.y = q.e.y;
        }
        this.strike(q.x, q.y, r, 90, 'lightning', true);
        this.query(q.x, q.y, r, (e) => this.chill(e, 1.5, 0.8));
        const dur = 2 * this.durMult;
        if (this.zones.length < 80) this.zones.push({ x: q.x, y: q.y, r: r * 0.9, dps: 20, life: dur, maxLife: dur, tick: 0, evo: true });
        this.shake = Math.max(this.shake, 5);
        sfx.zap();
      }
      this.stormQueue = this.stormQueue.filter((q) => q.t > 0);
    }

    // 필통 대폭발 · 필통 터뜨리기: 연필과 사전이 사방으로 튀어 나간다
    if (this.synergies.has('armory')) {
      this.caseTimer -= dt;
      if (this.caseTimer <= 0) {
        this.caseTimer = 8;
        this.caseBurst = 0.34;
        this.fx.push({ kind: 'icon', x: p.x, y: p.y, life: 0.85, max: 0.85, dir: 0, len: 0, r: 0, color: 'case', seed: 0 });
      }
    }
    if (this.caseBurst > 0) {
      this.caseBurst -= dt;
      if (this.caseBurst <= 0) {
        const off = Math.random() * Math.PI;
        for (let i = 0; i < 12; i++) {
          const a = off + (i / 12) * Math.PI * 2;
          this.projectiles.push(this.mkProjectile('pencil', 'orbit', p.x, p.y - 40, Math.cos(a) * 520, Math.sin(a) * 520, 10 * area, 40, 3, 0.9, false));
        }
        for (let i = 0; i < 4; i++) {
          const a = off + Math.PI / 4 + (i / 4) * Math.PI * 2;
          this.projectiles.push(this.mkProjectile('axe', 'axe', p.x, p.y - 40, Math.cos(a) * 380, Math.sin(a) * 380, 16 * area, 70, 999, 1.1, false));
        }
        // 지우개·종이·클립 색 조각이 팔랑팔랑 흩어진다
        const confetti = ['#ff8aa0', '#ffd23f', '#3a7ad8', '#4ab85a', '#ffffff', '#c8ccd8'];
        for (let i = 0; i < 18 && this.particles.length < 820; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 80 + Math.random() * 200;
          this.particles.push({ x: p.x, y: p.y - 40, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.9, max: 1, color: confetti[i % confetti.length], size: 5, grav: 260, glow: false, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 20 });
        }
        this.fx.push({ kind: 'wave', x: p.x, y: p.y, life: 0.45, max: 0.45, dir: 0, len: 0, r: 220 * area, color: '255,210,63', seed: 0 });
        this.fx.push({ kind: 'nova', x: p.x, y: p.y - 40, life: 0.3, max: 0.3, dir: 0, len: 0, r: 60, color: '#ffffff', seed: 0 });
        this.texts.push({ x: p.x, y: p.y - 92, vy: -30, text: '와르르!', life: 0.9, max: 0.9, color: '#ffd23f', size: 17 });
        this.shake = Math.max(this.shake, 9);
        sfx.boom();
      }
    }
  }

  // ---------- 시크릿 보스 전리품 스킬 ----------
  private tickTrophy(id: TrophyId, dt: number, cd: number) {
    const t = (this.trophyTimers.get(id) ?? 1) - dt;
    if (t <= 0) {
      this.trophyTimers.set(id, cd * this.cdMult * (this.trophyCombos.has('graduate') ? 0.7 : 1));
      return true;
    }
    this.trophyTimers.set(id, t);
    return false;
  }

  private micRing(lv: number) {
    const p = this.player;
    const st = micStats(lv);
    const broadcast = this.trophyCombos.has('broadcast');
    for (let i = 0; i < st.n; i++) {
      const a = this.clock + (i / st.n) * Math.PI * 2;
      this.projectiles.push(
        this.mkProjectile('bubble', null, p.x, p.y - 10, Math.cos(a) * 320, Math.sin(a) * 320, 9 * this.areaMult, st.dmg * (broadcast ? 1.6 : 1) * this.gradDmg, broadcast ? 999 : 3, 1.3, false),
      );
    }
    this.texts.push({ x: p.x, y: p.y - 44, vy: -24, text: '에… 또…', life: 1, max: 1, color: '#e8f0ff', size: 14 });
    sfx.bossShot();
  }

  private updateTrophies(dt: number) {
    const p = this.player;
    const area = this.areaMult;
    const mic = this.tl('mic');
    if (mic && this.tickTrophy('mic', dt, micStats(mic).cd)) this.micRing(mic);
    const whistle = this.tl('whistle');
    if (whistle) {
      const st = whistleStats(whistle);
      if (this.tickTrophy('whistle', dt, st.cd)) {
        const r = st.r * area * (this.trophyCombos.has('assembly') ? 1.4 : 1);
        this.query(p.x, p.y, r, (e) => {
          this.hitEnemy(e, st.dmg * this.gradDmg, p.x, p.y, 700, null);
          this.chill(e, 0, st.freeze);
        });
        this.fx.push({ kind: 'nova', x: p.x, y: p.y, life: 0.5, max: 0.5, dir: 0, len: 0, r, color: '#ffe46a', seed: 0 });
        this.texts.push({ x: p.x, y: p.y - 60, vy: -24, text: '삐이익!', life: 1, max: 1, color: '#ffe46a', size: 16 });
        this.shake = Math.max(this.shake, 5);
        sfx.whistle();
        if (mic && this.trophyCombos.has('assembly')) this.micRing(mic);
      }
    }
    const remote = this.tl('remote');
    if (remote) {
      const st = remoteStats(remote);
      if (this.tickTrophy('remote', dt, st.cd)) {
        const n = st.n + (this.trophyCombos.has('drill') ? 2 : 0);
        const r = 85 * area * (this.trophyCombos.has('cliff') ? 1.3 : 1);
        const targets = this.nearestEnemies(16, 520);
        for (let i = 0; i < n; i++) {
          const t = targets.length ? targets[Math.floor(Math.random() * targets.length)] : null;
          const a = Math.random() * Math.PI * 2;
          const tx = t ? t.x : p.x + Math.cos(a) * 180;
          const ty = t ? t.y : p.y + Math.sin(a) * 180;
          this.bombs.push({ sx: p.x, sy: p.y - 10, tx, ty, t: 0, dur: 0.5 + i * 0.06, r, dmg: st.dmg * this.gradDmg, evo: false, mini: false, src: null });
        }
      }
    }
    const watch = this.tl('watch');
    if (watch && this.tickTrophy('watch', dt, watchStats(watch).cd)) this.startWatch(watch);
    this.updateWatch(dt);
    const tea = this.tl('tea');
    if (tea && this.tickTrophy('tea', dt, teaStats(tea).cd)) this.sipTea(tea);
    if (this.teaT > 0) this.teaT = Math.max(0, this.teaT - dt);
    const cash = this.tl('money1');
    if (cash && this.tickTrophy('money1', dt, cashStats(cash).cd)) this.throwCash(cash);
    const bolt = this.tl('money2');
    if (bolt && this.tickTrophy('money2', dt, boltStats(bolt).cd)) this.moneyBolt(bolt);
    if (this.trophyCombos.has('graduate')) this.updateGraduation(dt);
  }

  // ======================= 5콤보 · 졸업 선언 =======================
  private get gradFrozen() {
    const g = this.grad;
    return g.intro >= 0 || (g.t >= 0 && g.t < GRAD_CUT);
  }

  private playerBob() {
    const p = this.player;
    const n = this.heroSprite ? this.heroSprite.frames.length : 4;
    const frame = p.moving ? Math.floor(p.step) % n : 0;
    return p.moving ? (frame % 2 ? 3 : 0) : Math.sin(this.clock * 2.5) > 0.6 ? 1 : 0;
  }

  // 머리에 쓴 학사모 그림의 위쪽 끝 (월드 좌표 y)
  private capTop() {
    const h = this.heroSprite ? this.heroSprite.h : 51;
    return this.player.y - this.playerBob() + h / 2 - h + 3 + CAP_OY;
  }

  private startGradIntro() {
    this.grad.intro = 0;
    this.grad.capOn = false;
    this.flash = Math.max(this.flash, 0.4);
    sfx.domain();
  }

  // 시간이 멈춘 동안: 연출 시계만 실제 시간으로 흐른다
  private updateGradFrozen(dt: number) {
    const g = this.grad;
    this.shake = Math.max(0, this.shake - dt * 30);
    this.flash = Math.max(0, this.flash - dt * 3);
    if (g.intro >= 0) {
      const prev = g.intro;
      g.intro += dt;
      const at = (x: number) => prev < x && g.intro >= x;
      for (let i = 0; i < 5; i++) if (at(INTRO_POP + i * 0.12)) sfx.ping(i);
      if (at(INTRO_STAR)) sfx.ice();
      if (at(INTRO_HIT)) this.gradIntroHit();
      if (at(INTRO_HIT + 0.1)) sfx.fanfare();
      if (g.intro >= INTRO_END) {
        g.intro = -1;
        g.timer = 1.8;
        this.gradRelease();
      }
      return;
    }
    const prev = g.t;
    g.t += dt;
    if (prev < GRAD_CUT && g.t >= GRAD_CUT) sfx.domain();
  }

  // 첫 발동: 다섯 전리품이 모여 학사모가 되는 순간
  private gradIntroHit() {
    const p = this.player;
    this.grad.capOn = true;
    this.flash = 1;
    this.shake = 14;
    // 둘레의 적에게 표식만 새겨 둔다: 피해는 멈춘 시간이 풀리는 순간 한꺼번에 터진다
    this.grad.marked = [];
    this.query(p.x, p.y, 320, (e) => { this.grad.marked.push(e); });
    sfx.stamp();
    sfx.bell();
  }

  // 첫 발동 연출이 끝나며 시간이 다시 흐를 때: 색종이가 터진다
  private gradRelease() {
    const p = this.player;
    for (let i = 0; i < 48 && this.particles.length < 840; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 140 + Math.random() * 280;
      this.particles.push({ x: p.x, y: p.y - 40, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140, life: 1.5, max: 1.5, color: GRAD_CONFETTI[i % GRAD_CONFETTI.length], size: 6, grav: 260, glow: false, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 18 });
    }
    this.fx.push({ kind: 'nova', x: p.x, y: p.y, life: 0.5, max: 0.5, dir: 0, len: 0, r: 280, color: '#ffd23f', seed: 0 });
    for (const e of this.grad.marked) if (!e.dead) this.hitEnemy(e, 150, p.x, p.y, 620, null);
    this.grad.marked = [];
    this.shake = Math.max(this.shake, 10);
    sfx.boom();
  }

  private updateGraduation(dt: number) {
    const g = this.grad;
    const p = this.player;
    if (g.intro >= 0 || g.pending) return;
    g.capOn = true;
    if (g.t < 0) {
      g.timer -= dt;
      // 곧 졸업 선언: 학사모 술에서 금가루가 날린다
      if (g.timer < 1.4 && Math.random() < dt * 18 && this.particles.length < 800) {
        this.particles.push({ x: p.x + p.facing * (17 + (Math.random() - 0.5) * 6), y: this.capTop() + 22, vx: (Math.random() - 0.5) * 24, vy: -40 - Math.random() * 50, life: 0.6, max: 0.6, color: Math.random() < 0.5 ? '#ffd23f' : '#fff3b0', size: 3, grav: 0, glow: true });
      }
      // 보스 등장 연출과 겹치면 끝날 때까지 잠깐 기다렸다가 펼친다
      if (g.timer <= 0 && !this.bossIntro) this.startGradCast();
      return;
    }
    const prev = g.t;
    g.t += dt;
    const at = (x: number) => prev < x && g.t >= x;
    if (at(GRAD_BIND)) this.gradBind();
    let n = 0;
    for (const pl of g.pillars) if (!pl.fired && g.t >= pl.at) this.firePillar(pl, n++);
    if (at(GRAD_FINALE)) this.gradFinale();
    if (g.t >= GRAD_END) {
      g.t = -1;
      g.pillars = [];
      g.timer = GRAD_CD;
    }
  }

  private startGradCast() {
    const g = this.grad;
    const p = this.player;
    // 컷인은 판마다 처음 한 번만 보여주고, 그다음부터는 바로 마법진을 펼친다 (쉬는 시간에서 '매번'으로 켤 수 있다)
    const cut = this.gradCutinAlways || !g.cutinSeen;
    g.cutinSeen = true;
    g.t = cut ? 0 : GRAD_CUT;
    g.cx = p.x;
    g.cy = p.y;
    g.r = Math.max(200, Math.min(this.viewW, this.viewH) / 2 - 18);
    g.pillars = [];
    this.flash = Math.max(this.flash, cut ? 0.6 : 0.3);
    this.shake = Math.max(this.shake, 6);
    if (cut) sfx.cutin();
    else sfx.domain();
  }

  // 마법진이 다 펼쳐진 순간: 안의 적을 묶고 빛기둥을 예약한다 (가까운 적부터 물결처럼)
  private gradBind() {
    const g = this.grad;
    const R = g.r;
    const d2 = (e: Enemy) => (e.x - g.cx) ** 2 + (e.y - g.cy) ** 2;
    const inside = this.enemies.filter((e) => !e.dead && d2(e) < R * R);
    for (const e of inside) this.chill(e, 2.6, 2.2);
    inside.sort((a, b) => Number(b.kind === 'reaper') - Number(a.kind === 'reaper') || d2(a) - d2(b));
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      g.pillars.push({ x: g.cx + Math.cos(a) * R * 0.62, y: g.cy + Math.sin(a) * R * 0.62, e: null, at: GRAD_BIND + 0.03 + i * 0.05, fired: false, vertex: true });
    }
    for (const e of inside.slice(0, 30)) {
      const d = Math.sqrt(d2(e));
      g.pillars.push({ x: e.x, y: e.y, e, at: GRAD_BIND + 0.26 + (d / R) * 0.45 + Math.random() * 0.04, fired: false, vertex: false });
    }
    this.flash = Math.max(this.flash, 0.3);
    sfx.ice();
  }

  private firePillar(pl: GradPillar, n: number) {
    pl.fired = true;
    if (pl.e && !pl.e.dead) {
      pl.x = pl.e.x;
      pl.y = pl.e.y;
    }
    const r = (pl.vertex ? 64 : 50) * this.areaMult;
    this.query(pl.x, pl.y, r, (e) => this.hitEnemy(e, pl.vertex ? 240 : 400, pl.x, pl.y, 40, null));
    for (let i = 0; i < 7 && this.particles.length < 820; i++) {
      this.particles.push({ x: pl.x + (Math.random() - 0.5) * 24, y: pl.y - Math.random() * 40, vx: (Math.random() - 0.5) * 50, vy: -180 - Math.random() * 260, life: 0.6, max: 0.6, color: Math.random() < 0.5 ? '#ffd23f' : '#fff6d0', size: 3, grav: 0, glow: true });
    }
    if (n < 2) sfx.pillar(this.grad.pillars.indexOf(pl));
    this.shake = Math.max(this.shake, pl.vertex ? 6 : 3);
  }

  // 마무리: 마법진이 부서지며 졸업 도장이 쾅
  private gradFinale() {
    const g = this.grad;
    this.query(g.cx, g.cy, g.r, (e) => this.hitEnemy(e, 180, g.cx, g.cy, 360, null));
    for (let i = 0; i < 44 && this.particles.length < 840; i++) {
      const a = (i / 44) * Math.PI * 2;
      const sp = 80 + Math.random() * 160;
      this.particles.push({ x: g.cx + Math.cos(a) * g.r, y: g.cy + Math.sin(a) * g.r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.8, max: 0.8, color: i % 3 ? '#ffd23f' : '#fff3b0', size: 4, grav: 90, glow: true });
    }
    this.flash = Math.max(this.flash, 0.7);
    this.shake = Math.max(this.shake, 16);
    sfx.stamp();
  }

  private gainTrophy(id: TrophyId) {
    const def = TROPHIES[id];
    const cur = this.trophies.get(id) ?? 0;
    this.paused = true;
    if (cur >= TROPHY_MAX) {
      this.gold += 120;
      sfx.chest();
      this.emitHud();
      this.onChest([{ icon: 'gold', name: '두둑한 용돈', desc: `${def.name}은(는) 이미 최대 레벨이라 용돈 +120원`, color: '#ffd04a', evo: false }], '보스 전리품');
      return;
    }
    const lv = cur + 1;
    this.trophies.set(id, lv);
    if (id === 'grit') this.revives++;
    // 아직 발동하지 않은 조합은 이름만 힌트로 보여준다
    const hints = TROPHY_COMBOS.filter((c) => c.parts.length === 2 && c.parts.includes(id) && !this.trophyCombos.has(c.id) && !trophyComboReady(c, this.trophies));
    const rewards: ChestReward[] = [];
    for (const c of TROPHY_COMBOS) {
      if (this.trophyCombos.has(c.id) || !trophyComboReady(c, this.trophies)) continue;
      this.trophyCombos.add(c.id);
      this.onDiscover('combo', c.id);
      const full = c.parts.length > 2;
      rewards.push({ icon: full ? 'trophy-graduate' : 'trophy-combo', name: `${full ? '5콤보' : '전리품 조합'} · ${c.name}`, desc: trophyComboText(c), color: full ? '#ffcf4a' : '#b06aff', evo: true });
      this.announce({ text: `${full ? '5콤보 발동' : '전리품 조합'} · ${c.name}`, sub: c.lore, life: full ? 3.6 : 3, color: full ? '#ffcf4a' : '#d08aff' }, full);
      if (full) {
        // 상자를 닫으면 5콤보 발동 연출이 시작된다
        this.grad.pending = true;
        this.grad.capOn = false;
        this.grad.timer = 99;
      }
    }
    this.flash = 0.5;
    sfx.evolve();
    this.emitHud();
    const eff = this.tl(id);
    rewards.unshift({
      icon: `trophy-${id}`,
      name: `${def.name}${eff > 1 ? ` LV ${eff}` : ''}${eff > lv ? ' (졸업 +1)' : ''}`,
      desc: `[${def.kind}] ${describeTrophy(id, eff)}${def.lore ? ` · ${def.lore}` : ''}${hints.length ? ` · 조합 힌트: ${hints.map((c) => `「${c.name}」`).join(' ')}` : ''}`,
      color: def.color,
      evo: true,
    });
    // 5콤보는 맨 앞에 크게
    const gi = rewards.findIndex((r) => r.icon === 'trophy-graduate');
    if (gi > 0) rewards.unshift(...rewards.splice(gi, 1));
    const five = gi >= 0;
    this.onChest(rewards, five ? '5콤보 발동! 전설의 졸업생' : rewards.length > 1 ? '전리품 조합 발동!' : lv > 1 ? '전리품 강화!' : '보스 전리품 획득!');
  }

  private updateSticky() {
    for (const e of this.enemies) {
      if (!e.sticky || e.dead || e.sticky > this.time) continue;
      e.sticky = 0;
      const r = 72 * this.areaMult;
      const dmg = e.stickyDmg;
      this.query(e.x, e.y, r, (o) => this.hitEnemy(o, dmg, e.x, e.y, 260, 'spirit'));
      this.fx.push({ kind: 'nova', x: e.x, y: e.y, life: 0.3, max: 0.3, dir: 0, len: 0, r, color: '#ff8ac0', seed: 0 });
      for (let i = 0; i < 8 && this.particles.length < 800; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 80 + Math.random() * 140;
        this.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.7, max: 0.8, color: Math.random() < 0.5 ? '#ff8ac0' : '#ffe35a', size: 6, grav: 180, glow: false, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 16 });
      }
      sfx.boom();
    }
  }

  private updateSweeps(dt: number) {
    const p = this.player;
    for (const sw of this.sweeps) {
      sw.t += dt;
      const ang = sweepAngle(sw);
      if (sw.prev < sw.a1 - 1e-4 || sw.t <= dt) {
        const px = p.x;
        const py = p.y + sw.offY;
        const lo = sw.prev;
        const hi = ang;
        this.query(px, py, sw.len, (e) => {
          if (sw.hit.has(e.id)) return;
          const rx = (e.x - px) * sw.dir;
          const ry = e.y - py;
          const dist = Math.hypot(rx, ry);
          // 적의 크기와 자의 두께만큼 각도 여유를 준다
          const pad = dist < 1 ? Math.PI : Math.asin(Math.min(1, (e.r + sw.half * 0.35) / dist));
          // 한 바퀴 도는 경우를 위해 각도를 휘두르는 구간 근처로 맞춘다
          let a = Math.atan2(ry, rx);
          while (a < lo - pad) a += Math.PI * 2;
          if (a - pad > hi) return;
          sw.hit.add(e.id);
          this.hitEnemy(e, sw.dmg, px, py, sw.evo ? 320 : 200, 'whip');
          if (sw.evo) this.lifesteal(1);
        });
        sw.prev = ang;
      }
    }
    this.sweeps = this.sweeps.filter((sw) => sw.t < sw.life);
  }

  // 밤샘 벼락치기: 맞은 자리에서 가까운 적 3명에게 차례로 튄다
  // 손에 든 필기구 끝(발사 위치)
  private toolTip(ang: number, reach = 24) {
    const p = this.player;
    return { x: p.x + Math.cos(ang) * reach, y: p.y - 8 + Math.sin(ang) * reach };
  }

  // 프로젝터 본체: 학생 머리 위에 둥실 떠 있다
  private projectorDevice() {
    const p = this.player;
    return { x: p.x, y: p.y - 36 + Math.sin(this.clock * 2.6) * 2 };
  }

  // 렌즈 위치와 빛(사다리꼴)·스크린 크기. 판정과 그림이 같은 값을 쓴다
  private projectorGeo() {
    const area = this.areaMult;
    const prism = this.synergies.has('prism');
    const dev = this.projectorDevice();
    const ang = this.projAngle;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const half = (prism ? 64 : 48) * area;
    return {
      ang,
      ca,
      sa,
      dx: dev.x,
      dy: dev.y,
      lx: dev.x + ca * 15,
      ly: dev.y + sa * 15,
      len: 330 * area,
      w0: 6 * area,
      w1: half,
      half,
      depth: 76 * area,
    };
  }

  private chainLightning(from: Enemy, dmg: number) {
    const done = new Set<number>([from.id]);
    let cur = { x: from.x, y: from.y };
    for (let hop = 0; hop < 3; hop++) {
      let best: Enemy | null = null;
      let bd = 210 * 210;
      this.query(cur.x, cur.y, 210, (o) => {
        if (done.has(o.id)) return;
        const d = (o.x - cur.x) ** 2 + (o.y - cur.y) ** 2;
        if (d < bd) {
          bd = d;
          best = o;
        }
      });
      const t = best as Enemy | null;
      if (!t) break;
      done.add(t.id);
      const ang = Math.atan2(t.y - cur.y, t.x - cur.x);
      this.fx.push({ kind: 'chain', x: cur.x, y: cur.y, life: 0.25, max: 0.25, dir: ang, len: Math.sqrt(bd), r: 0, color: NIGHT_BOLT, seed: Math.random() * 1000 });
      this.hitEnemy(t, dmg, cur.x, cur.y, 60, 'lightning');
      cur = { x: t.x, y: t.y };
    }
  }

  private chill(e: Enemy, slow: number, freeze: number) {
    e.slow = Math.max(e.slow, this.time + slow * this.durMult);
    if (freeze > 0 && e.kind !== 'reaper') e.frozen = Math.max(e.frozen, this.time + freeze * this.durMult);
  }

  private fireBeam(x: number, y: number, a: number, len: number, width: number, dmg: number, evo: boolean) {
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const hit = new Set<number>();
    const step = Math.max(12, width * 1.2);
    for (let d = step / 2; d < len; d += step) {
      this.query(x + ca * d, y + sa * d, width, (e) => {
        if (hit.has(e.id)) return;
        hit.add(e.id);
        this.hitEnemy(e, dmg, x, y, 90, 'beam');
      });
    }
    this.fx.push({ kind: 'beam', x, y, life: evo ? 0.3 : 0.25 * this.durMult, max: evo ? 0.3 : 0.25 * this.durMult, dir: a, len, r: width, color: evo ? BEAM_EVO : '#ff4050', seed: 0 });
  }

  private updateBombs(dt: number) {
    const fresh: Bomb[] = [];
    for (const b of this.bombs) {
      b.t += dt;
      if (b.t < b.dur) continue;
      const drill = !b.src && this.trophyCombos.has('drill');
      this.query(b.tx, b.ty, b.r, (e) => {
        this.hitEnemy(e, b.dmg, b.tx, b.ty, 300, b.src);
        if (drill) this.chill(e, 0, 1);
      });
      if (b.src === 'bomb') this.fx.push({ kind: 'puff', x: b.tx, y: b.ty, life: 0.7, max: 0.7, dir: 0, len: 0, r: b.r, color: '#ffffff', seed: Math.random() * 1000 });
      else this.fx.push({ kind: 'nova', x: b.tx, y: b.ty, life: 0.35, max: 0.35, dir: 0, len: 0, r: b.r, color: '#ffb060', seed: 0 });
      if (b.src === 'axe') {
        // 사전이 떨어진 자리: 종이가 흩날리고 땅이 울린다
        for (let k = 0; k < 14 && this.particles.length < 820; k++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 3;
          const sp = 80 + Math.random() * 200;
          this.particles.push({ x: b.tx, y: b.ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.9, max: 1, color: Math.random() < 0.7 ? '#f6f2e4' : '#ffd36b', size: 6, grav: 200, glow: false, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 16 });
        }
        this.decals.push({ x: b.tx, y: b.ty, r: b.r * 0.7, life: 4, seed: Math.random() * 1000 });
        this.shake = Math.max(this.shake, 8);
      }
      for (let k = 0; k < (b.mini ? 8 : b.src === 'axe' ? 0 : 18) && this.particles.length < 800; k++) {
        const a = Math.random() * Math.PI * 2;
        const chalk = !!b.src;
        const s = chalk ? 30 + Math.random() * 120 : 80 + Math.random() * 260;
        this.particles.push({
          x: b.tx,
          y: b.ty,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s * 0.7,
          life: chalk ? 0.8 : 0.5,
          max: chalk ? 0.8 : 0.5,
          color: chalk ? CHALK[Math.floor(Math.random() * CHALK.length)] : Math.random() < 0.5 ? '#ffd060' : '#ff6a30',
          size: 3 + Math.random() * 4,
          grav: chalk ? -30 : 0,
          glow: !chalk,
        });
      }
      if (this.synergies.has('napalm') && !b.mini && b.src === 'bomb') {
        const dur = 2 * this.durMult;
        this.zones.push({ x: b.tx, y: b.ty, r: b.r * 0.8, dps: 22, life: dur, maxLife: dur, tick: 0, evo: false });
      }
      if (b.evo && !b.mini && b.src === 'bomb') {
        const life = 2.6 * this.durMult;
        if (this.zones.length < 90) this.zones.push({ x: b.tx, y: b.ty, r: b.r * 0.9, dps: 16, life, maxLife: life, tick: 0, evo: false, kind: 'chalk' });
      }
      if (b.evo && !b.mini) {
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.random();
          const tx = b.tx + Math.cos(a) * b.r * 1.1;
          const ty = b.ty + Math.sin(a) * b.r * 1.1;
          fresh.push({ sx: b.tx, sy: b.ty, tx, ty, t: 0, dur: 0.2, r: b.r * 0.6, dmg: b.dmg * 0.5, evo: true, mini: true, src: b.src });
        }
      }
      this.shake = Math.max(this.shake, b.mini ? 2 : 5);
      sfx.boom();
    }
    this.bombs = this.bombs.filter((b) => b.t < b.dur).concat(fresh);
  }

  private strike(tx: number, ty: number, r: number, dmg: number, src: WeaponId, evo = false) {
    this.query(tx, ty, r, (e) => this.hitEnemy(e, dmg, tx, ty, 120, src));
    // 밤샘 벼락치기(각성): 한밤중의 푸른 번개가 두 갈래로 내리친다
    this.fx.push({ kind: 'bolt', x: tx, y: ty, life: 0.3, max: 0.3, dir: 0, len: 0, r, color: evo ? NIGHT_BOLT : '#ffe46a', seed: Math.random() * 1000 });
    this.fx.push({ kind: 'nova', x: tx, y: ty, life: 0.25, max: 0.25, dir: 0, len: 0, r: r * 1.3, color: '#ffffff', seed: 0 });
    if (this.fx.length < 400) this.fx.push({ kind: 'scorch', x: tx, y: ty, life: 1.6, max: 1.6, dir: 0, len: 0, r: r * 0.7, color: evo ? '60,70,140' : '60,40,20', seed: Math.random() * 1000 });
    for (let k = 0; k < 10 && this.particles.length < 800; k++) {
      const a = Math.random() * Math.PI * 2;
      const s = 80 + Math.random() * 200;
      this.particles.push({ x: tx, y: ty, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.3, max: 0.3, color: '#fff2a0', size: 2, grav: 0, glow: true });
    }
  }

  private mkProjectile(
    kind: Projectile['kind'],
    src: WeaponId | null,
    x: number,
    y: number,
    vx: number,
    vy: number,
    r: number,
    dmg: number,
    pierce: number,
    life: number,
    evo: boolean,
  ): Projectile {
    const sp = Math.hypot(vx, vy) || 1;
    return {
      kind,
      src,
      x,
      y,
      vx,
      vy,
      r,
      dmg,
      pierce,
      life,
      hit: new Set(),
      evo,
      age: 0,
      grav: 0,
      turn: 0,
      dirX: vx / sp,
      dirY: vy / sp,
      speed0: sp,
      span: life,
      turned: false,
      spin: Math.random() * 6,
      target: null,
      retarget: 0,
    };
  }

  private updateProjectiles(dt: number) {
    const storm = this.synergies.has('storm');
    for (const pr of this.projectiles) {
      pr.age += dt;
      pr.spin += dt * (pr.kind === 'orb' ? 0 : 14);
      if (pr.kind === 'axe') {
        pr.vy += pr.grav * dt;
        if (pr.turn) {
          const c = Math.cos(pr.turn * dt);
          const sn = Math.sin(pr.turn * dt);
          const vx = pr.vx * c - pr.vy * sn;
          pr.vy = pr.vx * sn + pr.vy * c;
          pr.vx = vx;
        }
      } else if (pr.kind === 'wisp') {
        pr.retarget -= dt;
        if (!pr.target || pr.target.dead || pr.retarget <= 0) {
          pr.retarget = 0.3;
          let best: Enemy | null = null;
          let bd = Infinity;
          this.query(pr.x, pr.y, 380, (e) => {
            if (pr.hit.has(e.id)) return;
            const d = (e.x - pr.x) ** 2 + (e.y - pr.y) ** 2;
            if (d < bd) {
              bd = d;
              best = e;
            }
          });
          pr.target = best;
        }
        if (pr.age > 0.15 && pr.target) {
          const dx = pr.target.x - pr.x;
          const dy = pr.target.y - pr.y;
          const d = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, dt * 7);
          pr.vx += ((dx / d) * pr.speed0 - pr.vx) * k;
          pr.vy += ((dy / d) * pr.speed0 - pr.vy) * k;
        }
        if (this.particles.length < 700 && Math.random() < 0.5) {
          this.particles.push({ x: pr.x, y: pr.y, vx: 0, vy: -20, life: 0.3, max: 0.3, color: this.synergies.has('ghostfire') ? '#d8ff4a' : pr.evo ? '#ffc0e0' : '#fff0a0', size: 3, grav: 0, glow: true });
        }
      } else if (pr.kind === 'cross') {
        if (this.particles.length < 700 && Math.random() < 0.5) {
          this.particles.push({ x: pr.x, y: pr.y, vx: 0, vy: 0, life: 0.22, max: 0.22, color: pr.evo ? '#fff3c0' : '#e8eeff', size: 2, grav: 0, glow: false });
        }
        const f = pr.speed0 * (1 - (2 * pr.age) / pr.span);
        pr.vx = pr.dirX * f;
        pr.vy = pr.dirY * f;
        if (!pr.turned && f < 0) {
          pr.turned = true;
          pr.hit.clear();
          // 종이비행기 편대(각성): 되돌아오는 순간 세 대로 갈라진다
          if (pr.evo && pr.span < 50) {
            for (const off of [-0.5, 0, 0.5]) {
              const a = Math.atan2(pr.dirY, pr.dirX) + off;
              const kid = this.mkProjectile('cross', 'cross', pr.x, pr.y, Math.cos(a) * 520, Math.sin(a) * 520, pr.r * 0.6, pr.dmg * 0.6, 999, 0.75, false);
              kid.span = 999;
              this.projectiles.push(kid);
            }
          }
        }
      }
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.kind === 'orb' && this.particles.length < 700 && Math.random() < 0.6) {
        this.particles.push({ x: pr.x, y: pr.y, vx: 0, vy: 0, life: 0.18, max: 0.18, color: pr.evo ? '#ffe9a0' : '#9ab8e8', size: 2, grav: 0, glow: true });
      }
      if (pr.pierce <= 0) continue;
      this.query(pr.x, pr.y, pr.r, (e) => {
        if (pr.pierce <= 0 || pr.hit.has(e.id)) return;
        pr.hit.add(e.id);
        pr.pierce--;
        this.hitEnemy(e, pr.dmg, pr.x - pr.vx * 0.05, pr.y - pr.vy * 0.05, 150, pr.src);
        if (pr.kind === 'ice') this.chill(e, this.weapons.get('frost')! >= 4 ? 2.5 : 1.5, pr.evo ? 1 : 0);
        if (pr.kind === 'wisp') {
          pr.target = null;
          // 포스트잇 폭풍(각성): 달라붙었다가 1초 뒤 펑!
          if (pr.evo && e.sticky <= this.time) {
            e.sticky = this.time + 1;
            e.stickyDmg = pr.dmg * 2.6;
          }
          if (this.synergies.has('ghostfire') && this.zones.length < 60) {
            const dur = 1.4 * this.durMult;
            this.zones.push({ x: e.x, y: e.y, r: 26 * this.areaMult, dps: 14, life: dur, maxLife: dur, tick: 0, evo: false });
          }
        }
        if (storm && pr.src === 'wand' && Math.random() < 0.2) this.strike(e.x, e.y, 40 * this.areaMult, 30, 'wand');
        if (pr.kind === 'orb' && pr.evo && pr.pierce > 0) this.ricochet(pr, e);
      });
    }
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0 && pr.pierce > 0);
  }

  // 황금 샤프: 가장 가까운, 아직 안 맞힌 적에게 방향을 꺾는다
  private ricochet(pr: Projectile, from: Enemy) {
    let best: Enemy | null = null;
    let bd = 300 * 300;
    this.query(from.x, from.y, 300, (o) => {
      if (o === from || pr.hit.has(o.id)) return;
      const d = (o.x - from.x) ** 2 + (o.y - from.y) ** 2;
      if (d < bd) {
        bd = d;
        best = o;
      }
    });
    const t = best as Enemy | null;
    if (!t) {
      pr.pierce = 0;
      return;
    }
    const dx = t.x - from.x;
    const dy = t.y - from.y;
    const d = Math.hypot(dx, dy) || 1;
    this.fx.push({ kind: 'streak', x: from.x, y: from.y, life: 0.22, max: 0.22, dir: Math.atan2(dy, dx), len: d, r: 2, color: '255,215,90', seed: 0 });
    pr.x = from.x;
    pr.y = from.y;
    pr.vx = (dx / d) * pr.speed0;
    pr.vy = (dy / d) * pr.speed0;
    pr.life = Math.max(pr.life, 0.7);
    for (let i = 0; i < 4 && this.particles.length < 760; i++) {
      this.particles.push({ x: from.x, y: from.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.2, max: 0.2, color: '#ffe9a0', size: 2, grav: 0, glow: true });
    }
  }

  private updateEnemyShots(dt: number) {
    const p = this.player;
    for (const s of this.enemyShots) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (Math.hypot(s.x - p.x, s.y - p.y) < s.r + p.r - 2) {
        s.life = 0;
        if (p.iframes <= 0) this.damagePlayer(s.dmg, s.x, s.y);
      }
    }
    this.enemyShots = this.enemyShots.filter((s) => s.life > 0);
  }

  private updateZones(dt: number) {
    for (const z of this.zones) {
      z.life -= dt;
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = 0.3;
        if (z.kind === 'chalk') {
          this.query(z.x, z.y, z.r, (e) => {
            this.hitEnemy(e, z.dps * 0.3, z.x, z.y, 0, 'bomb');
            this.chill(e, 0.5, 0);
          });
        } else this.query(z.x, z.y, z.r, (e) => this.hitEnemy(e, z.dps * 0.3, z.x, z.y, 10, 'fire'));
      }
      if (z.kind !== 'chalk' && this.particles.length < 750 && Math.random() < 0.35) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.sqrt(Math.random()) * z.r * 0.8;
        this.particles.push({
          x: z.x + Math.cos(a) * d,
          y: z.y + Math.sin(a) * d * 0.7,
          vx: 0,
          vy: -8,
          life: 0.4,
          max: 0.4,
          color: z.evo ? `hsl(${Math.floor(Math.random() * 360)},100%,75%)` : '#fffbb0',
          size: 2,
          grav: 0,
          glow: true,
        });
      }
    }
    this.zones = this.zones.filter((z) => z.life > 0);
  }

  private updatePickups(dt: number) {
    const p = this.player;
    const mag = this.magnet;
    for (const pk of this.pickups) {
      pk.bob += dt * 4;
      const dx = p.x - pk.x;
      const dy = p.y - pk.y;
      const d = Math.hypot(dx, dy) || 1;
      const range = pk.kind === 'gem' || pk.kind === 'coin' ? mag : 36;
      if (!pk.vacuum && d < range) pk.vacuum = true;
      if (pk.vacuum) {
        pk.speed = Math.min(950, pk.speed + 1500 * dt);
        const step = Math.min(d, pk.speed * dt);
        pk.x += (dx / d) * step;
        pk.y += (dy / d) * step;
      }
      if (d < p.r + 10) {
        // 족보 · 전리품 창은 한 번에 하나씩: 이번 프레임에 이미 창이 떴으면(겹쳐 떨어진 족보 등)
        // 바닥에 그대로 두고, 창을 닫은 뒤 다음 프레임에 줍는다. 같이 주우면 앞 창이 뒤 창에 덮여 사라진다
        // 피날레 연출 중에도 창이 끼어들지 않게 줍기를 미룬다
        if ((this.paused || this.finale) && (pk.kind === 'chest' || pk.kind === 'trophy')) continue;
        pk.taken = true;
        this.collect(pk);
      }
    }
    this.pickups = this.pickups.filter((pk) => !pk.taken);
  }

  private collect(pk: Pickup) {
    const p = this.player;
    if (pk.kind === 'gem') {
      this.pickChain = this.pickChainT < 0.35 ? this.pickChain + 1 : 0;
      this.pickChainT = 0;
      sfx.pickup(this.pickChain);
      this.xp += pk.value * this.xpMult;
      while (this.xp >= xpForLevel(this.level)) {
        this.xp -= xpForLevel(this.level);
        this.level++;
        this.pendingLevelUps++;
        this.texts.push({ x: p.x, y: p.y - 46, vy: -40, text: 'LEVEL UP!', life: 1.1, max: 1.1, color: '#d8f04a', size: 18 });
        this.fx.push({ kind: 'ring', x: p.x, y: p.y, life: 0.6, max: 0.6, dir: 0, len: 0, r: 140, color: '#7cc8ff', seed: 0 });
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          this.particles.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, life: 0.5, max: 0.5, color: '#9fd8ff', size: 3, grav: 0, glow: true });
        }
      }
    } else if (pk.kind === 'coin') {
      sfx.coin();
      this.gold += pk.value;
    } else if (pk.kind === 'heal') {
      sfx.heal();
      const heal = pk.value * (this.trait('bomber') ? 2 : 1);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      this.texts.push({ x: p.x, y: p.y - 30, vy: -50, text: `+${heal}`, life: 0.9, max: 0.9, color: '#7dff9a', size: 16 });
    } else if (pk.kind === 'magnet') {
      sfx.heal();
      for (const g of this.pickups) if (g.kind === 'gem' || g.kind === 'coin') g.vacuum = true;
    } else if (pk.kind === 'chest') {
      this.openChest(pk.value);
    } else if (pk.kind === 'trophy') {
      const id = trophyForBoss(pk.value);
      if (id) this.gainTrophy(id);
    }
  }

  private openChest(tier: number) {
    this.paused = true;
    const rewards: ChestReward[] = [];
    let anyEvo = false;
    for (let i = 0; i < tier; i++) {
      const evoReady = [...this.weapons.entries()].find(
        ([id, lv]) => lv >= WEAPONS[id].maxLevel && !this.evolved.has(id) && this.passives.has(WEAPONS[id].evo.passive),
      );
      if (evoReady) {
        const id = evoReady[0];
        this.evolved.add(id);
        anyEvo = true;
        rewards.push({ icon: `${id}-evo`, name: WEAPONS[id].evo.name, desc: WEAPONS[id].evo.desc, color: '#ffd36b', evo: true });
        continue;
      }
      const fusable = fusableRelics(this.passives, this.relics);
      if (fusable.length) {
        const id = fusable[0];
        this.relics.add(id);
        if (id === 'phoenix') this.revives++;
        anyEvo = true;
        rewards.push({ icon: `relic-${id}`, name: `꿀템 합성 · ${RELICS[id].name}`, desc: RELICS[id].desc, color: RELICS[id].color, evo: true });
        continue;
      }
      const ups: (['w', WeaponId] | ['p', PassiveId])[] = [];
      for (const [id, lv] of this.weapons) if (lv < WEAPONS[id].maxLevel) ups.push(['w', id]);
      for (const [id, lv] of this.passives) if (lv < PASSIVES[id].maxLevel) ups.push(['p', id]);
      if (ups.length) {
        const [k, id] = ups[Math.floor(Math.random() * ups.length)];
        if (k === 'w') {
          const lv = this.weapons.get(id)! + 1;
          this.weapons.set(id, lv);
          this.checkSynergies();
          rewards.push({ icon: id, name: WEAPONS[id].name, desc: `LV ${lv} · ${WEAPONS[id].levels[lv - 1]}`, color: WEAPONS[id].color, evo: false });
        } else {
          const lv = this.passives.get(id)! + 1;
          this.passives.set(id, lv);
          if (id === 'vitality') this.refreshMaxHp(20);
          rewards.push({ icon: id, name: PASSIVES[id].name, desc: `LV ${lv} · ${PASSIVES[id].desc}`, color: PASSIVES[id].color, evo: false });
        }
      } else {
        this.gold += 60;
        rewards.push({ icon: 'gold', name: '두둑한 용돈', desc: '용돈 +60원', color: '#ffd04a', evo: false });
      }
    }
    if (anyEvo) sfx.evolve();
    else sfx.chest();
    this.emitHud();
    this.onChest(rewards);
  }

  private dust(x: number, y: number) {
    if (this.particles.length > 700) return;
    this.particles.push({ x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * 20, vy: -10, life: 0.4, max: 0.4, color: '#a07a56', size: 3, grav: 0, glow: false });
  }

  private updateParticles(dt: number) {
    for (const pt of this.particles) {
      pt.life -= dt;
      if (pt.spin) {
        pt.rot = (pt.rot ?? 0) + pt.spin * dt;
        pt.x += Math.sin(pt.rot * 0.7) * 30 * dt;
      }
      pt.vy += pt.grav * dt;
      pt.vx *= 0.94;
      pt.vy *= pt.grav ? 0.98 : 0.94;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }

  // ---------- render ----------
  private resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.light.width = Math.ceil(this.w / 3);
    this.light.height = Math.ceil(this.h / 3);
    this.scale = Math.min(1.25, Math.max(0.62, Math.min(this.w, this.h) / 620));
  }

  // 화면 밖(여유 m 포함)에 있는 것은 그리지 않는다
  private onScreen(x: number, y: number, m: number) {
    return Math.abs(x - this.cam.x) < this.viewW / 2 + m && Math.abs(y - this.cam.y) < this.viewH / 2 + m;
  }

  private toScreen(x: number, y: number): [number, number] {
    return [(x - this.cam.x) * this.scale + this.w / 2, (y - this.cam.y) * this.scale + this.h / 2];
  }

  private render() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#2a1c12';
    ctx.fillRect(0, 0, this.w, this.h);

    const shake = this.shakeOn ? this.shake : 0;
    const sx = (Math.random() - 0.5) * shake;
    const sy = (Math.random() - 0.5) * shake;

    ctx.save();
    ctx.translate(this.w / 2 + sx, this.h / 2 + sy);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-this.cam.x, -this.cam.y);

    this.drawGround();
    this.drawDecals();
    this.drawDecor();
    this.drawZones();
    this.drawAura();
    this.drawPickups();
    this.drawEnemies();
    if (this.running || this.ended) this.drawPlayer();
    this.drawOrbit();
    this.drawSlashes();
    this.drawProjectiles();
    this.drawBombs();
    this.drawParticles(false);
    ctx.restore();

    this.drawLighting();
    if (this.nightFlash > 0) {
      // 밤샘 폭풍: 잠깐 깊은 밤처럼 어두워진다
      const k = Math.min(1, this.nightFlash / 0.4, (1.5 - this.nightFlash) / 0.2);
      ctx.fillStyle = `rgba(10,12,48,${0.45 * k})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    const gd = this.gradDark();
    if (gd > 0) {
      // 졸업 선언: 마법진이 빛나도록 세상이 어두워진다
      ctx.fillStyle = `rgba(8,5,22,${gd})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    const fd = this.fuseDark();
    if (fd > 0) {
      // 전리품 합체: 다섯 전리품과 학생만 빛나도록 어두워진다
      ctx.fillStyle = `rgba(6,10,24,${fd})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }

    ctx.save();
    ctx.translate(this.w / 2 + sx, this.h / 2 + sy);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-this.cam.x, -this.cam.y);
    ctx.globalCompositeOperation = 'lighter';
    this.drawGlows();
    this.drawGradGlow();
    this.drawParticles(true);
    this.drawBolts();
    this.drawFireflies();
    ctx.globalCompositeOperation = 'source-over';
    this.drawProjectorDevice();
    this.drawHighlighterPens();
    this.drawHeldTools();
    this.drawTeaSip();
    this.drawComboIcons();
    this.drawGradTop();
    this.drawClouds();
    this.drawWatchSweep();
    this.drawPaperRing();
    this.drawFinaleFuse();
    this.drawHazards();
    this.drawEnemyShots();
    this.drawDeathStamps();
    this.drawEjects();
    this.drawTexts();
    // 종은 숫자에 묻히지 않게 맨 위에
    this.drawLibBell();
    ctx.restore();
    this.drawGradFreeze(sx, sy);
    this.drawFinaleFreeze(sx, sy);

    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,250,235,${this.flash * 0.35})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    if (!this.running) this.drawParade();
    if (this.running) {
      const p = this.player;
      const low = p.hp / p.maxHp;
      if (p.hurt > 0 || low < 0.3) {
        const a = p.hurt > 0 ? p.hurt * 1.6 : (0.3 - low) * (0.8 + Math.sin(this.clock * 6) * 0.4);
        const g = ctx.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.3, this.w / 2, this.h / 2, Math.hypot(this.w, this.h) / 1.7);
        g.addColorStop(0, 'rgba(160,0,20,0)');
        g.addColorStop(1, `rgba(160,0,20,${Math.min(0.6, a)})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, this.w, this.h);
      }
      if (this.warnPulse > 0) {
        const a = (Math.sin(this.clock * 12) * 0.5 + 0.5) * Math.min(1, this.warnPulse) * 0.45;
        const g = ctx.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.35, this.w / 2, this.h / 2, Math.hypot(this.w, this.h) / 1.7);
        g.addColorStop(0, 'rgba(255,60,40,0)');
        g.addColorStop(1, `rgba(255,60,40,${a})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, this.w, this.h);
      }
      this.drawPointers();
      // 시간이 멈춘 컷인 동안에는 알림판을 숨겨 연출을 가리지 않는다 (멈춘 동안 알림 시간도 흐르지 않는다)
      if (!this.gradFrozen && !this.finaleFrozen) this.drawBanner();
      this.drawGradScreen();
      this.drawFinaleScreen();
      this.drawBossIntro();
      this.drawJoystick();
    }
  }

  private drawGround() {
    const ctx = this.ctx;
    if (!this.groundPattern) return;
    ctx.fillStyle = this.groundPattern;
    const pad = 80;
    ctx.fillRect(this.cam.x - this.viewW / 2 - pad, this.cam.y - this.viewH / 2 - pad, this.viewW + pad * 2, this.viewH + pad * 2);
  }

  private drawDecals() {
    // 지우개 가루와 찢어진 종이 조각
    const ctx = this.ctx;
    for (const d of this.decals) {
      ctx.globalAlpha = Math.min(1, d.life / 2) * 0.6;
      const px = 3;
      for (let i = 0; i < 6; i++) {
        const a = hash2(Math.floor(d.seed), i) * Math.PI * 2;
        const rr = hash2(i, Math.floor(d.seed)) * d.r;
        const s = (1 + Math.floor(hash2(i + 9, Math.floor(d.seed)) * 2)) * px;
        ctx.fillStyle = i % 3 === 0 ? '#f0a8b0' : '#e8e2d2';
        ctx.fillRect(Math.round((d.x + Math.cos(a) * rr) / px) * px, Math.round((d.y + Math.sin(a) * rr * 0.6) / px) * px, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  private decorItems(): { x: number; y: number; kind: DecorKind }[] {
    const items: { x: number; y: number; kind: DecorKind }[] = [];
    const x0 = Math.floor((this.cam.x - this.viewW / 2 - 120) / DECOR_CHUNK);
    const x1 = Math.floor((this.cam.x + this.viewW / 2 + 120) / DECOR_CHUNK);
    const y0 = Math.floor((this.cam.y - this.viewH / 2 - 120) / DECOR_CHUNK);
    const y1 = Math.floor((this.cam.y + this.viewH / 2 + 120) / DECOR_CHUNK);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cy = y0; cy <= y1; cy++) {
        const exam = !!this.story;
        const n = exam ? 1 + Math.floor(hash2(cx, cy) * 2) : Math.floor(hash2(cx, cy) * 4);
        for (let i = 0; i < n; i++) {
          const h = hash2(cx * 31 + i, cy * 17 - i);
          const kind: DecorKind = exam
            ? h < 0.64
              ? 'deskrow'
              : h < 0.8
                ? 'bags'
                : h < 0.9
                  ? 'podium'
                  : 'phonebox'
            : h < 0.38
              ? 'desk'
              : h < 0.6
                ? 'books'
                : h < 0.82
                  ? 'plant'
                  : 'lamp';
          items.push({
            x: cx * DECOR_CHUNK + hash2(cx + i * 7, cy - 3) * DECOR_CHUNK,
            y: cy * DECOR_CHUNK + hash2(cx - 5, cy + i * 11) * DECOR_CHUNK,
            kind,
          });
        }
      }
    }
    return items;
  }

  private drawDecor() {
    const ctx = this.ctx;
    const s = sprites();
    for (const d of this.decorItems()) {
      if (d.kind === 'deskrow' || d.kind === 'bags' || d.kind === 'podium' || d.kind === 'phonebox') {
        this.drawExamDecor(d.x, d.y, d.kind);
        continue;
      }
      const spr = d.kind === 'lamp' ? s.desk : s[d.kind];
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y + spr.h / 2 - 4, spr.w * 0.45, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(spr.frames[0], Math.round(d.x - spr.w / 2), Math.round(d.y - spr.h / 2));
      if (d.kind === 'desk' || d.kind === 'lamp') {
        const c = s.chair;
        ctx.drawImage(c.frames[0], Math.round(d.x - c.w / 2 + (hash2(Math.round(d.x), 3) - 0.5) * 16), Math.round(d.y + spr.h / 2 - c.h + 14));
      }
      if (d.kind === 'lamp') {
        const l = s.lamp;
        ctx.drawImage(l.frames[0], Math.round(d.x + 6), Math.round(d.y - spr.h / 2 - l.h + 6));
      }
    }
  }

  // 수능 시험장: 수험번호 스티커가 붙은 책상 줄과 시험실 소품
  private drawExamDecor(x: number, y: number, kind: 'deskrow' | 'bags' | 'podium' | 'phonebox') {
    const ctx = this.ctx;
    const shadow = (sx: number, sy: number, w: number) => {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(sx, sy, w, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    if (kind === 'deskrow') {
      const s = sprites();
      const spr = s.desk;
      const c = s.chair;
      for (let i = -1; i <= 1; i++) {
        const dx = Math.round(x + i * 84);
        const top = Math.round(y - spr.h / 2);
        shadow(dx, y + spr.h / 2 - 4, spr.w * 0.45);
        ctx.drawImage(spr.frames[0], Math.round(dx - spr.w / 2), top);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(dx - 22, top + 6, 14, 7);
        ctx.fillStyle = '#7a7a90';
        ctx.fillRect(dx - 20, top + 9, 9, 2);
        ctx.drawImage(c.frames[0], Math.round(dx - c.w / 2), Math.round(y + spr.h / 2 - c.h + 14));
      }
      return;
    }
    const art = examDecor();
    if (kind === 'bags') {
      const offs = [
        [-24, 2],
        [0, -4],
        [24, 3],
      ];
      offs.forEach(([ox, oy], i) => {
        const b = art.bags[Math.floor(hash2(Math.round(x) + i, Math.round(y)) * art.bags.length)];
        shadow(x + ox, y + oy + b.height / 2 - 3, b.width * 0.45);
        ctx.drawImage(b, Math.round(x + ox - b.width / 2), Math.round(y + oy - b.height / 2));
      });
      return;
    }
    const a = kind === 'podium' ? art.podium : art.phonebox;
    shadow(x, y + a.height / 2 - 4, a.width * 0.45);
    ctx.drawImage(a, Math.round(x - a.width / 2), Math.round(y - a.height / 2));
  }

  private drawZones() {
    // 형광펜: 납작한 펜촉으로 쓱쓱 그은 자국이 그려지듯 나타난다
    const ctx = this.ctx;
    for (const z of this.zones) {
      if (z.kind === 'chalk') {
        // 분필 가루 구름: 천천히 일렁이는 흰 구름
        const fade = Math.min(1, z.life / 0.6, (z.maxLife - z.life) / 0.2);
        const seed = Math.abs(Math.floor(z.x * 3 + z.y * 5));
        for (let i = 0; i < 6; i++) {
          const a = hash2(seed, i) * Math.PI * 2 + this.clock * 0.3;
          const d = z.r * 0.45 * hash2(i, seed);
          ctx.globalAlpha = 0.28 * fade;
          ctx.fillStyle = CHALK[i % CHALK.length];
          ctx.beginPath();
          ctx.arc(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * 0.6, z.r * (0.45 + hash2(i + 3, seed) * 0.2), 0, Math.PI * 2);
          ctx.fill();
        }
        continue;
      }
      const age = z.maxLife - z.life;
      const fade = Math.min(1, z.life / 0.5);
      const seed = Math.abs(Math.floor(z.x * 7 + z.y * 13));
      const tilt = -0.35 + (seed % 7) * 0.05;
      const strokeW = Math.max(10, z.r * 0.34);
      ctx.save();
      ctx.translate(z.x, z.y);
      ctx.rotate(tilt);
      for (let i = -1; i <= 1; i++) {
        const prog = Math.min(1, Math.max(0, (age - (i + 1) * 0.07) / 0.18));
        if (prog <= 0) continue;
        const half = z.r * (i === 0 ? 0.95 : 0.72);
        const y = i * strokeW * 0.95;
        const x0 = -half + (i === 1 ? strokeW * 0.4 : 0);
        const w = half * 2 * prog;
        const col = z.evo ? `hsl(${(seed * 37 + (i + 1) * 70) % 360},100%,62%)` : '#f2ff2a';
        ctx.globalAlpha = 0.42 * fade;
        ctx.fillStyle = col;
        ctx.beginPath();
        // 펜촉 모양: 양 끝이 비스듬히 잘린 띠
        ctx.moveTo(x0 + strokeW * 0.3, y - strokeW / 2);
        ctx.lineTo(x0 + w, y - strokeW / 2);
        ctx.lineTo(x0 + w - strokeW * 0.3, y + strokeW / 2);
        ctx.lineTo(x0, y + strokeW / 2);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.25 * fade;
        ctx.fillRect(x0 + strokeW * 0.3, y - strokeW / 2, Math.max(0, w - strokeW * 0.3), strokeW * 0.22);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  private drawAura() {
    // 헤드폰: 음표가 도는 소리의 결계
    const lv = this.weapons.get('aura');
    if (!lv || !this.running) return;
    const evo = this.evolved.has('aura');
    const ctx = this.ctx;
    const p = this.player;
    const r = this.auraRadius(lv, evo);
    const pulse = 1 + Math.sin(this.clock * 4) * 0.03;
    ctx.fillStyle = evo ? 'rgba(255,120,200,0.08)' : 'rgba(110,232,192,0.07)';
    ctx.strokeStyle = evo ? 'rgba(255,150,210,0.45)' : 'rgba(130,240,200,0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    const col = evo ? '#ffb0e0' : '#b8ffe4';
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = this.clock * 0.8 + (i / n) * Math.PI * 2;
      const x = Math.round(p.x + Math.cos(a) * r * pulse);
      const y = Math.round(p.y + Math.sin(a) * r * pulse + Math.sin(this.clock * 6 + i) * 3);
      this.drawNote(x, y, col, i % 2 === 0);
    }
  }

  private drawNote(x: number, y: number, col: string, double: boolean) {
    const ctx = this.ctx;
    ctx.fillStyle = '#1a1424';
    ctx.fillRect(x - 5, y - 1, 7, 6);
    ctx.fillRect(x, y - 11, 4, 12);
    ctx.fillStyle = col;
    ctx.fillRect(x - 4, y, 5, 4);
    ctx.fillRect(x + 1, y - 10, 2, 11);
    ctx.fillRect(x + 1, y - 10, 5, 2);
    if (double) {
      ctx.fillRect(x + 6, y - 10, 2, 9);
      ctx.fillRect(x + 3, y - 2, 5, 3);
    }
  }

  private drawPickups() {
    const ctx = this.ctx;
    const s = sprites();
    for (const pk of this.pickups) {
      if (!this.onScreen(pk.x, pk.y, 40)) continue;
      let spr: Sprite;
      if (pk.kind === 'gem') spr = pk.value >= 20 ? s.gemRed : pk.value >= 3 ? s.gemGreen : s.gemBlue;
      else if (pk.kind === 'coin') spr = s.coin;
      else if (pk.kind === 'heal') spr = s.milk;
      else if (pk.kind === 'magnet') spr = s.magnet;
      else if (pk.kind === 'trophy') spr = s.trophy;
      else spr = s.chest;
      const bob = pk.vacuum ? 0 : Math.sin(pk.bob) * 2;
      ctx.drawImage(spr.frames[0], Math.round(pk.x - spr.w / 2), Math.round(pk.y - spr.h / 2 + bob));
    }
  }

  private drawEnemies() {
    const ctx = this.ctx;
    this.enemies.sort((a, b) => a.y - b.y);
    const shadow = shadowDisc();
    for (const e of this.enemies) {
      const spr = this.spriteFor(e);
      if (!this.onScreen(e.x, e.y, spr.w)) continue;
      const frame = Math.floor(e.anim) % spr.frames.length;
      // 보스는 쉴 새 없이 맞아도 얼굴이 보이게 하얗게 덮지 않고 살짝만 비춘다
      const img = e.flash > 0 && e.kind !== 'reaper' ? spr.white[frame] : spr.frames[frame];
      const bob = spr.frames.length === 1 ? Math.abs(Math.sin(e.anim)) * 2 : 0;
      const sw = spr.w * 0.64;
      const sh = 8 + spr.w * 0.08;
      ctx.drawImage(shadow, e.x - sw / 2, e.y + spr.h / 2 - 3 - sh / 2, sw, sh);
      // 보스: 적 무리 속에서도 보이게 발밑 고리와 색 테두리 (N수생의 망령은 사라질 때 같이 흐려진다)
      const boss = e.kind === 'reaper' && !e.phantom;
      const fade = e.kind === 'reaper' && e.tier === 7 ? 0.8 * (e.windup > 0 ? Math.max(0.1, e.windup / 0.45) : 1) : 1;
      const bcol = boss ? bossColor(e) : '';
      if (boss) this.drawBossRing(e, spr, bcol, fade);
      if (e.kind === 'ghost') ctx.globalAlpha = 0.78;
      let jx = 0;
      if (e.kind === 'reaper' && e.tier === 7) ctx.globalAlpha = 0.8 * (e.windup > 0 ? Math.max(0.1, e.windup / 0.45) : 1);
      else if (((e.kind === 'reaper' || e.kind === 'knight') && e.windup > 0) || (e.revT ?? 0) > 0) jx = (Math.random() - 0.5) * 6;
      ctx.save();
      ctx.translate(Math.round(e.x + jx), Math.round(e.y - bob + (e.kind === 'bat' ? Math.sin(e.anim * 0.5) * 3 - 6 : 0)));
      if (e.face < 0) ctx.scale(-1, 1);
      if (e.elite) ctx.scale(1.3, 1.3);
      if (e.rage) ctx.scale(1.12, 1.12);
      if (boss) {
        const rim = tinted(spr.white[frame], bcol);
        const ga = ctx.globalAlpha;
        ctx.globalAlpha = ga * (0.6 + Math.sin(this.clock * 5 + e.id) * 0.25);
        for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.drawImage(rim, -spr.w / 2 + ox, -spr.h / 2 + oy);
        ctx.globalAlpha = ga;
      }
      ctx.drawImage(img, -spr.w / 2, -spr.h / 2);
      if (e.flash > 0 && e.kind === 'reaper') {
        const ga = ctx.globalAlpha;
        ctx.globalAlpha = ga * 0.45;
        ctx.drawImage(spr.white[frame], -spr.w / 2, -spr.h / 2);
        ctx.globalAlpha = ga;
      }
      const frozen = e.frozen > this.time;
      const stopped = (e.stopT ?? 0) > this.time;
      if (stopped) {
        // 해방 선언에 멈춘 적: 시간이 멈춘 듯 빛바랜 색
        const ga = ctx.globalAlpha;
        ctx.globalAlpha = ga * 0.55;
        ctx.drawImage(tinted(spr.white[frame], '#d8c49a'), -spr.w / 2, -spr.h / 2);
        ctx.globalAlpha = ga;
      } else if (frozen || e.slow > this.time) {
        // 수정테이프가 붙은 적 / 화이트로 덮여 굳은 적
        if (frozen) {
          ctx.globalAlpha = 0.65;
          ctx.drawImage(spr.white[frame], -spr.w / 2, -spr.h / 2);
          ctx.globalAlpha = 1;
        }
        const tw = spr.w * 0.9;
        const th = Math.max(4, spr.h * 0.16);
        for (const [ty, rot] of frozen ? ([[-0.12, 0.5], [0.12, -0.5]] as const) : ([[0.05, -0.18]] as const)) {
          ctx.save();
          ctx.translate(0, spr.h * ty);
          ctx.rotate(rot);
          ctx.fillStyle = '#1a1424';
          ctx.fillRect(-tw / 2 - 1, -th / 2 - 1, tw + 2, th + 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-tw / 2, -th / 2, tw, th);
          ctx.fillStyle = '#8ac0f0';
          ctx.fillRect(-tw / 2, th / 2 - 1, tw, 1);
          ctx.restore();
        }
      }
      if (e.kind === 'knight' && e.dash > 0) {
        ctx.globalAlpha = 0.5;
        ctx.drawImage(spr.white[frame], -spr.w / 2 - e.dx * 8 * e.face, -spr.h / 2 - e.dy * 8);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      if (e.kind === 'knight' && e.windup > 0) {
        // 돌진 예고 느낌표
        const ex = Math.round(e.x);
        const ey = Math.round(e.y - spr.h / 2 - 20);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(ex - 4, ey - 1, 8, 14);
        ctx.fillRect(ex - 4, ey + 14, 8, 7);
        ctx.fillStyle = '#ff3a3a';
        ctx.fillRect(ex - 2, ey, 4, 11);
        ctx.fillRect(ex - 2, ey + 15, 4, 4);
      }
      if (e.sticky > this.time) {
        // 붙어 있는 포스트잇 (터지기 직전 깜빡임)
        const left = e.sticky - this.time;
        if (left > 0.3 || Math.floor(this.clock * 20) % 2) {
          const nx = Math.round(e.x + 4);
          const ny = Math.round(e.y - 6);
          ctx.fillStyle = '#1a1424';
          ctx.fillRect(nx - 7, ny - 7, 14, 14);
          ctx.fillStyle = '#ff8ac0';
          ctx.fillRect(nx - 6, ny - 6, 12, 12);
          ctx.fillStyle = '#d85a98';
          ctx.fillRect(nx - 6, ny - 6, 12, 3);
        }
      }
      if (stopped) {
        const ck = stopClock();
        ctx.drawImage(ck, Math.round(e.x - ck.width / 2), Math.round(e.y - spr.h * (e.elite ? 0.65 : 0.5) - ck.height - 2));
      }
      if (boss && (e.rage || e.enraged) && fade > 0.5) {
        // 화가 난 보스: 머리 위에 💢 두 개가 번갈아 부푼다
        const am = angerMark();
        const vs = (e.elite ? 1.3 : 1) * (e.rage ? 1.12 : 1);
        for (let i = 0; i < 2; i++) {
          const ph = Math.sin(this.clock * 8 + i * Math.PI + e.id);
          const pk = (i ? 0.7 : 0.9) * (1 + Math.max(0, ph) * 0.35);
          const ax = e.x + (i ? -0.36 : 0.4) * spr.w * vs;
          const ay = e.y - (i ? 0.26 : 0.38) * spr.h * vs;
          ctx.drawImage(am, Math.round(ax - (am.width * pk) / 2), Math.round(ay - (am.height * pk) / 2), am.width * pk, am.height * pk);
        }
      }
      if (e.kind === 'golem') this.hpBar(e, spr.h / 2 + 6, '#ffb347');
      if (e.elite) {
        // 우등생 왕관
        const cx = Math.round(e.x);
        const cy = Math.round(e.y - spr.h * 0.65 - 10);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(cx - 9, cy - 1, 18, 9);
        ctx.fillStyle = '#ffcf4a';
        ctx.fillRect(cx - 8, cy + 3, 16, 4);
        ctx.fillRect(cx - 8, cy, 3, 4);
        ctx.fillRect(cx - 1, cy - 1, 3, 5);
        ctx.fillRect(cx + 5, cy, 3, 4);
        this.hpBar(e, spr.h * 0.65 + 2, '#ffcf4a');
      }
    }
  }

  // 보스 발밑: 천천히 도는 점선 고리 + 퍼져 나가는 고리
  private drawBossRing(e: Enemy, spr: Sprite, col: string, a: number) {
    const ctx = this.ctx;
    const fx = e.x;
    const fy = e.y + spr.h / 2 - 3;
    const rx = spr.w * 0.6 * (e.rage ? 1.12 : 1);
    const ry = rx * 0.34;
    ctx.save();
    ctx.globalAlpha = 0.18 * a;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.9 * a;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 5]);
    ctx.lineDashOffset = -this.clock * 26;
    ctx.beginPath();
    ctx.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const k = (this.clock * (e.rage || e.enraged ? 1.5 : 0.9) + e.id * 0.37) % 1;
    ctx.globalAlpha = (1 - k) * 0.7 * a;
    ctx.beginPath();
    ctx.ellipse(fx, fy, rx * (1 + k * 0.6), ry * (1 + k * 0.6), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 레드카드 퇴장: 빙글빙글 날아가는 빌런과 번쩍 들린 레드카드
  private drawEjects() {
    const ctx = this.ctx;
    const zs = Math.min(1.5, Math.max(1, 0.9 / this.scale));
    for (const ej of this.ejects) {
      const a = Math.max(0, Math.min(1, (EJECT_LIFE - ej.t) / 0.3));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(Math.round(ej.x), Math.round(ej.y));
      ctx.rotate(ej.rot);
      const sc = 1 + Math.min(0.35, ej.t * 0.45);
      ctx.scale(sc, sc);
      ctx.drawImage(ej.img, -ej.img.width / 2, -ej.img.height / 2);
      ctx.restore();
      const ct = ej.t;
      if (ct >= 1.1) continue;
      const pop = (ct < 0.1 ? (ct / 0.1) * 1.3 : ct < 0.18 ? 1.3 - ((ct - 0.1) / 0.08) * 0.3 : 1) * zs;
      const ca = Math.max(0, Math.min(1, (1.1 - ct) / 0.25));
      const cy = ej.cy - 22 - Math.min(ct, 0.18) * 80;
      ctx.save();
      ctx.globalAlpha = ca;
      ctx.globalCompositeOperation = 'lighter';
      const gs = 90 * pop;
      ctx.drawImage(glow('rgba(255,60,70,0.7)'), ej.cx - gs / 2, cy - gs / 2, gs, gs);
      ctx.globalCompositeOperation = 'source-over';
      ctx.translate(Math.round(ej.cx), Math.round(cy));
      ctx.rotate(-0.12 + Math.sin(ct * 20) * 0.08 * Math.max(0, 1 - ct * 2));
      ctx.scale(pop, pop);
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-14, -18, 28, 36);
      ctx.fillStyle = '#e8283a';
      ctx.fillRect(-12, -16, 24, 32);
      ctx.fillStyle = '#ff7a86';
      ctx.fillRect(-12, -16, 24, 3);
      ctx.fillRect(-12, -16, 3, 32);
      ctx.fillStyle = '#a8101e';
      ctx.fillRect(-12, 13, 24, 3);
      ctx.fillRect(9, -13, 3, 29);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = ca;
      ctx.font = `${Math.round(18 * zs)}px Galmuri, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0c0910';
      ctx.strokeText('퇴장!', ej.cx, cy + 30 * zs);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('퇴장!', ej.cx, cy + 30 * zs);
      ctx.restore();
    }
  }

  // 보스를 쓰러뜨린 자리의 도장: 크게 → 쾅 (종이 바탕에 붉은 인주)
  private drawDeathStamps() {
    const ctx = this.ctx;
    // 화면을 멀리 볼 때(작은 폰)도 읽히게 줌만큼 키운다
    const zs = Math.min(1.6, Math.max(1, 0.9 / this.scale));
    for (const st of this.deathStamps) {
      const k = Math.min(1, st.t / DEATH_STAMP_LAND);
      const sk = (1 + (1 - k) * (1 - k) * 2.4) * zs;
      const fade = Math.max(0, Math.min(1, (DEATH_STAMP_LIFE - st.t) / 0.45));
      const lines = st.text.split('\n');
      ctx.save();
      ctx.translate(Math.round(st.x), Math.round(st.y));
      ctx.rotate(st.rot);
      ctx.scale(sk, sk);
      ctx.globalAlpha = fade * (0.3 + 0.65 * k);
      ctx.font = `${st.round ? 20 : 22}px Galmuri, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const lh = 22;
      ctx.fillStyle = 'rgba(255,246,228,0.92)';
      ctx.strokeStyle = st.color;
      if (st.round) {
        const r = Math.max(36, tw / 2 + 16, (lines.length * lh) / 2 + 14);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, r - 10, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const w = tw + 34;
        const h = lines.length * lh + 22;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.lineWidth = 4;
        ctx.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
      }
      ctx.fillStyle = st.color;
      lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 1));
      ctx.restore();
    }
  }

  private hpBar(e: Enemy, off: number, color: string) {
    const ctx = this.ctx;
    const w = e.r * 2;
    const y = e.y - off;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 6);
    ctx.fillStyle = color;
    ctx.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp / e.maxHp), 4);
  }

  private drawPlayer() {
    const ctx = this.ctx;
    const p = this.player;
    const spr = this.heroSprite;
    if (!spr) return;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + spr.h / 2 - 3, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (p.iframes > 0 && Math.floor(this.clock * 20) % 2 === 0) ctx.globalAlpha = 0.45;
    // 걷기 4프레임: 발을 든 프레임(1, 3)에서 몸이 한 칸 올라간다. 기울이거나 찌그러뜨리지 않는다
    const frame = p.moving ? Math.floor(p.step) % spr.frames.length : 0;
    const bob = this.playerBob();
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y - bob + spr.h / 2));
    ctx.scale(p.facing, 1);
    ctx.drawImage(p.hurt > 0.15 ? spr.white[frame] : spr.frames[frame], -spr.w / 2, -spr.h);
    if (this.weapons.has('aura')) this.drawHeadphones(spr);
    if (this.grad.capOn) {
      // 5콤보: 금테 두른 학사모 (꾸미기 모자 대신 쓴다)
      const cap = gradCap();
      ctx.drawImage(cap, -cap.width / 2, -spr.h + 3 + CAP_OY);
    } else if (this.cfg?.hat) {
      const hat = hatCanvas(this.cfg.hat);
      if (hat) ctx.drawImage(hat, -hat.width / 2, -spr.h + 3 + hatOffset(this.cfg.hat));
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    const w = 36;
    const y = p.y + spr.h / 2 + 2;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(p.x - w / 2 - 1, y - 1, w + 2, 6);
    ctx.fillStyle = p.hp / p.maxHp < 0.3 ? '#ff2a3d' : '#e8384f';
    ctx.fillRect(p.x - w / 2, y, w * Math.max(0, p.hp / p.maxHp), 4);
  }

  // 헤드폰을 낀 학생: 공격할 때마다 이어컵이 반짝인다
  private drawHeadphones(spr: Sprite) {
    const ctx = this.ctx;
    const evo = this.evolved.has('aura');
    const beat = Math.max(0, this.auraTick - 0.3) / 0.15;
    const cup = evo ? '#ff7ab8' : '#4ad0a8';
    const shine = evo ? '#ffd0e8' : '#a8ffe0';
    const top = -spr.h + 3;
    // 머리띠
    ctx.strokeStyle = '#1a1424';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, top + 14, 15, 15, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.strokeStyle = '#6a7088';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // 이어컵
    for (const side of [-1, 1]) {
      const cx = side * 15 - 4;
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(cx - 1, top + 9, 10, 14);
      ctx.fillStyle = cup;
      ctx.fillRect(cx, top + 10, 8, 12);
      ctx.fillStyle = shine;
      ctx.fillRect(cx + 1, top + 11, 3, 4);
      if (beat > 0) {
        ctx.globalAlpha = beat * 0.8;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx, top + 10, 8, 12);
        ctx.globalAlpha = 1;
      }
    }
  }

  private drawOrbit() {
    // 회전 연필
    const lv = this.weapons.get('orbit');
    if (!lv || !this.running) return;
    const evo = this.evolved.has('orbit');
    const o = this.orbitParams(lv, evo);
    const ctx = this.ctx;
    const p = this.player;
    const k = this.areaMult * o.size;
    // 지나간 자리에 남는 연필선
    ctx.lineCap = 'round';
    for (let i = 0; i < o.count; i++) {
      const a = this.orbitAngle + (i / o.count) * Math.PI * 2;
      for (let j = 0; j < 4; j++) {
        ctx.strokeStyle = evo ? `rgba(255,170,110,${0.5 - j * 0.12})` : `rgba(235,238,250,${0.42 - j * 0.1})`;
        ctx.lineWidth = (3.4 - j * 0.7) * k;
        ctx.beginPath();
        ctx.arc(p.x, p.y, o.radius, a - 0.16 * (j + 1) - 0.06, a - 0.16 * j - 0.06);
        ctx.stroke();
      }
    }
    ctx.lineCap = 'butt';
    for (let i = 0; i < o.count; i++) {
      const a = this.orbitAngle + (i / o.count) * Math.PI * 2;
      const x = p.x + Math.cos(a) * o.radius;
      const y = p.y + Math.sin(a) * o.radius;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a + Math.PI / 2);
      ctx.scale(k, k);
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-19, -4, 30, 8);
      ctx.beginPath();
      ctx.moveTo(10, -4);
      ctx.lineTo(21, 0);
      ctx.lineTo(10, 4);
      ctx.fill();
      ctx.fillStyle = '#ff8aa0';
      ctx.fillRect(-18, -3, 4, 6);
      ctx.fillStyle = '#c0c4d0';
      ctx.fillRect(-14, -3, 3, 6);
      // 각성(연필 토네이도): 주황빛 특제 연필
      ctx.fillStyle = evo ? '#ff8a5a' : '#ffd23f';
      ctx.fillRect(-11, -3, 21, 6);
      ctx.fillStyle = evo ? '#d8503a' : '#d8a020';
      ctx.fillRect(-11, 1, 21, 2);
      ctx.fillStyle = '#f0c890';
      ctx.beginPath();
      ctx.moveTo(10, -3);
      ctx.lineTo(17, -1);
      ctx.lineTo(17, 1);
      ctx.lineTo(10, 3);
      ctx.fill();
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(16, -1, 3, 2);
      ctx.restore();
    }
  }

  private drawSlashes() {
    const ctx = this.ctx;
    for (const f of this.fx) {
      if (f.kind === 'corpse' && f.sprite) {
        const t = f.life / f.max;
        ctx.globalAlpha = t;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale((f.flip ?? 1) * (1 + (1 - t) * 0.4), 1 - (1 - t) * 0.5);
        ctx.drawImage(f.sprite, -f.sprite.width / 2, -f.sprite.height / 2);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      if (f.kind === 'scorch') {
        // 벼락 맞은 자리: 별 모양으로 그을린 자국이 서서히 사라진다
        const t = f.life / f.max;
        ctx.globalAlpha = Math.min(1, t * 1.5) * 0.45;
        ctx.strokeStyle = `rgb(${f.color})`;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          const a = hash2(Math.floor(f.seed), i) * Math.PI * 2;
          const l = f.r * (0.5 + hash2(i, Math.floor(f.seed)) * 0.6);
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.lineTo(f.x + Math.cos(a) * l, f.y + Math.sin(a) * l * 0.6);
          ctx.stroke();
        }
        ctx.fillStyle = `rgb(${f.color})`;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.r * 0.35, f.r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineCap = 'butt';
        ctx.globalAlpha = 1;
        continue;
      }
      if (f.kind === 'puff') {
        // 칠판지우개: 뭉게뭉게 퍼지는 분필 가루 구름
        const prog = 1 - f.life / f.max;
        const ease = 1 - Math.pow(1 - prog, 2);
        for (let i = 0; i < 10; i++) {
          const a = hash2(Math.floor(f.seed), i) * Math.PI * 2;
          const d = f.r * (0.2 + hash2(i, Math.floor(f.seed)) * 0.55) * ease;
          const rr = f.r * (0.36 + hash2(i + 5, Math.floor(f.seed)) * 0.28) * (0.55 + ease * 0.6);
          ctx.globalAlpha = (1 - prog * prog) * 0.62;
          ctx.fillStyle = CHALK[i % CHALK.length];
          ctx.beginPath();
          ctx.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.7 - prog * 14, rr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        continue;
      }
    }
    // 30cm 자: 플레이어를 축으로 자가 부채꼴로 휙 휘둘러진다 (판정과 같은 궤적)
    for (const sw of this.sweeps) {
      const t = 1 - sw.t / sw.life;
      const ang = sweepAngle(sw);
      const thick = Math.max(8, sw.half * 0.42) * (sw.evo ? 0.6 : 1);
      ctx.save();
      ctx.translate(this.player.x, this.player.y + sw.offY);
      ctx.scale(sw.dir, 1);
      ctx.globalAlpha = Math.min(1, t * 2.5) * 0.22;
      ctx.fillStyle = sw.evo ? '#ffd08a' : '#cfeaff';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, sw.len, sw.a0, ang);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = Math.min(1, t * 3);
      ctx.rotate(ang);
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-2, -thick / 2 - 2, sw.len + 4, thick + 4);
      ctx.fillStyle = sw.evo ? '#c8904a' : '#a8dcff';
      ctx.fillRect(0, -thick / 2, sw.len, thick);
      ctx.fillStyle = sw.evo ? '#e8b878' : '#e4f4ff';
      ctx.fillRect(0, -thick / 2, sw.len, Math.max(2, thick * 0.25));
      if (sw.evo) {
        ctx.fillStyle = '#e8383f';
        ctx.fillRect(sw.len - 10, -thick / 2, 10, thick);
      } else {
        // 눈금
        ctx.fillStyle = '#2a4a6a';
        for (let x = 6, i = 0; x < sw.len - 3; x += 7, i++) ctx.fillRect(x, thick / 2 - (i % 5 === 0 ? thick * 0.6 : thick * 0.32), 1.5, i % 5 === 0 ? thick * 0.6 : thick * 0.32);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  private drawProjectiles() {
    const ctx = this.ctx;
    for (const pr of this.projectiles) {
      if (pr.kind === 'orb') {
        // 샤프심 (뒤로 흑연 꼬리가 남는다)
        const a = Math.atan2(pr.vy, pr.vx);
        const len = pr.r * 2.2;
        const tail = Math.min(pr.age, 0.06);
        ctx.strokeStyle = pr.evo ? 'rgba(255,220,120,0.5)' : 'rgba(90,96,112,0.45)';
        ctx.lineWidth = Math.max(1.5, pr.r * 0.5);
        ctx.beginPath();
        ctx.moveTo(pr.x - pr.vx * tail, pr.y - pr.vy * tail);
        ctx.lineTo(pr.x, pr.y);
        ctx.stroke();
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(a);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-len - 1, -pr.r * 0.4 - 1, len * 2 + 2, pr.r * 0.8 + 2);
        ctx.fillStyle = pr.evo ? '#ffd36b' : '#5a6070';
        ctx.fillRect(-len, -pr.r * 0.4, len * 2, pr.r * 0.8);
        ctx.fillStyle = pr.evo ? '#fff6d0' : '#c8d0e0';
        ctx.fillRect(-len, -pr.r * 0.4, len * 2, Math.max(1, pr.r * 0.25));
        ctx.restore();
        continue;
      }
      if (pr.kind === 'wisp') {
        // 포스트잇
        const ghost = this.synergies.has('ghostfire');
        const s = pr.r * 1.1;
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(Math.sin(pr.age * 8) * 0.35);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-s - 1, -s - 1, s * 2 + 2, s * 2 + 2);
        ctx.fillStyle = ghost ? '#d8ff4a' : pr.evo ? '#ff8ac0' : '#ffe35a';
        ctx.fillRect(-s, -s, s * 2, s * 2);
        ctx.fillStyle = ghost ? '#a8d020' : pr.evo ? '#d85a98' : '#d8b030';
        ctx.fillRect(-s, -s, s * 2, s * 0.45);
        ctx.fillRect(-s * 0.6, s * 0.05, s * 1.2, 1.5);
        ctx.fillRect(-s * 0.6, s * 0.45, s * 0.9, 1.5);
        ctx.restore();
        continue;
      }
      if (pr.kind === 'ice') {
        // 수정테이프 (풀려 나온 테이프 꼬리)
        const a = Math.atan2(pr.vy, pr.vx);
        const tail = Math.min(pr.age, 0.07);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = Math.max(2, pr.r * 0.7);
        ctx.beginPath();
        ctx.moveTo(pr.x - pr.vx * tail, pr.y - pr.vy * tail);
        ctx.lineTo(pr.x, pr.y);
        ctx.stroke();
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(a);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-pr.r * 1.4 - 1, -pr.r * 0.45 - 1, pr.r * 2.8 + 2, pr.r * 0.9 + 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-pr.r * 1.4, -pr.r * 0.45, pr.r * 2.8, pr.r * 0.9);
        ctx.fillStyle = pr.evo ? '#c8ecff' : '#4a9ae8';
        ctx.fillRect(-pr.r * 1.4, pr.r * 0.1, pr.r * 2.8, pr.r * 0.35);
        ctx.restore();
        continue;
      }
      if (pr.kind === 'pencil') {
        // 필통에서 튀어나온 연필: 날아가는 방향을 향하고 뒤로 잔상이 남는다
        const k = pr.r / 10;
        const tail = Math.min(pr.age, 0.07);
        ctx.strokeStyle = 'rgba(255,230,140,0.45)';
        ctx.lineWidth = 4 * k;
        ctx.beginPath();
        ctx.moveTo(pr.x - pr.vx * tail, pr.y - pr.vy * tail);
        ctx.lineTo(pr.x, pr.y);
        ctx.stroke();
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(Math.atan2(pr.vy, pr.vx));
        ctx.scale(k, k);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-19, -4, 30, 8);
        ctx.beginPath();
        ctx.moveTo(10, -4);
        ctx.lineTo(21, 0);
        ctx.lineTo(10, 4);
        ctx.fill();
        ctx.fillStyle = '#ff8aa0';
        ctx.fillRect(-18, -3, 4, 6);
        ctx.fillStyle = '#c0c4d0';
        ctx.fillRect(-14, -3, 3, 6);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(-11, -3, 21, 6);
        ctx.fillStyle = '#d8a020';
        ctx.fillRect(-11, 1, 21, 2);
        ctx.fillStyle = '#f0c890';
        ctx.beginPath();
        ctx.moveTo(10, -3);
        ctx.lineTo(17, -1);
        ctx.lineTo(17, 1);
        ctx.lineTo(10, 3);
        ctx.fill();
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(16, -1, 3, 2);
        ctx.restore();
        continue;
      }
      if (pr.kind === 'cash') {
        // 1억원: 빙글빙글 도는 오만원권 다발
        const k = pr.r / 11;
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(pr.spin);
        ctx.scale(k, k);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-11, -7, 22, 14);
        ctx.fillStyle = '#e8a83a';
        ctx.fillRect(-10, -6, 20, 12);
        ctx.fillStyle = '#ffd88a';
        ctx.fillRect(-10, -6, 20, 3);
        ctx.fillStyle = '#fff6e0';
        ctx.fillRect(-2, -6, 4, 12);
        ctx.fillStyle = '#c86a2a';
        ctx.fillRect(-8, 1, 4, 3);
        ctx.fillRect(4, 1, 4, 3);
        ctx.restore();
        continue;
      }
      if (pr.kind === 'bubble') {
        // 교장 선생님의 마이크: 훈화 말씀 말풍선
        const r = pr.r;
        ctx.fillStyle = '#1a1424';
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, r + 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(pr.x - r * 0.6, pr.y + r * 0.2, 5, r);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(pr.x - r * 0.6 + 1, pr.y + r * 0.2, 3, r - 1);
        ctx.fillStyle = '#3a6ad8';
        for (let i = -1; i <= 1; i++) ctx.fillRect(pr.x + i * 3.5 - 1, pr.y - 1, 2, 2);
        continue;
      }
      if (pr.kind === 'cross') {
        // 종이비행기: 날아가는 방향을 바라보며 살짝 흔들리고, 날개 끝에 비행운이 남는다
        const k = pr.r / 13;
        const a = Math.atan2(pr.vy, pr.vx);
        const bank = Math.sin(pr.age * 11 + pr.spin) * 0.12;
        const sp = Math.hypot(pr.vx, pr.vy);
        if (sp > 60) {
          const back = Math.min(pr.age, 0.09);
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.lineWidth = 1.5;
          for (const side of [-1, 1]) {
            const wx = pr.x - Math.sin(a) * side * 9 * k - Math.cos(a) * 9 * k;
            const wy = pr.y + Math.cos(a) * side * 9 * k - Math.sin(a) * 9 * k;
            ctx.beginPath();
            ctx.moveTo(wx, wy);
            ctx.lineTo(wx - pr.vx * back, wy - pr.vy * back);
            ctx.stroke();
          }
        }
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(a + bank);
        ctx.scale(k, k);
        ctx.fillStyle = '#1a1424';
        ctx.beginPath();
        ctx.moveTo(17, 0);
        ctx.lineTo(-13, -12);
        ctx.lineTo(-7, 0);
        ctx.lineTo(-13, 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = pr.evo ? '#fff3c0' : '#f8f8ff';
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-11, -9);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = pr.evo ? '#f0c860' : '#b8c4e0';
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-11, 9);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        continue;
      }
      // 두꺼운 사전
      const k = pr.r / 14;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.spin);
      ctx.scale(k, k);
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-12, -15, 24, 30);
      ctx.fillStyle = pr.evo ? '#ffd36b' : '#c84a3a';
      ctx.fillRect(-11, -14, 18, 28);
      ctx.fillStyle = pr.evo ? '#c88a1a' : '#8a2a20';
      ctx.fillRect(-11, -14, 4, 28);
      ctx.fillStyle = '#f4efe2';
      ctx.fillRect(7, -13, 4, 26);
      ctx.fillStyle = pr.evo ? '#fff8d0' : '#ffd36b';
      ctx.fillRect(-5, -9, 10, 3);
      ctx.fillRect(-5, 6, 10, 3);
      ctx.restore();
    }
  }

  private drawBombs() {
    // 칠판지우개
    const ctx = this.ctx;
    for (const b of this.bombs) {
      const t = Math.min(1, b.t / b.dur);
      const x = b.sx + (b.tx - b.sx) * t;
      const y = b.sy + (b.ty - b.sy) * t - Math.sin(t * Math.PI) * (b.mini ? 30 : 90);
      const s = b.mini ? 5 : 9;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(b.tx, b.ty, b.r * t * 0.4, b.r * t * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      if (b.src === 'axe') {
        // 백과사전 낙하: 크게 회전하며 떨어지는 사전
        const k = (b.r / 80) * (0.8 + t * 0.4);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y - 40 * (1 - t)));
        ctx.rotate(t * Math.PI * 3);
        ctx.scale(k, k);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-15, -19, 30, 38);
        ctx.fillStyle = '#ffd36b';
        ctx.fillRect(-14, -18, 23, 36);
        ctx.fillStyle = '#c88a1a';
        ctx.fillRect(-14, -18, 5, 36);
        ctx.fillStyle = '#f4efe2';
        ctx.fillRect(9, -17, 5, 34);
        ctx.fillStyle = '#fff8d0';
        ctx.fillRect(-6, -11, 12, 4);
        ctx.fillRect(-6, 7, 12, 4);
        ctx.restore();
        continue;
      }
      if (!b.src) {
        // 마감 폭탄 스위치: 동그란 폭탄
        ctx.fillStyle = '#1a1424';
        ctx.beginPath();
        ctx.arc(Math.round(x), Math.round(y), s + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4a4a5a';
        ctx.beginPath();
        ctx.arc(Math.round(x), Math.round(y), s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9a9ab0';
        ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), 3, 3);
        ctx.fillStyle = Math.floor(this.clock * 20) % 2 ? '#ffd040' : '#ff6a30';
        ctx.fillRect(Math.round(x + s - 2), Math.round(y - s - 4), 4, 4);
        continue;
      }
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(t * Math.PI * 2);
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-s - 1, -s * 0.6 - 1, s * 2 + 2, s * 1.2 + 2);
      ctx.fillStyle = '#4a5aa8';
      ctx.fillRect(-s, -s * 0.6, s * 2, s * 0.7);
      ctx.fillStyle = '#8a9ae0';
      ctx.fillRect(-s, -s * 0.6, s * 2, 2);
      ctx.fillStyle = '#c8c8d4';
      ctx.fillRect(-s, s * 0.1, s * 2, s * 0.5);
      ctx.restore();
      if (Math.random() < 0.5 && this.particles.length < 700) {
        this.particles.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, life: 0.3, max: 0.3, color: '#ffffff', size: 3, grav: 0, glow: false });
      }
    }
  }

  private drawEnemyShots() {
    const ctx = this.ctx;
    for (const s of this.enemyShots) {
      const g = glow(
        s.look === 'mark'
          ? 'rgba(255,90,130,0.6)'
          : s.look === 'wave'
            ? 'rgba(255,220,80,0.6)'
            : s.look === 'bubble'
              ? 'rgba(200,220,255,0.5)'
              : s.look === 'germ'
                ? 'rgba(140,230,110,0.55)'
                : s.look === 'data'
                  ? 'rgba(60,220,255,0.6)'
                  : s.look === 'token'
                    ? 'rgba(120,225,255,0.6)'
                    : s.look === 'bill'
                      ? 'rgba(255,120,90,0.5)'
                      : s.look === 'cheat'
                        ? 'rgba(255,230,120,0.55)'
                      : 'rgba(255,255,235,0.55)',
      );
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(g, s.x - 20, s.y - 20, 40, 40);
      ctx.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.translate(Math.round(s.x), Math.round(s.y));
      if (s.look === 'mark') {
        // OMR 마킹
        ctx.fillStyle = '#1a1424';
        ctx.beginPath();
        ctx.arc(0, 0, s.r + 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff5a7a';
        ctx.beginPath();
        ctx.arc(0, 0, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd0d8';
        ctx.fillRect(-s.r * 0.5, -s.r * 0.5, 3, 3);
      } else if (s.look === 'wave') {
        // 호루라기 음파
        ctx.rotate(Math.atan2(s.vy, s.vx));
        ctx.strokeStyle = '#1a1424';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(-4, 0, s.r + 2, -1, 1);
        ctx.stroke();
        ctx.strokeStyle = '#ffe46a';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (s.look === 'bubble') {
        // 훈화 말씀 말풍선
        ctx.fillStyle = '#1a1424';
        ctx.beginPath();
        ctx.arc(0, 0, s.r + 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-s.r * 0.6, s.r * 0.2, 5, s.r);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-s.r * 0.6 + 1, s.r * 0.2, 3, s.r - 1);
        ctx.fillStyle = '#1a1424';
        for (let i = -1; i <= 1; i++) ctx.fillRect(i * 3.5 - 1, -1, 2, 2);
      } else if (s.look === 'germ') {
        // 기침 빌런의 침방울
        ctx.fillStyle = '#1a1424';
        ctx.beginPath();
        ctx.arc(0, 0, s.r + 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8ad86a';
        ctx.beginPath();
        ctx.arc(0, 0, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4a9a3a';
        ctx.fillRect(s.r * 0.1, -s.r * 0.1, 3, 3);
        ctx.fillRect(-s.r * 0.6, s.r * 0.2, 2, 2);
        ctx.fillStyle = '#e8ffd8';
        ctx.fillRect(-s.r * 0.5, -s.r * 0.6, 3, 3);
      } else if (s.look === 'data') {
        // AI 안경의 정답 데이터
        ctx.rotate(Math.PI / 4 + s.life * 3);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-7, -7, 14, 14);
        ctx.fillStyle = '#3ad8ff';
        ctx.fillRect(-6, -6, 12, 12);
        ctx.fillStyle = '#d8faff';
        ctx.fillRect(-2, -2, 4, 4);
      } else if (s.look === 'token') {
        // 세무냥이가 폰으로 받은 AI 답안 말풍선
        ctx.rotate(Math.sin(s.life * 8) * 0.15);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-9, -7, 18, 12);
        ctx.fillRect(-5, 4, 5, 5);
        ctx.fillStyle = '#e8fbff';
        ctx.fillRect(-8, -6, 16, 10);
        ctx.fillRect(-4, 4, 3, 3);
        ctx.fillStyle = '#1a9ad8';
        ctx.fillRect(-6, -2, 3, 3);
        ctx.fillRect(-1, -2, 3, 3);
        ctx.fillRect(4, -2, 3, 3);
      } else if (s.look === 'cheat') {
        // 리트라이 고양이의 커닝 페이퍼 (작년 것)
        ctx.rotate(s.life * 7);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-7, -6, 14, 12);
        ctx.fillStyle = '#fff2a0';
        ctx.fillRect(-6, -5, 12, 10);
        ctx.fillStyle = '#e0c860';
        ctx.fillRect(0, -5, 1, 10);
        ctx.fillStyle = '#4a4a6a';
        ctx.fillRect(-5, -3, 4, 1);
        ctx.fillRect(-5, 0, 3, 1);
        ctx.fillRect(-5, 3, 4, 1);
        ctx.fillRect(2, -3, 3, 1);
        ctx.fillRect(2, 0, 4, 1);
      } else if (s.look === 'bill') {
        // 세금 고지서
        ctx.rotate(s.life * 5);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-7, -8, 14, 16);
        ctx.fillStyle = '#fbf6ea';
        ctx.fillRect(-6, -7, 12, 14);
        ctx.fillStyle = '#e8383f';
        ctx.fillRect(-6, -7, 12, 3);
        ctx.fillRect(1, 3, 3, 3);
        ctx.fillStyle = '#9a9080';
        ctx.fillRect(-4, -2, 8, 1);
        ctx.fillRect(-4, 1, 4, 1);
      } else if (s.look === 'paper') {
        // 시험지
        ctx.rotate(s.life * 6);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-6, -7, 12, 14);
        ctx.fillStyle = '#f6f2e4';
        ctx.fillRect(-5, -6, 10, 12);
        ctx.fillStyle = '#9ab0d8';
        ctx.fillRect(-3, -3, 6, 1);
        ctx.fillRect(-3, 0, 6, 1);
        ctx.fillStyle = '#ff2a3d';
        ctx.fillRect(-3, 3, 4, 1);
      } else {
        // 학생주임 분필
        ctx.rotate(Math.atan2(s.vy, s.vx) + s.life * 10);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-8, -4, 16, 8);
        ctx.fillStyle = '#fbfbf2';
        ctx.fillRect(-7, -3, 14, 6);
        ctx.fillStyle = '#d8d8cc';
        ctx.fillRect(-7, 1, 14, 2);
      }
      ctx.restore();
    }
  }

  // 보스 스킬 예고: 점점 차오르는 원 / 레이저 경고선, 발동한 레이저
  private drawHazards() {
    const ctx = this.ctx;
    const blink = 0.7 + Math.sin(this.clock * 28) * 0.3;
    for (const h of this.hazards) {
      if (!h.fired) {
        const t = 1 - Math.max(0, h.delay) / h.total;
        if (h.kind === 'circle') {
          ctx.fillStyle = h.color;
          ctx.globalAlpha = 0.14;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.3;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r * t, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.9 * blink;
          ctx.strokeStyle = h.color;
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.save();
          ctx.translate(h.x, h.y);
          ctx.rotate(h.ang);
          ctx.fillStyle = h.color;
          ctx.globalAlpha = h.dmg > 0 ? 0.14 : 0.1;
          ctx.fillRect(-h.len, -h.r, h.len * 2, h.r * 2);
          ctx.globalAlpha = h.dmg > 0 ? 0.32 : 0.22;
          ctx.fillRect(-h.len, -h.r * t, h.len * 2, h.r * 2 * t);
          ctx.globalAlpha = 0.85 * blink;
          ctx.fillRect(-h.len, -h.r - 1, h.len * 2, 2);
          ctx.fillRect(-h.len, h.r - 1, h.len * 2, 2);
          ctx.restore();
        }
      } else if (h.kind === 'line' && h.active > 0) {
        const t = h.active / h.activeMax;
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.7 * t;
        ctx.fillStyle = h.color;
        ctx.fillRect(-h.len, -h.r * 1.3, h.len * 2, h.r * 2.6);
        ctx.globalAlpha = t;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-h.len, -h.r * 0.4, h.len * 2, h.r * 0.8);
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawProjector() {
    if (!this.projOn || !this.running) return;
    const ctx = this.ctx;
    const g = this.projectorGeo();
    const { lx, ly, ca, sa, len, w0, w1, half, depth } = g;
    const ex = lx + ca * len;
    const ey = ly + sa * len;
    // 점점 넓어지는 사다리꼴의 네 꼭짓점 (ka: 바깥 폭 비율)
    const quad = (ka0: number, ka1: number) => {
      ctx.beginPath();
      ctx.moveTo(lx - sa * w0 * ka0, ly + ca * w0 * ka0);
      ctx.lineTo(ex - sa * w1 * ka1, ey + ca * w1 * ka1);
      ctx.lineTo(ex + sa * w1 * ka1, ey - ca * w1 * ka1);
      ctx.lineTo(lx + sa * w0 * ka0, ly - ca * w0 * ka0);
      ctx.closePath();
    };
    const flick = 0.9 + Math.sin(this.clock * 23) * 0.05 + Math.sin(this.clock * 7.3) * 0.05;
    // 1) 빛줄기: 렌즈 쪽이 밝고 멀어질수록 옅어진다
    const outer = ctx.createLinearGradient(lx, ly, ex, ey);
    outer.addColorStop(0, `rgba(185,228,255,${0.5 * flick})`);
    outer.addColorStop(0.55, `rgba(160,210,255,${0.2 * flick})`);
    outer.addColorStop(1, `rgba(160,210,255,${0.16 * flick})`);
    ctx.fillStyle = outer;
    quad(1, 1);
    ctx.fill();
    const core = ctx.createLinearGradient(lx, ly, ex, ey);
    core.addColorStop(0, `rgba(255,255,255,${0.75 * flick})`);
    core.addColorStop(0.5, `rgba(220,240,255,${0.18 * flick})`);
    core.addColorStop(1, 'rgba(220,240,255,0.05)');
    ctx.fillStyle = core;
    quad(0.45, 0.3);
    ctx.fill();
    // 2) 빛 속의 결: 렌즈에서 뻗는 가는 줄
    ctx.lineWidth = 1.5;
    for (const [k, ph] of [[-0.65, 0], [-0.2, 1.7], [0.3, 3.1], [0.7, 4.4]] as const) {
      ctx.strokeStyle = `rgba(230,245,255,${0.12 + Math.sin(this.clock * 3 + ph) * 0.06})`;
      ctx.beginPath();
      ctx.moveTo(lx - sa * w0 * k, ly + ca * w0 * k);
      ctx.lineTo(ex - sa * w1 * k, ey + ca * w1 * k);
      ctx.stroke();
    }
    // 3) 빛 속을 떠다니는 먼지
    for (let i = 0; i < 18; i++) {
      const f = (hash2(i, 7) + this.clock * (0.05 + hash2(i, 11) * 0.08)) % 1;
      const along = f * len;
      const w = w0 + (w1 - w0) * f;
      const off = Math.sin(this.clock * (0.8 + hash2(i, 3)) + i) * w * 0.8;
      const a = 0.35 + Math.sin(this.clock * 4 + i * 1.7) * 0.3;
      if (a <= 0.05) continue;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillRect(lx + ca * along - sa * off - 1, ly + sa * along + ca * off - 1, 2, 2);
    }
    // 4) 스크린: 수업 자료 슬라이드가 비친다
    ctx.save();
    ctx.translate(ex + ca * depth * 0.5, ey + sa * depth * 0.5);
    ctx.rotate(g.ang);
    const H = depth;
    const W = half * 2;
    ctx.fillStyle = `rgba(205,235,255,${0.3 * flick})`;
    ctx.fillRect(-H / 2, -W / 2, H, W);
    // 제목 줄 (먼 쪽)
    ctx.fillStyle = `rgba(110,160,255,${0.5 * flick})`;
    ctx.fillRect(H / 2 - H * 0.2, -W / 2 + 5, H * 0.2 - 4, W - 10);
    // 막대그래프 (가까운 쪽에서 솟아오른다)
    const bars = ['255,120,180', '255,220,90', '120,230,150', '120,190,255'];
    bars.forEach((col, i) => {
      const bw = (W - 16) / bars.length - 4;
      const y = -W / 2 + 8 + i * (bw + 4);
      const h = H * (0.32 + 0.28 * (0.5 + 0.5 * Math.sin(this.clock * 2 + i * 1.3)));
      ctx.fillStyle = `rgba(${col},${0.55 * flick})`;
      ctx.fillRect(-H / 2 + 6, y, h, bw);
    });
    // 재생 중 표시 (깜빡이는 세모)
    if (Math.floor(this.clock * 2) % 2 === 0) {
      ctx.fillStyle = 'rgba(255,90,110,0.8)';
      ctx.beginPath();
      ctx.moveTo(H / 2 - H * 0.2 - 4, W / 2 - 6);
      ctx.lineTo(H / 2 - H * 0.2 - 12, W / 2 - 10);
      ctx.lineTo(H / 2 - H * 0.2 - 12, W / 2 - 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = `rgba(240,250,255,${0.75 * flick})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(-H / 2, -W / 2, H, W);
    ctx.restore();
    // 5) 렌즈 빛번짐
    const lf = glow('rgba(200,235,255,0.95)');
    const ls = 64 * flick;
    ctx.drawImage(lf, lx - ls / 2, ly - ls / 2, ls, ls);
  }

  // 형광펜이 바닥에 쓱쓱 긋고 지나간다 (적 위에 그려야 가려지지 않는다)
  private drawHighlighterPens() {
    const ctx = this.ctx;
    for (const z of this.zones) {
      if (!z.pen) continue;
      const age = z.maxLife - z.life;
      if (age >= 0.55) continue;
      const seed = Math.abs(Math.floor(z.x * 7 + z.y * 13));
      const tilt = -0.35 + (seed % 7) * 0.05;
      const strokeW = Math.max(10, z.r * 0.34);
      const i = Math.min(2, Math.floor(age / 0.12)) - 1;
      const prog = Math.min(1, Math.max(0, (age - (i + 1) * 0.07) / 0.18));
      const half = z.r * (i === 0 ? 0.95 : 0.72);
      const px = -half + (i === 1 ? strokeW * 0.4 : 0) + half * 2 * prog;
      const py = i * strokeW * 0.95 - strokeW * 0.2;
      const lift = Math.max(0, (age - 0.4) / 0.15);
      const col = z.evo ? `hsl(${(seed * 37 + (i + 1) * 70) % 360},100%,62%)` : '#f2ff2a';
      ctx.save();
      ctx.globalAlpha = 1 - lift;
      ctx.translate(z.x, z.y);
      ctx.rotate(tilt);
      ctx.translate(px, py - lift * 14);
      ctx.rotate(-0.75 - tilt);
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-3, -30, 12, 32);
      ctx.fillStyle = col;
      ctx.fillRect(-2, -12, 10, 13);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -29, 10, 17);
      ctx.fillStyle = col;
      ctx.fillRect(-2, -29, 10, 6);
      ctx.fillStyle = '#1a1424';
      ctx.beginPath();
      ctx.moveTo(-3, 1);
      ctx.lineTo(9, 1);
      ctx.lineTo(6, 8);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col;
      ctx.fillRect(1, 2, 4, 5);
      ctx.restore();
    }
  }

  // 트리플 콤보 능력이 터질 때 머리 위에 뜨는 그림: 종 · 초승달 · 필통 / 음표 · 급식
  private drawComboIcons() {
    const ctx = this.ctx;
    const p = this.player;
    const s = sprites();
    for (const f of this.fx) {
      const age = f.max - f.life;
      const t = f.life / f.max;
      if (f.kind === 'note') {
        // 종소리 음표: 바깥으로 튀어 나가며 흔들린다
        const q = 1 - Math.pow(1 - Math.min(1, age / f.max), 2);
        const x = f.x + Math.cos(f.dir) * f.len * q;
        const y = f.y + Math.sin(f.dir) * f.len * q * 0.7 + Math.sin(age * 14 + f.seed) * 4;
        ctx.globalAlpha = Math.min(1, t * 2.5);
        this.drawNote(Math.round(x), Math.round(y), f.color, f.seed % 2 === 0);
        ctx.globalAlpha = 1;
        continue;
      }
      if (f.kind === 'food') {
        // 바나나우유가 튀어나왔다가 학생에게 쏙 돌아온다
        const q = age / f.max;
        const out = q < 0.45 ? Math.sin((q / 0.45) * Math.PI * 0.5) : 1 - (q - 0.45) / 0.55;
        const x = p.x + Math.cos(f.dir) * f.len * out;
        const y = p.y - 10 + Math.sin(f.dir) * f.len * out * 0.7 - Math.sin(q * Math.PI) * 26;
        const spr = s.milk;
        const k = 0.7 * (q > 0.85 ? (1 - q) / 0.15 : 1);
        ctx.drawImage(spr.frames[0], Math.round(x - (spr.w * k) / 2), Math.round(y - (spr.h * k) / 2), spr.w * k, spr.h * k);
        continue;
      }
      if (f.kind !== 'icon') continue;
      const pop = Math.min(1, age / 0.12);
      // 끝날 때는 반투명해지지 않고 쏙 줄어들며 사라진다
      const out = Math.min(1, f.life / 0.18);
      const pp = (0.6 + 0.4 * pop) * (0.2 + 0.8 * out);
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.life / 0.08);
      if (f.color === 'bell') {
        // 크게 흔들리는 금빛 종과 추, 반짝이는 빛
        ctx.translate(p.x, p.y - 74 - Math.min(age, 0.3) * 20);
        ctx.scale(1.5 * pp, 1.5 * pp);
        const g = glow('rgba(255,220,110,0.8)');
        const gs = 70 + Math.sin(age * 20) * 6;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(g, -gs / 2, -gs / 2, gs, gs);
        ctx.globalCompositeOperation = 'source-over';
        const swing = Math.sin(age * 18) * 0.4 * t;
        ctx.rotate(swing);
        // 추
        ctx.save();
        ctx.rotate(-swing * 1.6);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-1.5, 4, 3, 9);
        ctx.beginPath();
        ctx.arc(0, 15, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c88a1a';
        ctx.beginPath();
        ctx.arc(0, 15, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // 종 몸통
        ctx.fillStyle = '#1a1424';
        ctx.beginPath();
        ctx.moveTo(-14, 11);
        ctx.quadraticCurveTo(-13, -15, 0, -16);
        ctx.quadraticCurveTo(13, -15, 14, 11);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(-16, 9, 32, 5);
        ctx.fillStyle = '#ffcf4a';
        ctx.beginPath();
        ctx.moveTo(-12, 10);
        ctx.quadraticCurveTo(-11, -13, 0, -14);
        ctx.quadraticCurveTo(11, -13, 12, 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e8a020';
        ctx.fillRect(-14, 10, 28, 3);
        ctx.fillRect(-11, 2, 22, 2);
        ctx.fillStyle = '#fff6c8';
        ctx.fillRect(-7, -9, 3, 13);
        ctx.fillRect(-5, -11, 3, 2);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-2.5, -21, 5, 6);
        ctx.fillStyle = '#c88a1a';
        ctx.fillRect(-1.5, -20, 3, 4);
      } else if (f.color === 'moon') {
        // 별이 반짝이는 큰 초승달
        ctx.translate(p.x, p.y - 80 - Math.min(age, 0.4) * 15);
        ctx.scale(1.6 * pp, 1.6 * pp);
        const g = glow('rgba(140,180,255,0.95)');
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(g, -40, -40, 80, 80);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#1a1424';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2f6ff';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c8d4f0';
        ctx.beginPath();
        ctx.arc(-4, 5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#20204a';
        ctx.beginPath();
        ctx.arc(7, -5, 12.5, 0, Math.PI * 2);
        ctx.fill();
        for (const [sx, sy, ph] of [[-22, -12, 0], [20, 10, 1.3], [-14, 18, 2.6], [24, -18, 3.9]] as const) {
          const tw = 0.5 + 0.5 * Math.sin(age * 10 + ph);
          ctx.fillStyle = `rgba(255,255,255,${0.4 + tw * 0.6})`;
          ctx.fillRect(sx - 1, sy - 3 - tw, 2, 6 + tw * 2);
          ctx.fillRect(sx - 3 - tw, sy - 1, 6 + tw * 2, 2);
        }
      } else if (f.color === 'case') {
        // 필통: 부들부들 떨며 부풀다가, 뚜껑이 날아가며 활짝 열린다
        const burstAt = 0.34;
        const shaking = age < burstAt;
        const fly = age - burstAt;
        const jx = shaking ? (Math.random() - 0.5) * 7 * (age / burstAt) : 0;
        const jy = shaking ? (Math.random() - 0.5) * 3 * (age / burstAt) : 0;
        // 터지는 순간 크게 부풀었다가 통통 튀며 제자리로
        const swell = shaking ? 1 + (age / burstAt) * 0.22 : 1 + 0.35 * Math.exp(-fly * 9) * Math.cos(fly * 30);
        ctx.translate(p.x + jx, p.y - 46 + jy);
        ctx.scale(1.4 * swell * pp, 1.4 * swell * pp);
        // 몸통
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-21, -6, 42, 16);
        ctx.fillStyle = '#3a6ad8';
        ctx.fillRect(-20, -5, 40, 14);
        ctx.fillStyle = '#2a4aa8';
        ctx.fillRect(-20, 6, 40, 3);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(-20, -5, 40, 2);
        ctx.fillStyle = '#e8ecf4';
        ctx.fillRect(-15, 0, 9, 4);
        ctx.fillStyle = '#ff8aa0';
        ctx.fillRect(-14, 1, 3, 2);
        if (!shaking) {
          // 열린 속: 어두운 안쪽과 남은 연필 몇 자루
          ctx.fillStyle = '#121022';
          ctx.fillRect(-19, -5, 38, 3);
          for (const [px, col, hh] of [[-12, '#ffd23f', 7], [-4, '#4ab85a', 5], [6, '#ff8aa0', 8], [13, '#3a7ad8', 4]] as const) {
            ctx.fillStyle = '#1a1424';
            ctx.fillRect(px - 2, -5 - hh, 4, hh + 1);
            ctx.fillStyle = col;
            ctx.fillRect(px - 1, -4 - hh, 2, hh);
            ctx.fillStyle = '#f0d0a0';
            ctx.fillRect(px - 1, -5 - hh, 2, 2);
          }
        }
        // 뚜껑: 포물선을 그리며 빙글빙글 날아간다
        ctx.save();
        if (!shaking) {
          ctx.translate(-16 + fly * 70, -8 - fly * 150 + fly * fly * 260);
          ctx.rotate(-fly * 11);
          ctx.translate(16, 0);
        }
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-21, -13, 42, 9);
        ctx.fillStyle = '#6a9af0';
        ctx.fillRect(-20, -12, 40, 7);
        ctx.fillStyle = '#9ac0ff';
        ctx.fillRect(-20, -12, 40, 2);
        ctx.fillStyle = '#e8ecf4';
        ctx.fillRect(13, -11, 4, 4);
        ctx.restore();
        if (shaking) {
          // 뚜껑 틈으로 삐져나온 연필 끝
          const peek = (age / burstAt) * 3;
          ctx.fillStyle = '#1a1424';
          ctx.fillRect(-12, -9 - peek, 5, 4 + peek);
          ctx.fillRect(4, -10 - peek, 5, 5 + peek);
          ctx.fillStyle = '#ffd23f';
          ctx.fillRect(-11, -8 - peek, 3, 3 + peek);
          ctx.fillStyle = '#ff8aa0';
          ctx.fillRect(5, -9 - peek, 3, 4 + peek);
          // 김이 모락모락 (곧 터질 것 같은 느낌)
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          const ph = age * 30;
          ctx.fillRect(-24 - (ph % 6), -10 - (ph % 8), 3, 3);
          ctx.fillRect(22 + (ph % 5), -12 - ((ph + 3) % 8), 3, 3);
        }
      }
      ctx.restore();
    }
  }

  // ======================= 5콤보 · 졸업 선언 그리기 =======================
  private gradDark() {
    const t = this.grad.t;
    if (t < GRAD_CUT) return 0;
    const fin = t > GRAD_FINALE ? Math.max(0, 1 - (t - GRAD_FINALE) / 0.5) : 1;
    return 0.42 * Math.min(1, (t - GRAD_CUT) / 0.15) * fin;
  }

  // 가산 합성 패스: 달아오르는 학사모 · 마법진 · 빛기둥
  private drawGradGlow() {
    if (!this.trophyCombos.has('graduate')) return;
    const g = this.grad;
    const ctx = this.ctx;
    if (g.capOn && g.t < 0 && g.intro < 0 && g.timer < 1.6) {
      const k = 1 - Math.max(0, g.timer) / 1.6;
      const s = 46 + k * 44 + Math.sin(this.clock * (8 + k * 16)) * 8;
      const y = this.capTop() + 12;
      ctx.globalAlpha = 0.3 + k * 0.55;
      ctx.drawImage(glow('rgba(255,210,90,0.9)'), this.player.x - s / 2, y - s / 2, s, s);
      ctx.globalAlpha = 1;
    }
    if (g.t < GRAD_CUT) return;
    this.drawGradCircle();
    this.drawGradPillars();
  }

  // 교표 마법진: 돌아가는 룬 고리 + 다섯 전리품을 잇는 오각별
  private drawGradCircle() {
    const g = this.grad;
    if (g.t > GRAD_FINALE + 0.5) return;
    const ctx = this.ctx;
    const q = Math.min(1, (g.t - GRAD_CUT) / (GRAD_BIND - GRAD_CUT));
    const e = 1 - (1 - q) ** 3;
    const fin = g.t > GRAD_FINALE ? Math.min(1, (g.t - GRAD_FINALE) / 0.5) : 0;
    const alpha = 1 - fin;
    const R = g.r * e * (1 + fin * 0.22);
    if (R < 2) return;
    ctx.save();
    ctx.translate(g.cx, g.cy);
    // 적을 묶는 순간 원 전체가 번쩍인다
    const pulse = g.t >= GRAD_BIND ? Math.max(0, 1 - (g.t - GRAD_BIND) / 0.35) : 0;
    if (pulse > 0) {
      const rg = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
      rg.addColorStop(0, `rgba(255,210,100,${0.05 * pulse})`);
      rg.addColorStop(1, `rgba(255,210,100,${0.34 * pulse})`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();
    }
    // 바깥 룬 고리 (미리 그려 둔 그림을 돌린다)
    const ring = this.gradRingCanvas(g.r);
    const sz = (ring.width / RING_RES) * (R / g.r);
    ctx.save();
    ctx.rotate(g.t * 0.45);
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(ring, -sz / 2, -sz / 2, sz, sz);
    ctx.imageSmoothingEnabled = false;
    ctx.restore();
    // 안쪽 원과 오각별
    const rin = R * 0.62;
    const pts = GRAD_ORDER.map((_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      return [Math.cos(a) * rin, Math.sin(a) * rin] as const;
    });
    for (const [lw, a] of [
      [10, 0.14],
      [2.5, 0.95],
    ] as const) {
      ctx.strokeStyle = `rgba(255,205,90,${a * alpha})`;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(0, 0, rin, 0, Math.PI * 2);
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (const k of [2, 4, 1, 3, 0]) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.stroke();
    }
    // 가운데 작은 고리 (반대로 돈다)
    ctx.save();
    ctx.rotate(-g.t * 0.9);
    ctx.strokeStyle = `rgba(255,230,150,${0.75 * alpha})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.22, 0, Math.PI * 2);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const o = i % 2 ? 0.25 : 0.28;
      ctx.moveTo(Math.cos(a) * R * 0.22, Math.sin(a) * R * 0.22);
      ctx.lineTo(Math.cos(a) * R * o, Math.sin(a) * R * o);
    }
    ctx.stroke();
    ctx.restore();
    // 꼭짓점: 전리품 색으로 빛난다
    for (let i = 0; i < 5; i++) {
      const s = (64 + Math.sin(this.clock * 6 + i) * 6) * e;
      ctx.globalAlpha = alpha;
      ctx.drawImage(glow(hexA(TROPHIES[GRAD_ORDER[i]].color, 0.95)), pts[i][0] - s / 2, pts[i][1] - s / 2, s, s);
      ctx.strokeStyle = `rgba(255,225,140,${0.9 * alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pts[i][0], pts[i][1], 22 * e, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 부서지는 순간의 밝은 고리
    if (fin > 0) {
      ctx.strokeStyle = `rgba(255,250,220,${1 - fin})`;
      ctx.lineWidth = 8 * (1 - fin) + 1;
      ctx.beginPath();
      ctx.arc(0, 0, R * (1 + fin * 0.15), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private gradRingCanvas(R: number) {
    if (this.gradRing && this.gradRing.r === R) return this.gradRing.c;
    const pad = 14;
    const size = Math.ceil((R + pad) * 2 * RING_RES);
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d')!;
    x.scale(RING_RES, RING_RES);
    x.translate(R + pad, R + pad);
    const gold = (a: number) => `rgba(255,205,90,${a})`;
    x.strokeStyle = gold(0.16);
    x.lineWidth = 12;
    x.beginPath();
    x.arc(0, 0, R, 0, Math.PI * 2);
    x.stroke();
    x.strokeStyle = gold(1);
    x.lineWidth = 3;
    x.beginPath();
    x.arc(0, 0, R, 0, Math.PI * 2);
    x.stroke();
    x.strokeStyle = gold(0.8);
    x.lineWidth = 1.5;
    for (const k of [0.92, 0.8]) {
      x.beginPath();
      x.arc(0, 0, R * k, 0, Math.PI * 2);
      x.stroke();
    }
    // 눈금
    x.beginPath();
    for (let i = 0; i < 144; i++) {
      const a = (i / 144) * Math.PI * 2;
      const l = i % 12 === 0 ? 0.075 : i % 3 === 0 ? 0.04 : 0.022;
      x.moveTo(Math.cos(a) * R, Math.sin(a) * R);
      x.lineTo(Math.cos(a) * R * (1 - l), Math.sin(a) * R * (1 - l));
    }
    x.stroke();
    // 굵은 눈금마다 작은 마름모
    x.fillStyle = gold(1);
    for (let i = 0; i < 12; i++) {
      x.save();
      x.rotate((i / 12) * Math.PI * 2);
      x.translate(R * 0.92, 0);
      x.rotate(Math.PI / 4);
      x.fillRect(-3, -3, 6, 6);
      x.restore();
    }
    // 고리를 따라 도는 룬 글자
    const fs = Math.max(10, Math.round(R * 0.05));
    x.font = `${fs}px Galmuri, monospace`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = gold(0.95);
    const unit = '졸업 선언 ★ GRADUATION ★ ';
    const rr = R * 0.86;
    const circ = Math.PI * 2 * rr;
    const reps = Math.max(1, Math.floor(circ / x.measureText(unit).width));
    const text = unit.repeat(reps);
    const stretch = circ / x.measureText(text).width;
    let acc = 0;
    for (const ch of text) {
      const cw = x.measureText(ch).width;
      const a = ((acc + cw / 2) * stretch) / rr;
      acc += cw;
      if (ch === ' ') continue;
      x.save();
      x.rotate(a);
      x.translate(rr, 0);
      x.rotate(Math.PI / 2);
      x.fillText(ch, 0, 0);
      x.restore();
    }
    this.gradRing = { r: R, c };
    return c;
  }

  // 빛기둥 무늬: 가운데는 하얗고 바깥은 금빛, 위로 갈수록 옅어진다
  private pillarTex() {
    if (this.pillarTexC) return this.pillarTexC;
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 128;
    const x = c.getContext('2d')!;
    const img = x.createImageData(32, 128);
    for (let j = 0; j < 128; j++) {
      const v = Math.pow(j / 127, 0.55);
      for (let i = 0; i < 32; i++) {
        const d = Math.abs(i - 15.5) / 16;
        const hA = Math.pow(Math.max(0, 1 - d), 1.6);
        const core = Math.pow(Math.max(0, 1 - d * 1.8), 3);
        const o = (j * 32 + i) * 4;
        img.data[o] = 255;
        img.data[o + 1] = Math.round(196 + 59 * core);
        img.data[o + 2] = Math.round(80 + 175 * core);
        img.data[o + 3] = Math.round(255 * hA * v);
      }
    }
    x.putImageData(img, 0, 0);
    this.pillarTexC = c;
    return c;
  }

  private drawGradPillars() {
    const g = this.grad;
    const ctx = this.ctx;
    const tex = this.pillarTex();
    for (const pl of g.pillars) {
      if (!pl.fired) {
        // 표적: 발밑에서 조여 드는 금색 고리
        const alive = pl.e && !pl.e.dead;
        const x = alive ? pl.e!.x : pl.x;
        const y = alive ? pl.e!.y : pl.y;
        const k = Math.min(1, (g.t - GRAD_BIND) / 0.15);
        const rr = 30 - 12 * k + Math.sin(this.clock * 24 + pl.at * 50) * 2;
        ctx.strokeStyle = `rgba(255,210,90,${0.85 * k})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, y + 12, rr, rr * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        continue;
      }
      const a = g.t - pl.at;
      if (a > 0.6) continue;
      const q = a / 0.6;
      const wd = (pl.vertex ? 50 : 36) * (a < 0.06 ? 1.7 - a * 11 : Math.pow(1 - q, 0.7));
      const H = 640;
      ctx.globalAlpha = 1 - q * q * q;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(tex, pl.x - wd / 2, pl.y + 10 - H, wd, H);
      ctx.imageSmoothingEnabled = false;
      const s = (pl.vertex ? 140 : 104) * (1 - q * 0.5);
      ctx.drawImage(glow('rgba(255,215,110,0.9)'), pl.x - s / 2, pl.y + 10 - s / 2, s, s);
      ctx.strokeStyle = `rgba(255,236,170,${1 - q})`;
      ctx.lineWidth = 3 * (1 - q) + 1;
      const rr = 14 + q * 70;
      ctx.beginPath();
      ctx.ellipse(pl.x, pl.y + 10, rr, rr * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // 마법진 꼭짓점의 다섯 전리품 (보통 합성 패스)
  private drawGradTop() {
    const g = this.grad;
    if (g.t < GRAD_CUT || g.t > GRAD_FINALE + 0.35) return;
    const ctx = this.ctx;
    const q = Math.min(1, (g.t - GRAD_CUT) / (GRAD_BIND - GRAD_CUT));
    const e = 1 - (1 - q) ** 3;
    const fade = g.t > GRAD_FINALE ? Math.max(0, 1 - (g.t - GRAD_FINALE) / 0.35) : 1;
    const rin = g.r * e * 0.62;
    for (let i = 0; i < 5; i++) {
      const pop = Math.min(1, Math.max(0, (q - 0.35 - i * 0.1) / 0.25));
      if (pop <= 0) continue;
      const ic = iconCanvas(`trophy-${GRAD_ORDER[i]}`);
      if (!ic) continue;
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const k = 0.9 * (pop < 1 ? pop * (1 + Math.sin(pop * Math.PI) * 0.35) : 1) * (0.6 + 0.4 * fade);
      const x = g.cx + Math.cos(a) * rin;
      const y = g.cy + Math.sin(a) * rin + Math.sin(this.clock * 4 + i) * 2;
      ctx.globalAlpha = fade;
      ctx.drawImage(ic, Math.round(x - (ic.width * k) / 2), Math.round(y - (ic.height * k) / 2), ic.width * k, ic.height * k);
    }
    ctx.globalAlpha = 1;
  }

  // 시간 정지: 세상은 흑백으로 어두워지고 학생만 색을 가진다
  private drawGradFreeze(sx: number, sy: number) {
    const g = this.grad;
    let k = 0;
    if (g.intro >= 0) k = Math.min(1, g.intro / 0.2, (INTRO_END - g.intro) / 0.15);
    else if (g.t >= 0 && g.t < GRAD_CUT) k = Math.min(1, g.t / 0.06, (GRAD_CUT - g.t) / 0.1);
    if (k <= 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(8,5,20,0.5)';
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.restore();
    ctx.save();
    ctx.translate(this.w / 2 + sx, this.h / 2 + sy);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-this.cam.x, -this.cam.y);
    ctx.globalAlpha = k;
    ctx.globalCompositeOperation = 'lighter';
    const s = 170;
    ctx.drawImage(glow('rgba(255,205,90,0.5)'), this.player.x - s / 2, this.player.y - 14 - s / 2, s, s);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    this.drawPlayer();
    if (g.intro >= 0) this.drawGradIntro();
    ctx.restore();
  }

  // 5콤보 첫 발동: 다섯 전리품 → 오각별 → 학사모
  private drawGradIntro() {
    const t = this.grad.intro;
    const ctx = this.ctx;
    const p = this.player;
    const cx = p.x;
    const cy = p.y - 16;
    const conv = Math.min(1, Math.max(0, (t - INTRO_CONV) / (INTRO_HIT - INTRO_CONV)));
    const rad = 100 * (1 - conv * conv);
    const rot = conv * conv * 4.5;
    const pts = GRAD_ORDER.map((_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5 + rot;
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad] as const;
    });
    const popOf = (i: number) => Math.min(1, Math.max(0, (t - INTRO_POP - i * 0.12) / 0.18));
    if (t < INTRO_HIT) {
      ctx.globalCompositeOperation = 'lighter';
      const draw = Math.min(1, Math.max(0, (t - INTRO_STAR) / 0.34));
      if (draw > 0) {
        // 선이 이어지며 오각별이 완성된다
        const order = [0, 2, 4, 1, 3, 0];
        const segs = draw * 5;
        for (const [lw, a] of [
          [9, 0.2],
          [2.5, 1],
        ] as const) {
          ctx.strokeStyle = `rgba(255,210,90,${a})`;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let j = 0; j < 5; j++) {
            const f = Math.min(1, segs - j);
            if (f <= 0) break;
            const [ax, ay] = pts[order[j]];
            const [bx, by] = pts[order[j + 1]];
            ctx.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = `rgba(255,210,90,${0.55 * draw})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 5; i++) {
        const pop = popOf(i);
        if (pop <= 0) continue;
        const s = 84 * pop * (1 - conv * 0.4);
        ctx.drawImage(glow(hexA(TROPHIES[GRAD_ORDER[i]].color, 0.95)), pts[i][0] - s / 2, pts[i][1] - s / 2, s, s);
      }
      // 내려오는 학사모
      const cq = Math.min(1, Math.max(0, (t - INTRO_CAP) / (INTRO_HIT - INTRO_CAP)));
      const capY = this.capTop() - 80 * (1 - cq * cq);
      if (cq > 0) ctx.drawImage(glow('rgba(255,225,140,0.9)'), p.x - 45, capY + 12 - 45, 90, 90);
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 5; i++) {
        const pop = popOf(i);
        if (pop <= 0) continue;
        const ic = iconCanvas(`trophy-${GRAD_ORDER[i]}`);
        if (!ic) continue;
        const k = (pop < 1 ? pop * (1 + Math.sin(pop * Math.PI) * 0.45) : 1) * (1 - conv * 0.6);
        ctx.drawImage(ic, Math.round(pts[i][0] - (ic.width * k) / 2), Math.round(pts[i][1] - (ic.height * k) / 2), ic.width * k, ic.height * k);
      }
      if (cq > 0) {
        const cap = gradCap();
        ctx.globalAlpha = Math.min(1, cq * 3);
        ctx.drawImage(cap, Math.round(p.x - cap.width / 2), Math.round(capY));
        ctx.globalAlpha = 1;
      }
      return;
    }
    // 학사모를 쓰는 순간: 충격파 · 빛줄기 · 반짝임
    const a = t - INTRO_HIT;
    ctx.globalCompositeOperation = 'lighter';
    const rk = Math.max(0, 1 - a / 1.1);
    if (rk > 0) {
      ctx.fillStyle = `rgba(255,215,110,${0.2 * rk})`;
      ctx.beginPath();
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + a * 0.6;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang - 0.05) * 420, cy + Math.sin(ang - 0.05) * 420);
        ctx.lineTo(cx + Math.cos(ang + 0.05) * 420, cy + Math.sin(ang + 0.05) * 420);
        ctx.closePath();
      }
      ctx.fill();
    }
    const wk = Math.max(0, 1 - a / 0.7);
    if (wk > 0) {
      ctx.strokeStyle = `rgba(255,236,170,${wk})`;
      ctx.lineWidth = 8 * wk + 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 30 + a * 560, 0, Math.PI * 2);
      ctx.stroke();
    }
    const gk = Math.max(0, Math.sin(Math.min(1, a / 0.5) * Math.PI));
    if (gk > 0) this.drawGlint(p.x - 14 * p.facing, this.capTop() + 5, 26 * gk);
    // 충격파가 지나간 적마다 금빛 표식이 새겨진다: 시간이 풀리는 순간 한꺼번에 터진다
    for (const e of this.grad.marked) {
      if (e.dead) continue;
      const mk = Math.min(1, Math.max(0, (a - (Math.hypot(e.x - cx, e.y - cy) - 30) / 560) / 0.14));
      if (mk <= 0) continue;
      const pop = mk < 1 ? mk * (1 + Math.sin(mk * Math.PI) * 0.7) : 1 + Math.sin(this.clock * 9 + e.id) * 0.06;
      const rr = (e.r + 7) * pop;
      ctx.drawImage(glow('rgba(255,196,70,0.5)'), e.x - rr * 1.7, e.y - rr * 1.7, rr * 3.4, rr * 3.4);
      ctx.strokeStyle = 'rgba(255,224,140,0.95)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, rr, 0, Math.PI * 2);
      ctx.stroke();
      this.drawGlint(e.x, e.y, 8 * pop);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // 네 갈래로 반짝이는 별
  private drawGlint(x: number, y: number, s: number) {
    const ctx = this.ctx;
    const n = s * 0.12;
    ctx.fillStyle = 'rgba(255,250,220,0.95)';
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.lineTo(x + n, y - n);
    ctx.lineTo(x + s, y);
    ctx.lineTo(x + n, y + n);
    ctx.lineTo(x, y + s);
    ctx.lineTo(x - n, y + n);
    ctx.lineTo(x - s, y);
    ctx.lineTo(x - n, y - n);
    ctx.closePath();
    ctx.fill();
  }

  // 화면 좌표 연출: 집중선 · 컷인 띠 · 졸업 도장
  private drawGradScreen() {
    const g = this.grad;
    if (g.intro >= 0) {
      const a = g.intro - (INTRO_HIT + 0.04);
      if (a >= 0) {
        const dur = INTRO_END - (INTRO_HIT + 0.04);
        this.drawFocusLines(Math.min(1, a / 0.1, (dur - a) / 0.15));
        this.drawCutin(a, dur, '전설의 졸업생', '5콤보 발동 · 시크릿 보스 5명 졸업', GRAD_CUTIN);
      }
      return;
    }
    if (g.t < 0) return;
    if (g.t < GRAD_CUT) {
      this.drawFocusLines(Math.min(1, g.t / 0.05, (GRAD_CUT - g.t) / 0.1));
      this.drawCutin(g.t, GRAD_CUT, '졸업 선언', 'GRADUATION · 5 COMBO', GRAD_CUTIN);
    }
    const sa = g.t - GRAD_FINALE;
    if (sa >= 0 && sa < GRAD_END - GRAD_FINALE) this.drawStamp(sa, GRAD_END - GRAD_FINALE, GRAD_STAMP);
  }

  // 피날레 「해방 선언」 컷인 동안: 세상이 잿빛으로 멈추고 학생만 빛난다
  private drawFinaleFreeze(sx: number, sy: number) {
    const f = this.finale;
    if (!f || !this.finaleFrozen) return;
    const k = Math.min(1, f.cut / 0.08, (FIN_CUT - f.cut) / 0.1);
    if (k <= 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(6,10,24,0.5)';
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.restore();
    ctx.save();
    ctx.translate(this.w / 2 + sx, this.h / 2 + sy);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-this.cam.x, -this.cam.y);
    ctx.globalAlpha = k;
    ctx.globalCompositeOperation = 'lighter';
    const s = 180;
    ctx.drawImage(glow('rgba(120,200,255,0.5)'), this.player.x - s / 2, this.player.y - 14 - s / 2, s, s);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    this.drawPlayer();
    ctx.restore();
  }

  private drawFinaleScreen() {
    const f = this.finale;
    if (!f) return;
    if (this.finaleFrozen) {
      this.drawFocusLines(Math.min(1, f.cut / 0.06, (FIN_CUT - f.cut) / 0.12));
      this.drawCutin(f.cut, FIN_CUT, '해방 선언', 'AI는 3분 컷, 나는 9시간 컷 · 내 손으로 끝냈다!', FINALE_CUTIN);
    }
    const sa = f.after - FIN_STAMP;
    if (f.after >= 0 && sa >= 0 && sa < FIN_STAMP_DUR) this.drawStamp(sa, FIN_STAMP_DUR, FINALE_STAMP);
  }

  // 기침 구름: 피어오르는 동안은 점선으로 예고, 다 피어오르면 짙어진다
  private drawClouds() {
    const ctx = this.ctx;
    for (const c of this.clouds) {
      const age = c.max - c.life;
      const grow = Math.min(1, age / 0.6);
      const fade = Math.min(1, c.life / 0.8);
      const armed = age >= 0.6;
      const seed = Math.floor(c.seed);
      for (let i = 0; i < 7; i++) {
        const a = hash2(seed, i) * Math.PI * 2 + this.clock * 0.3 * (i % 2 ? 1 : -1);
        const d = c.r * 0.45 * hash2(i, seed);
        const rr = c.r * (0.42 + hash2(i + 3, seed) * 0.25) * (0.5 + grow * 0.5);
        ctx.globalAlpha = (armed ? 0.4 : 0.2) * fade;
        ctx.fillStyle = i % 2 ? '#a8e07a' : '#6aa84a';
        ctx.beginPath();
        ctx.arc(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.7, rr, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!armed) {
        ctx.globalAlpha = 0.85 * fade;
        ctx.strokeStyle = '#a8e07a';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.globalAlpha = 1;
  }

  // 아날로그 시계: 학생 둘레에 시계판이 떠오르고 빨간 초침이 한 바퀴 돈다
  private drawWatchSweep() {
    const w = this.watchSweep;
    if (!w) return;
    const ctx = this.ctx;
    const p = this.player;
    const cx = p.x;
    const cy = p.y - 6;
    const k = Math.min(1, w.t / w.dur);
    const fade = w.t <= w.dur ? Math.min(1, w.t / 0.08) : Math.max(0, 1 - (w.t - w.dur) / WATCH_FADE);
    if (fade <= 0) return;
    const swept = k * Math.PI * 2;
    const hand = w.a0 + swept;
    ctx.save();
    ctx.globalAlpha = fade;
    // 시계판과 눈금 (3 · 6 · 9 · 12시는 길게)
    ctx.fillStyle = 'rgba(255,246,220,0.08)';
    ctx.beginPath();
    ctx.arc(cx, cy, w.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,192,112,0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,0.85)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const l = i % 3 === 0 ? 16 : 8;
      ctx.lineWidth = i % 3 === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (w.r - l), cy + Math.sin(a) * (w.r - l));
      ctx.lineTo(cx + Math.cos(a) * (w.r - 2), cy + Math.sin(a) * (w.r - 2));
      ctx.stroke();
    }
    // 초침이 지나간 자리: 레이더처럼 옅어지는 부채꼴
    ctx.globalCompositeOperation = 'lighter';
    const trail = Math.min(swept, 1.6);
    const steps = 8;
    for (let i = 0; i < steps; i++) {
      const a1 = hand - (trail * i) / steps;
      const a0 = hand - (trail * (i + 1)) / steps;
      if (a1 <= a0) continue;
      ctx.fillStyle = `rgba(255,214,120,${0.24 * (1 - i / steps)})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, w.r, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // 빨간 초침과 가운데 축
    ctx.strokeStyle = '#2a1e24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(hand) * 14, cy - Math.sin(hand) * 14);
    ctx.lineTo(cx + Math.cos(hand) * (w.r - 4), cy + Math.sin(hand) * (w.r - 4));
    ctx.stroke();
    ctx.strokeStyle = '#ff4a4a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#2a1e24';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c070';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 보리차 한 모금: 학생이 보온병을 들어 기울인다
  private drawTeaSip() {
    if (this.teaT <= 0 || !this.running) return;
    const ic = iconCanvas('trophy-tea');
    if (!ic) return;
    const ctx = this.ctx;
    const p = this.player;
    const a = Math.max(0, Math.min(1, this.teaT / 0.15, (0.7 - this.teaT) / 0.08));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(Math.round(p.x + 13 * p.facing), Math.round(p.y - 16));
    ctx.rotate(-0.55 * p.facing);
    const w = ic.width * 0.6;
    const h = ic.height * 0.6;
    ctx.drawImage(ic, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  // 시험지 폭풍: 금빛 고리를 따라 시험지가 빙글빙글 돌며 퍼져 나간다
  private drawPaperRing() {
    const ring = this.paperRing;
    if (!ring) return;
    const ctx = this.ctx;
    const k = Math.min(1, ring.t / ring.dur);
    const r = ring.R * (1 - Math.pow(1 - k, 2));
    const fade = 1 - Math.max(0, (k - 0.75) / 0.25);
    const TAU = Math.PI * 2;
    // 폭풍이 지나간 안쪽에 따뜻한 빛이 옅게 남고, 앞머리는 두껍게 빛난다
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade;
    const wash = ctx.createRadialGradient(ring.x, ring.y, Math.max(0, r - 170), ring.x, ring.y, r);
    wash.addColorStop(0, 'rgba(255,214,90,0)');
    wash.addColorStop(0.75, 'rgba(255,214,90,0.08)');
    wash.addColorStop(1, 'rgba(255,236,170,0.26)');
    ctx.fillStyle = wash;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, r, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, r, 0, TAU);
    ctx.strokeStyle = 'rgba(255,214,90,0.32)';
    ctx.lineWidth = 36;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,225,0.8)';
    ctx.lineWidth = 5;
    ctx.stroke();
    // 앞머리를 앞서가는 잔물결
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, r + 26 + Math.sin(ring.t * 30) * 4, 0, TAU);
    ctx.strokeStyle = 'rgba(255,214,90,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    // 시험지: 앞머리를 타고 팔랑이는 것과 뒤따라 흩날리는 것 두 겹
    for (const layer of [1, 0]) {
      const rr0 = layer ? r : r * 0.84;
      const n = Math.min(layer ? 90 : 50, Math.max(layer ? 20 : 10, Math.floor(rr0 / (layer ? 9 : 16))));
      const sz = layer ? 1 : 0.7;
      ctx.globalAlpha = fade * (layer ? 1 : 0.55);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + ring.t * (layer ? 1.6 : 1.1) + hash2(i, 3 + layer) * 0.2;
        const rr = rr0 + (hash2(i, 7 + layer) - 0.5) * 36;
        const flip = Math.abs(Math.cos(ring.t * 11 + i * 1.7)) * 0.75 + 0.25;
        ctx.save();
        ctx.translate(ring.x + Math.cos(a) * rr, ring.y + Math.sin(a) * rr);
        ctx.rotate(a + ring.t * 7 + i);
        ctx.scale(sz, sz * flip);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-7, -9, 14, 18);
        ctx.fillStyle = i % 5 === 0 ? '#ffe9a0' : '#f6f2e4';
        ctx.fillRect(-6, -8, 12, 16);
        ctx.fillStyle = '#9ab0d8';
        ctx.fillRect(-4, -4, 8, 1);
        ctx.fillRect(-4, -1, 8, 1);
        ctx.fillRect(-4, 2, 5, 1);
        if (i % 3 === 0) {
          // 채점 동그라미
          ctx.strokeStyle = '#ff2a3d';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(2, -3, 3, 0, TAU);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    // 해방 선언: 다섯 전리품이 꼬리를 끌며 폭풍을 타고 돈다
    if (this.story) {
      const n = STORY_LOOT.length;
      for (let i = 0; i < n; i++) {
        const id = STORY_LOOT[i];
        const ic = iconCanvas(`trophy-${id}`);
        if (!ic) continue;
        const a0 = -Math.PI / 2 + (i / n) * TAU + ring.t * 2.4;
        for (let j = 4; j >= 1; j--) {
          const a = a0 - j * 0.07;
          const rj = r * (1 - j * 0.015);
          ctx.globalAlpha = fade * (0.42 - j * 0.09);
          const s = 1 - j * 0.1;
          ctx.drawImage(ic, Math.round(ring.x + Math.cos(a) * rj - (ic.width * s) / 2), Math.round(ring.y + Math.sin(a) * rj - (ic.height * s) / 2), ic.width * s, ic.height * s);
        }
        ctx.globalAlpha = fade;
        const x = ring.x + Math.cos(a0) * r;
        const y = ring.y + Math.sin(a0) * r;
        const gs = 72;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(glow(hexA(TROPHIES[id].color, 0.9)), x - gs / 2, y - gs / 2, gs, gs);
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(ic, Math.round(x - ic.width / 2), Math.round(y - ic.height / 2));
      }
    }
    ctx.globalAlpha = 1;
  }

  // 자유 시간의 해방 선언: 학생 머리 위에서 시험 종료 종이 땡땡 흔들리고 소리 물결이 퍼진다
  private drawLibBell() {
    const b = this.libBell;
    if (!b) return;
    const ic = iconCanvas('liberation');
    if (!ic) return;
    const ctx = this.ctx;
    const p = this.player;
    const t = b.t;
    const pop = t < 0.14 ? 0.4 + (t / 0.14) * 0.9 : t < 0.24 ? 1.3 - ((t - 0.14) / 0.1) * 0.3 : 1;
    const fade = Math.min(1, (LIB_BELL_DUR - t) / 0.25);
    const swing = Math.sin(t * 15) * 0.55 * Math.max(0, 1 - t / LIB_BELL_DUR);
    const bx = p.x;
    const by = p.y - 104;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    // 소리 물결: 양옆으로 ( ( (  ) ) ) 가 퍼진다
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ffe9a0';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = (t * 2.4 + i / 3) % 1;
      const rr = 26 + ph * 54;
      ctx.globalAlpha = Math.max(0, fade) * (1 - ph) * 0.9;
      for (const side of [0, Math.PI]) {
        ctx.beginPath();
        ctx.arc(bx, by + 8, rr, side - 0.55, side + 0.55);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = Math.max(0, fade) * 0.8;
    const gs = 120;
    ctx.drawImage(glow('rgba(255,210,80,0.7)'), bx - gs / 2, by + 8 - gs / 2, gs, gs);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.max(0, fade);
    // 종: 꼭지를 축으로 흔들린다
    ctx.translate(Math.round(bx), Math.round(by - ic.height * 0.4));
    ctx.rotate(swing);
    ctx.scale(pop * 1.2, pop * 1.2);
    ctx.drawImage(ic, -ic.width / 2, 0);
    ctx.restore();
  }

  // 전리품 합체 동안 세상이 어두워진다 (시험지 폭풍이 퍼지면 다시 밝아진다)
  private fuseDark() {
    const f = this.finale;
    if (!f) return 0;
    if (f.after >= 0) return Math.max(0, 0.5 * (1 - f.after / 0.35));
    return 0.5 * Math.min(1, Math.max(0, (f.t - (FUSE_POP - 0.35)) / 0.4));
  }

  // 피날레: 수험표가 날아오고, 다섯 전리품이 모여 시험 종료 종(해방 선언)이 된다
  private drawFinaleFuse() {
    const f = this.finale;
    if (!f) return;
    const ctx = this.ctx;
    const p = this.player;
    const t = f.t;
    const c01 = (v: number) => Math.min(1, Math.max(0, v));
    const fd = this.fuseDark();
    if (fd > 0) {
      // 어둠 속에서 학생만 밝게 다시 그린다
      ctx.save();
      ctx.globalAlpha = Math.min(1, fd * 2);
      ctx.globalCompositeOperation = 'lighter';
      const s = 170;
      ctx.drawImage(glow('rgba(140,200,255,0.45)'), p.x - s / 2, p.y - 14 - s / 2, s, s);
      ctx.restore();
      this.drawPlayer();
    }
    // 1) 수험표가 날아온다
    if (t >= FIN_TICKET0 && t < FIN_TICKET) {
      const ic = iconCanvas('trophy-ticket');
      if (ic) {
        const [x, y] = this.ticketFlight(t);
        const s = 70;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(glow('rgba(140,190,255,0.9)'), x - s / 2, y - s / 2, s, s);
        ctx.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t * 14) * 0.25);
        ctx.drawImage(ic, -ic.width / 2, -ic.height / 2);
        ctx.restore();
      }
    }
    const cx = p.x;
    const cy = p.y + 6;
    // 2) 다섯 전리품: 차례로 나타나 별을 그리고, 빙글빙글 모여든다
    if (t >= FUSE_POP && t < FUSE_HIT) {
      const n = STORY_LOOT.length;
      const conv = c01((t - FUSE_CONV) / (FUSE_HIT - FUSE_CONV));
      const rad = 92 * (1 - conv * conv);
      const rot = conv * conv * 4.5;
      const pts = STORY_LOOT.map((_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / n + rot;
        return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad] as const;
      });
      const popOf = (i: number) => c01((t - FUSE_POP - i * FUSE_GAP) / 0.18);
      ctx.globalCompositeOperation = 'lighter';
      const draw = c01((t - FUSE_STAR) / 0.34);
      if (draw > 0) {
        const order = [0, 2, 4, 1, 3, 0];
        const segs = draw * 5;
        for (const [lw, al] of [
          [9, 0.2],
          [2.5, 1],
        ] as const) {
          ctx.strokeStyle = `rgba(150,210,255,${al})`;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let j = 0; j < 5; j++) {
            const q = Math.min(1, segs - j);
            if (q <= 0) break;
            const [ax, ay] = pts[order[j]];
            const [bx, by] = pts[order[j + 1]];
            ctx.lineTo(ax + (bx - ax) * q, ay + (by - ay) * q);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = `rgba(255,214,110,${0.6 * draw})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < n; i++) {
        const pop = popOf(i);
        if (pop <= 0) continue;
        const s = 84 * pop * (1 - conv * 0.4);
        ctx.drawImage(glow(hexA(TROPHIES[STORY_LOOT[i]].color, 0.95)), pts[i][0] - s / 2, pts[i][1] - s / 2, s, s);
      }
      ctx.globalCompositeOperation = 'source-over';
      // 이름표는 화면에서 10px 아래로 작아지지 않게
      ctx.font = `${Math.max(11, Math.round(10 / this.scale))}px Galmuri, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineJoin = 'round';
      for (let i = 0; i < n; i++) {
        const pop = popOf(i);
        if (pop <= 0) continue;
        const ic = iconCanvas(`trophy-${STORY_LOOT[i]}`);
        if (!ic) continue;
        const k = (pop < 1 ? pop * (1 + Math.sin(pop * Math.PI) * 0.45) : 1) * (1 - conv * 0.6);
        ctx.drawImage(ic, Math.round(pts[i][0] - (ic.width * k) / 2), Math.round(pts[i][1] - (ic.height * k) / 2), ic.width * k, ic.height * k);
        // 이름표: 모여들기 시작하면 사라진다
        const la = pop * (1 - c01(conv * 4));
        if (la <= 0) continue;
        ctx.globalAlpha = la;
        const ty = pts[i][1] + (ic.height * k) / 2 + 3;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#140a20';
        ctx.strokeText(TROPHIES[STORY_LOOT[i]].name, pts[i][0], ty);
        ctx.fillStyle = '#fff4d8';
        ctx.fillText(TROPHIES[STORY_LOOT[i]].name, pts[i][0], ty);
        ctx.globalAlpha = 1;
      }
    }
    // 3) 합체한 시험 종료 종: 머리 위에서 빛나다가, 시험지 폭풍이 퍼지는 동안 댕댕 울린다
    const bellIn = c01((t - (FUSE_CONV + 0.15)) / (FUSE_HIT - FUSE_CONV - 0.15));
    const bellOn = bellIn > 0 && (f.after < 0 || f.after < 1.4);
    if (bellOn) {
      const ic = iconCanvas('liberation');
      if (ic) {
        const by = p.y - 58 - 90 * (1 - bellIn * bellIn);
        const fade = f.after < 0 ? Math.min(1, bellIn * 2) : c01((1.4 - f.after) / 0.3);
        const swing = f.after >= 0 ? Math.sin(f.after * 18) * 0.35 * (1 - f.after / 1.4) : 0;
        const pulse = t >= FUSE_HIT ? 1 + Math.sin(this.clock * 8) * 0.06 : bellIn;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.globalCompositeOperation = 'lighter';
        const s = 130 * pulse;
        ctx.drawImage(glow('rgba(255,214,90,0.85)'), cx - s / 2, by - s / 2, s, s);
        ctx.globalCompositeOperation = 'source-over';
        ctx.translate(cx, by - ic.height * 0.8);
        ctx.rotate(swing);
        const k = 1.6 * pulse;
        ctx.drawImage(ic, -(ic.width * k) / 2, 0, ic.width * k, ic.height * k);
        ctx.restore();
      }
    }
  }

  // 만화 집중선
  private drawFocusLines(k: number) {
    if (k <= 0) return;
    const ctx = this.ctx;
    const cx = this.w / 2;
    const cy = this.h / 2;
    const r0 = Math.min(this.w, this.h) * 0.36;
    const r1 = Math.hypot(this.w, this.h) * 0.6;
    const seed = Math.floor(this.clock * 20);
    ctx.fillStyle = `rgba(255,248,225,${0.2 * k})`;
    ctx.beginPath();
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2 + hash2(i, seed) * 0.07;
      const ra = r0 * (1 + hash2(i + 101, seed) * 0.6);
      const wd = 0.004 + hash2(i + 7, seed) * 0.011;
      ctx.moveTo(cx + Math.cos(a) * ra, cy + Math.sin(a) * ra);
      ctx.lineTo(cx + Math.cos(a - wd) * r1, cy + Math.sin(a - wd) * r1);
      ctx.lineTo(cx + Math.cos(a + wd) * r1, cy + Math.sin(a + wd) * r1);
      ctx.closePath();
    }
    ctx.fill();
  }

  // 컷인: 비스듬한 띠가 휙 들어와 학사모 쓴 학생과 기술 이름을 보여 주고 빠진다
  private drawCutin(age: number, dur: number, title: string, sub: string, look: CutinLook) {
    const spr = this.heroSprite;
    if (!spr) return;
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const inT = 0.12;
    const outT = 0.12;
    const enter = 1 - Math.pow(1 - Math.min(1, age / inT), 3);
    const exit = age > dur - outT ? Math.pow(Math.min(1, (age - (dur - outT)) / outT), 2) : 0;
    const ox = (1 - enter) * -w * 1.25 + exit * w * 1.25;
    const bh = Math.max(96, Math.min(176, Math.min(w, h) * 0.3));
    const bw = Math.hypot(w, h) * 1.3;
    ctx.save();
    ctx.translate(w / 2 + ox, h * 0.5);
    ctx.rotate(-0.1);
    const bg = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
    bg.addColorStop(0, look.bg[0]);
    bg.addColorStop(0.5, look.bg[1]);
    bg.addColorStop(1, look.bg[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-bw / 2, -bh / 2 - 7, bw, 5);
    ctx.fillRect(-bw / 2, bh / 2 + 2, bw, 5);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(-bw / 2, -bh / 2 - 2, bw, 2);
    ctx.fillRect(-bw / 2, bh / 2, bw, 2);
    // 속도선
    ctx.save();
    ctx.beginPath();
    ctx.rect(-bw / 2, -bh / 2, bw, bh);
    ctx.clip();
    for (let i = 0; i < 18; i++) {
      const y = -bh / 2 + hash2(i, 7) * bh;
      const len = 60 + hash2(i, 3) * 260;
      const sp = 1600 + hash2(i, 5) * 1400;
      const x = ((((hash2(i, 11) * bw - age * sp) % bw) + bw) % bw) - bw / 2;
      ctx.fillStyle = `rgba(255,230,160,${0.08 + hash2(i, 9) * 0.2})`;
      ctx.fillRect(x, y, len, i % 3 ? 2 : 3);
    }
    ctx.restore();
    // 큰 초상: 학사모를 쓴 학생 (띠 아래로는 잘린다)
    const k = (bh * 1.5) / spr.h;
    const pw = spr.w * k;
    const ph = spr.h * k;
    const pcx = -w / 2 + pw * 0.5 + 8 + bh * 0.16 - (1 - Math.min(1, age / 0.2)) * 40;
    const footY = bh / 2 + ph * 0.24;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-bw / 2, -bh * 3, bw, bh * 3 + bh / 2);
    ctx.clip();
    const fr = spr.frames[1] ?? spr.frames[0];
    const sil = this.goldSilhouette(spr.white[1] ?? spr.white[0]);
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      ctx.drawImage(sil, pcx - pw / 2 + dx * k, footY - ph + dy * k, pw, ph);
    }
    ctx.drawImage(fr, pcx - pw / 2, footY - ph, pw, ph);
    if (look.cap) {
      const cap = gradCap();
      ctx.drawImage(cap, pcx - (cap.width * k) / 2, footY - ph + (3 + CAP_OY) * k, cap.width * k, cap.height * k);
    }
    ctx.restore();
    // 기술 이름
    const textL = pcx + pw * 0.5 + 8;
    const textR = w / 2 - 16;
    const tx = (textL + textR) / 2 + (1 - Math.min(1, Math.max(0, (age - 0.03) / 0.14))) * 160;
    const fs = this.fitFont(title, Math.round(bh * 0.36), 16, textR - textL);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.save();
    ctx.translate(tx, -bh * 0.1);
    ctx.transform(1, 0, -0.18, 1, 0, 0);
    ctx.lineWidth = Math.max(5, fs * 0.18);
    ctx.strokeStyle = '#140a20';
    ctx.strokeText(title, 0, 0);
    ctx.fillStyle = '#ff4a6a';
    ctx.fillText(title, 3, 3);
    const tg = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2);
    tg.addColorStop(0, '#fffbe0');
    tg.addColorStop(0.5, '#ffd23f');
    tg.addColorStop(1, '#f08a1a');
    ctx.fillStyle = tg;
    ctx.fillText(title, 0, 0);
    ctx.restore();
    this.fitFont(sub, Math.round(bh * 0.11), 9, textR - textL);
    ctx.fillStyle = 'rgba(255,244,220,0.9)';
    ctx.fillText(sub, tx, bh * 0.2);
    const n = look.icons.length;
    if (look.result) {
      // 합체식: 전리품 + 전리품 + … = 결과 (차례로 튀어나오고 결과는 크게 빛난다)
      let isz = Math.round(bh * 0.2);
      const signW = 0.55;
      const resW = 1.4;
      const total = (n + (n - 1) * signW + signW + resW) * isz;
      isz = Math.floor(isz * Math.min(1, (textR - textL) / total));
      let x = tx - ((n + n * signW + resW) * isz) / 2;
      const y = bh * 0.38;
      ctx.font = `${Math.round(isz * 0.8)}px Galmuri, monospace`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#140a20';
      for (let i = 0; i <= n; i++) {
        const last = i === n;
        const id = last ? look.result : look.icons[i];
        const at = 0.1 + i * 0.05 + (last ? 0.08 : 0);
        const pop = Math.min(1, Math.max(0, (age - at) / 0.1));
        const sz = isz * (last ? resW : 1);
        if (pop > 0) {
          const ic = iconCanvas(id);
          const s2 = sz * (last ? 1 + (1 - pop) * 0.6 : pop);
          if (last) {
            ctx.save();
            ctx.globalAlpha = pop;
            ctx.globalCompositeOperation = 'lighter';
            const gs = sz * 2.6;
            ctx.drawImage(glow('rgba(255,210,80,0.85)'), x + sz / 2 - gs / 2, y - gs / 2, gs, gs);
            ctx.restore();
          }
          if (ic) ctx.drawImage(ic, x + sz / 2 - s2 / 2, y - s2 / 2, s2, s2);
        }
        x += sz;
        if (!last) {
          const sp = Math.min(1, Math.max(0, (age - at - 0.03) / 0.08));
          if (sp > 0) {
            const sign = i === n - 1 ? '=' : '+';
            ctx.globalAlpha = sp;
            ctx.strokeText(sign, x + (isz * signW) / 2, y + 1);
            ctx.fillStyle = i === n - 1 ? '#ffffff' : '#ffd23f';
            ctx.fillText(sign, x + (isz * signW) / 2, y + 1);
            ctx.globalAlpha = 1;
          }
          x += isz * signW;
        }
      }
    } else {
      // 아래 줄 아이콘 (졸업 선언: 다섯 족보)
      const isz = Math.round(bh * 0.15);
      const gap = isz + 6;
      for (let i = 0; i < n; i++) {
        const ic = iconCanvas(look.icons[i]);
        if (!ic) continue;
        const pop = Math.min(1, Math.max(0, (age - 0.1 - i * 0.04) / 0.1));
        if (pop <= 0) continue;
        const s2 = isz * pop;
        ctx.drawImage(ic, tx + (i - (n - 1) / 2) * gap - s2 / 2, bh * 0.36 - s2 / 2, s2, s2);
      }
    }
    ctx.restore();
  }

  private goldSilhouette(src: HTMLCanvasElement) {
    const hit = this.goldHero.get(src);
    if (hit) return hit;
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext('2d')!;
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = '#ffd23f';
    x.fillRect(0, 0, c.width, c.height);
    this.goldHero.set(src, c);
    return c;
  }

  // 「졸업」 도장: 크게 떨어져 쾅 찍힌다
  private drawStamp(a: number, dur: number, look: StampLook) {
    const ctx = this.ctx;
    const s = Math.max(100, Math.min(176, Math.min(this.w, this.h) * 0.28));
    const inT = 0.1;
    const sc = a < inT ? 2.4 - 1.4 * Math.pow(a / inT, 2) : 1 + 0.08 * Math.exp(-(a - inT) * 18) * Math.cos((a - inT) * 40);
    const alpha = a < inT ? a / inT : Math.min(1, (dur - a) / 0.3);
    if (alpha <= 0) return;
    ctx.save();
    ctx.translate(this.w / 2, this.h * 0.36);
    if (a >= inT && a < inT + 0.3) {
      // 찍히는 순간 퍼지는 충격선
      const q = (a - inT) / 0.3;
      ctx.strokeStyle = `rgba(255,90,90,${0.85 * (1 - q)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + 0.2;
        const r0 = s * (0.66 + q * 0.5);
        const r1 = r0 + s * 0.2 * (1 - q);
        ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
        ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      }
      ctx.stroke();
    }
    ctx.rotate(-0.16);
    ctx.scale(sc, sc);
    ctx.globalAlpha = alpha * 0.95;
    const half = s / 2;
    const rad = s * 0.1;
    const rr = (x0: number, y0: number, w0: number, h0: number, r0: number) => {
      ctx.beginPath();
      ctx.moveTo(x0 + r0, y0);
      ctx.arcTo(x0 + w0, y0, x0 + w0, y0 + h0, r0);
      ctx.arcTo(x0 + w0, y0 + h0, x0, y0 + h0, r0);
      ctx.arcTo(x0, y0 + h0, x0, y0, r0);
      ctx.arcTo(x0, y0, x0 + w0, y0, r0);
      ctx.closePath();
    };
    ctx.fillStyle = 'rgba(20,0,8,0.45)';
    rr(-half + 5, -half + 6, s, s, rad);
    ctx.fill();
    ctx.fillStyle = '#d6283c';
    rr(-half, -half, s, s, rad);
    ctx.fill();
    ctx.strokeStyle = '#fff1e4';
    ctx.lineWidth = Math.max(2, s * 0.025);
    rr(-half + s * 0.07, -half + s * 0.07, s * 0.86, s * 0.86, rad * 0.6);
    ctx.stroke();
    ctx.fillStyle = '#fff1e4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${Math.round(s * 0.36)}px Galmuri, monospace`;
    ctx.fillText(look.main, 0, s * 0.04);
    ctx.font = `${Math.round(s * 0.1)}px Galmuri, monospace`;
    ctx.fillText(look.top, 0, -s * 0.27);
    ctx.fillText(look.bottom, 0, s * 0.3);
    // 인주가 덜 묻은 자국
    ctx.fillStyle = 'rgba(255,241,228,0.22)';
    for (let i = 0; i < 16; i++) {
      const x = (hash2(i, 3) - 0.5) * s * 0.9;
      const y = (hash2(i, 9) - 0.5) * s * 0.9;
      ctx.beginPath();
      ctx.arc(x, y, 1 + hash2(i, 5) * s * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 손에 잠깐 쥔 필기구: 샤프 · 레이저 포인터 · 수정테이프
  private drawHeldTools() {
    if (!this.running) return;
    const ctx = this.ctx;
    const p = this.player;
    const { pen, laser, tape } = this.tools;
    const hold = (ang: number, reach: number, t: number, max: number, draw: (click: number) => void) => {
      if (t <= 0) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, t / 0.08) * Math.min(1, (max - t) / 0.04 + 0.4);
      ctx.translate(Math.round(p.x + Math.cos(ang) * reach), Math.round(p.y - 8 + Math.sin(ang) * reach));
      ctx.rotate(ang);
      if (Math.cos(ang) < 0) ctx.scale(1, -1);
      draw(max - t);
      ctx.restore();
    };
    // 샤프: 딸깍 누르며 발사
    hold(pen.ang, 12, pen.t, 0.28, (age) => {
      const gold = this.evolved.has('wand');
      const click = age < 0.07 ? 2 : 0;
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-13 + click, -4, 27, 8);
      ctx.fillStyle = '#e8ecf4';
      ctx.fillRect(-12 + click, -3, 3, 6);
      ctx.fillStyle = gold ? '#e8b020' : '#3a7ad8';
      ctx.fillRect(-9, -3, 15, 6);
      ctx.fillStyle = gold ? '#a87810' : '#24509a';
      ctx.fillRect(-1, -3, 6, 6);
      ctx.fillStyle = '#c8ccd8';
      ctx.fillRect(-8, -5, 8, 2);
      ctx.fillRect(6, -2, 5, 4);
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(11, -1, 3, 2);
      if (age < 0.08) {
        const g = glow(gold ? 'rgba(255,220,120,0.9)' : 'rgba(200,220,255,0.9)');
        ctx.drawImage(g, 4, -10, 20, 20);
      }
    });
    // 레이저 포인터: 끝에서 빨간 불빛
    hold(laser.ang, 14, laser.t, 0.4, () => {
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-12, -4, 26, 8);
      ctx.fillStyle = '#b8c0d0';
      ctx.fillRect(-11, -3, 20, 6);
      ctx.fillStyle = '#e8eef8';
      ctx.fillRect(-11, -3, 20, 2);
      ctx.fillStyle = '#e0303a';
      ctx.fillRect(-4, -4, 4, 2);
      ctx.fillStyle = '#5a6070';
      ctx.fillRect(9, -2, 4, 4);
      const g = glow('rgba(255,40,60,0.95)');
      ctx.drawImage(g, 4, -10, 20, 20);
    });
    // 수정테이프: 디스펜서가 빙글 돌며 테이프를 뿌린다
    hold(tape.ang + (0.45 - tape.t) * 14, 18, tape.t, 0.45, () => {
      ctx.fillStyle = '#1a1424';
      ctx.fillRect(-10, -7, 20, 14);
      ctx.fillStyle = this.evolved.has('frost') ? '#e8f4ff' : '#4aa0f0';
      ctx.fillRect(-9, -6, 18, 12);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-2, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9ac8f0';
      ctx.fillRect(-3, -1, 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(9, -1, 6, 3);
    });
  }

  // 프로젝터 본체 (밝게 보이도록 조명 위에 그린다)
  private drawProjectorDevice() {
    if (!this.projOn || !this.running) return;
    const ctx = this.ctx;
    const g = this.projectorGeo();
    ctx.save();
    ctx.translate(Math.round(g.dx), Math.round(g.dy));
    ctx.rotate(g.ang);
    if (g.ca < 0) ctx.scale(1, -1);
    // 다리
    ctx.fillStyle = '#1a1424';
    ctx.fillRect(-11, 7, 4, 4);
    ctx.fillRect(5, 7, 4, 4);
    // 몸체
    ctx.fillRect(-14, -10, 26, 19);
    ctx.fillStyle = '#4a5064';
    ctx.fillRect(-13, -9, 24, 17);
    ctx.fillStyle = '#6e7690';
    ctx.fillRect(-13, -9, 24, 5);
    ctx.fillStyle = '#2a2e3a';
    ctx.fillRect(-10, 0, 10, 2);
    ctx.fillRect(-10, 4, 10, 2);
    // 전원 표시등
    ctx.fillStyle = Math.floor(this.clock * 2) % 2 ? '#ff4a5a' : '#7a2030';
    ctx.fillRect(-11, -7, 3, 2);
    // 렌즈 통
    ctx.fillStyle = '#1a1424';
    ctx.fillRect(10, -7, 7, 14);
    ctx.fillStyle = '#8a90a4';
    ctx.fillRect(11, -6, 5, 12);
    // 렌즈
    ctx.fillStyle = '#1a1424';
    ctx.beginPath();
    ctx.arc(16, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8f2ff';
    ctx.beginPath();
    ctx.arc(16, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, -3, 2, 2);
    ctx.restore();
  }

  private drawGlows() {
    const ctx = this.ctx;
    this.drawProjector();
    const ghost = this.synergies.has('ghostfire');
    for (const pr of this.projectiles) {
      if (pr.kind === 'axe' || pr.kind === 'pencil') continue;
      const g = glow(
        pr.kind === 'cash'
          ? 'rgba(255,200,80,0.45)'
          : pr.kind === 'cross'
          ? 'rgba(220,230,255,0.16)'
          : pr.kind === 'ice'
            ? 'rgba(160,210,255,0.4)'
            : pr.kind === 'bubble'
              ? 'rgba(200,225,255,0.45)'
              : pr.kind === 'wisp'
              ? ghost
                ? 'rgba(200,255,60,0.75)'
                : pr.evo
                  ? 'rgba(255,130,200,0.7)'
                  : 'rgba(255,225,90,0.7)'
              : pr.evo
                ? 'rgba(255,220,120,0.8)'
                : 'rgba(150,180,235,0.6)',
      );
      const s = pr.r * (pr.kind === 'cross' ? 2.6 : pr.kind === 'ice' ? 3.5 : pr.kind === 'wisp' ? 5 : 4.5);
      ctx.drawImage(g, pr.x - s / 2, pr.y - s / 2, s, s);
    }
    for (const z of this.zones) {
      if (z.kind === 'chalk') continue;
      const a = Math.min(1, z.life / 0.4);
      const flick = 0.95 + Math.sin(this.clock * 10 + z.x) * 0.05;
      ctx.globalAlpha = a * 0.3;
      const g = glow(z.evo ? 'rgba(255,90,190,0.7)' : 'rgba(230,255,60,0.6)');
      const s = z.r * 2.4 * flick;
      ctx.drawImage(g, z.x - s / 2, z.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    for (const pk of this.pickups) {
      if (pk.kind === 'trophy') {
        const g = glow('rgba(190,90,255,0.8)');
        const s = 120 + Math.sin(this.clock * 6) * 16;
        ctx.drawImage(g, pk.x - s / 2, pk.y - s / 2, s, s);
      } else if (pk.kind === 'chest') {
        const g = glow('rgba(255,210,90,0.7)');
        const s = 110 + Math.sin(this.clock * 4) * 10;
        ctx.drawImage(g, pk.x - s / 2, pk.y - s / 2, s, s);
      } else if (pk.kind === 'gem' && pk.value >= 3) {
        const g = glow(pk.value >= 20 ? 'rgba(255,80,110,0.6)' : 'rgba(80,255,120,0.5)');
        ctx.drawImage(g, pk.x - 14, pk.y - 14, 28, 28);
      }
    }
    for (const e of this.enemies) {
      if (e.elite) {
        const g = glow('rgba(255,200,60,0.45)');
        const s = e.r * 4.5;
        ctx.drawImage(g, e.x - s / 2, e.y - s / 2, s, s);
      }
      if (e.kind === 'reaper') {
        const g = glow(
          e.phantom
            ? 'rgba(255,210,90,0.55)'
            : e.rage
              ? 'rgba(255,60,60,0.7)'
              : isVillain(e.tier)
                ? 'rgba(80,170,255,0.55)'
                : isSecret(e.tier)
                  ? 'rgba(190,80,255,0.6)'
                  : 'rgba(255,30,60,0.55)',
        );
        const s = 200 + Math.sin(this.clock * 5) * 20;
        // 피날레의 빌런 총집합은 통째로 빛나고, 싸우는 보스는 얼굴이 하얗게 날아가지 않게 발밑에 빛 웅덩이를 깐다
        if (e.phantom) ctx.drawImage(g, e.x - s / 2, e.y - s / 2, s, s);
        else ctx.drawImage(g, e.x - s * 0.55, e.y + e.r * 0.7 - s * 0.3, s * 1.1, s * 0.6);
      }
    }
    for (const f of this.fx) {
      if (f.kind === 'ring') {
        const t = f.life / f.max;
        ctx.strokeStyle = `rgba(255,230,110,${t})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.player.x, this.player.y, f.r * (1 - t) + 10, 0, Math.PI * 2);
        ctx.stroke();
      } else if (f.kind === 'beam') {
        // 레이저 포인터 (각성: 빔 프로젝터)
        const t = f.life / f.max;
        const proj = f.color === BEAM_EVO;
        const ex = f.x + Math.cos(f.dir) * f.len;
        const ey = f.y + Math.sin(f.dir) * f.len;
        ctx.lineCap = 'round';
        for (const [w, col] of [
          [f.r * 2.4, proj ? `rgba(120,200,255,${t * 0.35})` : `rgba(255,30,50,${t * 0.35})`],
          [f.r * 1.1, proj ? `rgba(200,235,255,${t * 0.8})` : `rgba(255,90,100,${t * 0.85})`],
          [f.r * 0.4, `rgba(255,255,255,${t})`],
        ] as const) {
          ctx.strokeStyle = col;
          ctx.lineWidth = w * (0.6 + t * 0.4);
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
        ctx.lineCap = 'butt';
        // 레이저 포인터 끝의 빨간 점
        const dot = glow(proj ? 'rgba(160,220,255,0.9)' : 'rgba(255,40,60,0.95)');
        const ds = f.r * 4 * (0.6 + t * 0.4);
        ctx.drawImage(dot, ex - ds / 2, ey - ds / 2, ds, ds);
      } else if (f.kind === 'streak') {
        // 황금 샤프가 튕겨 나간 길
        const t = f.life / f.max;
        ctx.strokeStyle = `rgba(${f.color},${t * 0.9})`;
        ctx.lineWidth = 3 * t + 1;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(f.x + Math.cos(f.dir) * f.len, f.y + Math.sin(f.dir) * f.len);
        ctx.stroke();
      } else if (f.kind === 'wave') {
        // 헤드폰 음파: 안쪽에서 바깥으로 퍼지는 두 겹의 원
        const t = f.life / f.max;
        for (const k of [0, 0.35]) {
          const q = Math.min(1, (1 - t) * 1.3 + k);
          ctx.strokeStyle = `rgba(${f.color},${t * 0.55})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(this.player.x, this.player.y, f.r * (0.25 + 0.75 * q), 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (f.kind === 'nova') {
        const t = f.life / f.max;
        ctx.strokeStyle = `rgba(255,248,220,${t})`;
        ctx.lineWidth = 10 * t;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * (1 - t * t), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  private drawParticles(glowPass: boolean) {
    const ctx = this.ctx;
    for (const pt of this.particles) {
      if (pt.glow !== glowPass) continue;
      ctx.globalAlpha = Math.min(1, (pt.life / pt.max) * 1.5);
      if (pt.spin) {
        ctx.save();
        ctx.translate(Math.round(pt.x), Math.round(pt.y));
        ctx.rotate(pt.rot ?? 0);
        ctx.scale(1, Math.abs(Math.cos((pt.rot ?? 0) * 1.3)) * 0.8 + 0.2);
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(-pt.size / 2 - 1, -pt.size * 0.4 - 1, pt.size + 2, pt.size * 0.8 + 2);
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size / 2, -pt.size * 0.4, pt.size, pt.size * 0.8);
        ctx.restore();
        continue;
      }
      ctx.fillStyle = pt.color;
      const s = pt.size * (glowPass ? pt.life / pt.max + 0.3 : 1);
      ctx.fillRect(Math.round(pt.x - s / 2), Math.round(pt.y - s / 2), Math.ceil(s), Math.ceil(s));
    }
    ctx.globalAlpha = 1;
  }

  private drawBolts() {
    const ctx = this.ctx;
    for (const f of this.fx) {
      if (f.kind === 'chain') {
        // 연쇄 번개: 적과 적 사이를 지그재그로 잇는다
        const t = f.life / f.max;
        const ca = Math.cos(f.dir);
        const sa = Math.sin(f.dir);
        const pts: [number, number][] = [];
        for (let i = 0; i <= 6; i++) {
          const j = i === 0 || i === 6 ? 0 : (hash2(i, Math.floor(f.seed + this.clock * 30)) - 0.5) * 26;
          const d = (i / 6) * f.len;
          pts.push([f.x + ca * d - sa * j, f.y + sa * d + ca * j]);
        }
        for (const [w, col] of [
          [9, `rgba(120,100,255,${t * 0.55})`],
          [2.5, `rgba(230,240,255,${t})`],
        ] as const) {
          ctx.strokeStyle = col;
          ctx.lineWidth = w;
          ctx.beginPath();
          pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
        }
        continue;
      }
      if (f.kind !== 'bolt') continue;
      const t = f.life / f.max;
      const pts: [number, number][] = [];
      const top = f.y - 520;
      for (let i = 0; i <= 10; i++) {
        const y = top + (i / 10) * (f.y - top);
        const jitter = i === 10 ? 0 : (hash2(i, Math.floor(f.seed + this.clock * 30)) - 0.5) * 50;
        pts.push([f.x + jitter, y]);
      }
      const night = f.color === NIGHT_BOLT;
      // 각성 번개는 중간에서 한 갈래가 더 갈라진다
      const fork: [number, number][] = [];
      if (night) {
        const [fx0, fy0] = pts[4];
        for (let i = 0; i <= 5; i++) fork.push([fx0 + i * 9 + (hash2(i + 20, Math.floor(f.seed + this.clock * 30)) - 0.5) * 24, fy0 + (i / 5) * (f.y - fy0) * 0.8]);
      }
      for (const [w, col] of [
        [night ? 14 : 10, night ? `rgba(120,100,255,${t * 0.55})` : `rgba(255,200,40,${t * 0.5})`],
        [3, night ? `rgba(225,240,255,${t})` : `rgba(255,255,230,${t})`],
      ] as const) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        for (const line of night ? [pts, fork] : [pts]) {
          ctx.beginPath();
          line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
        }
      }
      const g = glow(night ? 'rgba(150,190,255,0.9)' : 'rgba(255,225,110,0.9)');
      const s = f.r * 3 * (0.6 + t);
      ctx.drawImage(g, f.x - s / 2, f.y - s / 2, s, s);
    }
  }

  private drawFireflies() {
    // 창문 빛에 떠다니는 분필 가루
    const ctx = this.ctx;
    const g = glow('rgba(255,250,225,0.55)');
    const W = this.viewW + 200;
    const H = this.viewH + 200;
    for (const f of this.fireflies) {
      const fx = this.cam.x - W / 2 + ((((f.x * W + Math.sin(this.clock * 0.3 + f.p) * 60 - this.cam.x * 0.15) % W) + W) % W);
      const fy = this.cam.y - H / 2 + ((((f.y * H + Math.cos(this.clock * 0.4 + f.p) * 40 - this.cam.y * 0.15) % H) + H) % H);
      const a = 0.35 + Math.sin(this.clock * 1.5 + f.p * 3) * 0.3;
      if (a <= 0.05) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(g, fx - 6, fy - 6, 12, 12);
    }
    ctx.globalAlpha = 1;
  }

  private drawLighting() {
    const l = this.lctx;
    const lw = this.light.width;
    const lh = this.light.height;
    const k = 1 / 3;
    // 해가 지며 점점 어두워지는 교실 (야자 시간)
    const over = this.running && this.dtime >= VICTORY_TIME;
    const baseDark = over ? Math.min(0.72, 0.62 + this.overMinutes * 0.02) : this.running ? Math.min(0.6, 0.28 + this.dtime / 1900) : 0.3;
    const bo = this.running ? this.blackout : 0;
    const darkness = baseDark + (0.93 - baseDark) * bo;
    l.globalCompositeOperation = 'source-over';
    l.clearRect(0, 0, lw, lh);
    l.fillStyle = over ? `rgba(46,6,18,${darkness})` : `rgba(14,14,38,${darkness})`;
    l.fillRect(0, 0, lw, lh);
    l.globalCompositeOperation = 'destination-out';

    // 창문으로 들어오는 햇살: 시간이 지날수록 노을처럼 옅어진다
    const sun = (over ? 0 : this.running ? Math.max(0, 1 - this.dtime / 420) : 1) * (1 - bo);
    if (sun > 0.02) {
      const skew = lh * 0.55;
      const drift = (((-this.cam.x * this.scale * k * 0.35 + this.clock * 4) % (lw + skew)) + lw + skew) % (lw + skew);
      for (let i = 0; i < 4; i++) {
        const x = ((drift + i * (lw / 3.2)) % (lw + skew)) - skew * 0.2;
        const w = (26 + (i % 2) * 22) * k * 2;
        l.fillStyle = `rgba(0,0,0,${0.28 * sun})`;
        l.beginPath();
        l.moveTo(x, 0);
        l.lineTo(x + w, 0);
        l.lineTo(x + w - skew, lh);
        l.lineTo(x - skew, lh);
        l.closePath();
        l.fill();
      }
    }

    const hole = (wx: number, wy: number, r: number, strength = 1) => {
      const [sx, sy] = this.toScreen(wx, wy);
      const rr = r * this.scale * k;
      const x = sx * k;
      const y = sy * k;
      if (x + rr < 0 || y + rr < 0 || x - rr > lw || y - rr > lh) return;
      // 미리 그려 둔 빛 원판을 늘려 찍는다 (매 프레임 그라디언트를 만들지 않아 훨씬 가볍다)
      l.globalAlpha = Math.min(1, strength);
      l.drawImage(lightDisc(), x - rr, y - rr, rr * 2, rr * 2);
    };

    if (this.running || this.ended) hole(this.player.x, this.player.y, 330 - 140 * bo);
    else hole(this.cam.x, this.cam.y, 420, 0.7);
    for (const d of this.decorItems()) {
      if (d.kind === 'lamp') hole(d.x + 18, d.y - 10, 150 + Math.sin(this.clock * 3 + d.x) * 4, 0.85);
    }
    for (const z of this.zones) hole(z.x, z.y, z.r * 2.2, 0.9);
    for (const pr of this.projectiles) if (pr.kind !== 'axe') hole(pr.x, pr.y, pr.kind === 'wisp' ? 80 : 60, 0.5);
    if (this.projOn && this.running) {
      const g = this.projectorGeo();
      hole(g.lx, g.ly, 90, 0.9);
      hole(g.lx + g.ca * g.len * 0.45, g.ly + g.sa * g.len * 0.45, 130, 0.55);
      hole(g.lx + g.ca * (g.len + g.depth * 0.5), g.ly + g.sa * (g.len + g.depth * 0.5), 170, 0.85);
    }
    for (const b of this.bombs) if (b.t >= b.dur - 0.05) hole(b.tx, b.ty, b.r * 2, 1);
    for (const f of this.fx) {
      if (f.kind === 'bolt') hole(f.x, f.y, 260 * (f.life / f.max), 1);
      if (f.kind === 'nova') hole(f.x, f.y, f.r * 1.5, f.life / f.max);
      if (f.kind === 'beam') hole(f.x + Math.cos(f.dir) * f.len * 0.5, f.y + Math.sin(f.dir) * f.len * 0.5, f.len * 0.6, (f.life / f.max) * 0.8);
    }
    for (const pk of this.pickups) if (pk.kind === 'chest' || pk.kind === 'trophy') hole(pk.x, pk.y, 90, 0.7);
    for (const e of this.enemies) if (e.kind === 'reaper') hole(e.x, e.y, 120, 0.5);
    for (const h of this.hazards) if (h.kind === 'line' && h.fired) hole(h.x, h.y, 260, 0.6);

    l.globalAlpha = 1;
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.drawImage(this.light, 0, 0, this.w, this.h);
    this.ctx.imageSmoothingEnabled = false;
  }

  private drawTexts() {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const t of this.texts) {
      const age = t.max - t.life;
      const pop = age < 0.1 ? 1 + (1 - age / 0.1) * 0.6 : 1;
      ctx.globalAlpha = Math.min(1, t.life * 4);
      ctx.font = `${Math.round(t.size * pop)}px Galmuri, monospace`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0c0910';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  // 화면 밖의 보스·족보·전리품을 가리키는 화살표
  private drawPointers() {
    for (const e of this.enemies) if (e.kind === 'reaper' && !e.dead && !e.phantom) this.edgeArrow(e.x, e.y, isVillain(e.tier) ? '#5ab0ff' : isSecret(e.tier) ? '#b06aff' : '#ff2a3d', 1);
    for (const pk of this.pickups) {
      if (pk.kind === 'chest') this.edgeArrow(pk.x, pk.y, '#ffcf4a', 0.8);
      else if (pk.kind === 'trophy') this.edgeArrow(pk.x, pk.y, '#d08aff', 0.9);
    }
  }

  private edgeArrow(wx: number, wy: number, color: string, size: number) {
    const [bx, by] = this.toScreen(wx, wy);
    if (bx > 30 && bx < this.w - 30 && by > 30 && by < this.h - 30) return;
    const a = Math.atan2(by - this.h / 2, bx - this.w / 2);
    const m = 40;
    const k = Math.min((this.w / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (this.h / 2 - m) / Math.abs(Math.sin(a) || 1e-6));
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(this.w / 2 + Math.cos(a) * k, this.h / 2 + Math.sin(a) * k);
    ctx.rotate(a);
    const pulse = size * (1 + Math.sin(this.clock * 8) * 0.15);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#0c0910';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-8, -11);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-8, 11);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  // 타이틀 화면: 등교하는 학생들
  private drawParade() {
    if (!this.paradeOn || !this.parade.length) return;
    const ctx = this.ctx;
    const gap = 62;
    const span = this.w + this.parade.length * gap + 120;
    const base = ((this.clock * 42) % span) - this.parade.length * gap;
    const y = this.h - 14;
    this.parade.forEach((spr, i) => {
      const x = Math.round(base + (this.parade.length - 1 - i) * gap);
      const frame = Math.abs(Math.floor(this.clock * 7 + i * 2)) % spr.frames.length;
      const bob = frame % 2 ? 3 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(x, y, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(spr.frames[frame], x - spr.w / 2, y - spr.h - bob + 4);
    });
  }

  // 글자가 maxW 안에 들어올 때까지 글꼴 크기를 줄인다
  private fitFont(text: string, size: number, min: number, maxW: number) {
    const ctx = this.ctx;
    let sz = size;
    ctx.font = `${sz}px Galmuri, monospace`;
    while (sz > min && ctx.measureText(text).width > maxW) {
      sz -= 1;
      ctx.font = `${sz}px Galmuri, monospace`;
    }
    return sz;
  }

  private drawBossIntro() {
    const bi = this.bossIntro;
    if (!bi) return;
    const ctx = this.ctx;
    const age = bi.max - bi.life;
    const inT = Math.min(1, age / 0.25);
    const outT = Math.min(1, bi.life / 0.3);
    const t = Math.min(inT, outT);
    const ease = 1 - Math.pow(1 - t, 3);
    const secret = isSecret(bi.tier);
    const villain = isVillain(bi.tier);
    // 작은 화면(가로 모드 폰 등)에서는 띠와 이름표를 줄인다
    const u = Math.max(0.6, Math.min(1, this.h / 640, this.w / 460));
    // 위아래 검은 띠
    const bar = 44 * u * ease;
    ctx.fillStyle = '#0c0910';
    ctx.fillRect(0, 0, this.w, bar);
    ctx.fillRect(0, this.h - bar, this.w, bar);
    if (villain) {
      this.drawWantedPoster(bi, age, bar);
      return;
    }
    // 이름표 (화면 아래쪽, 플레이어를 가리지 않게)
    const bandH = 104 * u;
    const y0 = this.h - bar - bandH - 18 * u;
    const slide = (1 - ease) * this.w;
    ctx.save();
    ctx.translate(-slide, 0);
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = villain ? '#10223e' : secret ? '#2a1640' : '#3a1016';
    ctx.fillRect(0, y0, this.w, bandH);
    ctx.fillStyle = villain ? '#5ab0ff' : secret ? '#b06aff' : '#ff3a4a';
    ctx.fillRect(0, y0, this.w, 4);
    ctx.fillRect(0, y0 + bandH - 4, this.w, 4);
    ctx.globalAlpha = 1;
    // 듀오는 둘을 나란히
    const sprs = bi.duo ? [bossSprite(bi.tier + 1), bossSprite(bi.tier)] : [bossSprite(bi.tier)];
    const k = Math.min(1, (bandH - 8) / Math.max(...sprs.map((sp) => sp.h)));
    const gap = 6;
    const sprW = sprs.reduce((a, sp) => a + sp.w * k, 0) + gap * (sprs.length - 1);
    const cx = Math.max(12 + sprW / 2, this.w / 2 - 190 * u);
    let sx0 = cx - sprW / 2;
    for (const sp of sprs) {
      ctx.drawImage(sp.frames[0], Math.round(sx0), Math.round(y0 + bandH - sp.h * k - 4), sp.w * k, sp.h * k);
      sx0 += sp.w * k + gap;
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const tx = cx + sprW / 2 + 14;
    const maxW = this.w - tx - 12;
    const label = villain ? (bi.tier === 13 ? 'FINAL VILLAIN' : bi.duo ? 'SUNEUNG VILLAIN DUO' : 'SUNEUNG VILLAIN') : secret ? 'SECRET BOSS' : bi.tier === 2 ? 'FINAL EXAM' : 'EXAM BOSS';
    const name = bi.duo ? '세무냥이 · 리트라이 고양이' : BOSS_NAMES[bi.tier];
    const sub = bi.duo ? '둘 중 하나가 쓰러지면 남은 쪽이 강해진다' : BOSS_SUBS[bi.tier];
    this.fitFont(label, Math.round(12 * u), 9, maxW);
    ctx.fillStyle = villain ? '#9ad0ff' : secret ? '#d8b0ff' : '#ff9aa0';
    ctx.fillText(label, tx, y0 + 24 * u);
    this.fitFont(name, Math.round(Math.max(22, Math.min(38, this.w / 18)) * u), 14, maxW);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#0c0910';
    ctx.strokeText(name, tx, y0 + 54 * u);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(name, tx, y0 + 54 * u);
    this.fitFont(sub, Math.round(13 * u), 9, maxW);
    ctx.fillStyle = '#e8dce0';
    ctx.fillText(sub, tx, y0 + 82 * u);
    ctx.restore();
  }

  // 수능 빌런 등장: 현상수배 전단이 떨어져 꽂히고, 붉은 도장이 쾅 (포상금 = 그 빌런의 전리품)
  private drawWantedPoster(bi: NonNullable<Game['bossIntro']>, age: number, bar: number) {
    const ctx = this.ctx;
    const PW = 236;
    const PH = 318;
    const s = Math.max(0.6, Math.min(1.15, this.h / 760, this.w / 420));
    const wide = this.w >= this.h * 1.1;
    const cx = wide ? Math.min(this.w * 0.79, this.w - (PW * s) / 2 - 16) : this.w / 2;
    const cy = wide ? this.h * 0.54 : this.h - bar - (PH * s) / 2 - 16 * s;
    // 떨어질 때는 살짝 넘치게(ease-out-back), 나갈 때는 옆으로 빠진다
    const dropK = Math.min(1, age / WANTED_DROP);
    const back = 1 + 2.2 * Math.pow(dropK - 1, 3) + 1.2 * Math.pow(dropK - 1, 2);
    const outK = Math.max(0, 1 - bi.life / 0.35);
    const oy = (1 - back) * -(cy + (PH * s) / 2 + 20);
    const ox = outK * outK * (PW * s + this.w * 0.5);
    const rot = -0.06 - (1 - back) * 0.22 + outK * 0.25;
    ctx.save();
    ctx.globalAlpha = 1 - outK;
    ctx.translate(cx + ox, cy + oy);
    ctx.rotate(rot);
    ctx.scale(s, s);
    const x0 = -PW / 2;
    const y0 = -PH / 2;
    // 그림자 · 누런 종이(오른쪽 아래 귀퉁이가 접혀 있다) · 테두리
    const dog = 18;
    const paper = (dx: number, dy: number) => {
      ctx.beginPath();
      ctx.moveTo(x0 + dx, y0 + dy);
      ctx.lineTo(x0 + PW + dx, y0 + dy);
      ctx.lineTo(x0 + PW + dx, y0 + PH - dog + dy);
      ctx.lineTo(x0 + PW - dog + dx, y0 + PH + dy);
      ctx.lineTo(x0 + dx, y0 + PH + dy);
      ctx.closePath();
    };
    paper(8, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    paper(0, 0);
    ctx.fillStyle = '#efe2bd';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(150,110,50,0.18)';
    ctx.fillRect(x0, y0, PW, 10);
    ctx.fillRect(x0, y0 + PH - 10, PW, 10);
    ctx.fillRect(x0, y0, 8, PH);
    ctx.fillRect(x0 + PW - 8, y0, 8, PH);
    // 오래 붙어 있던 얼룩
    ctx.fillStyle = 'rgba(150,110,50,0.09)';
    for (const [sx, sy, sr] of [[44, PH - 70, 16], [PW - 46, 58, 11], [PW - 70, PH - 112, 8]]) {
      ctx.beginPath();
      ctx.arc(x0 + sx, y0 + sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 3;
    ctx.strokeRect(x0 + 9, y0 + 9, PW - 18, PH - 18);
    ctx.lineWidth = 1;
    ctx.strokeRect(x0 + 14, y0 + 14, PW - 28, PH - 28);
    ctx.restore();
    // 압정
    ctx.fillStyle = '#7a1018';
    ctx.beginPath();
    ctx.arc(0, y0 + 6, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8383f';
    ctx.beginPath();
    ctx.arc(-1, y0 + 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb0b0';
    ctx.fillRect(-4, y0 + 2, 3, 3);
    // 제목
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '30px Galmuri, monospace';
    ctx.fillStyle = '#7a1a12';
    ctx.fillText(bi.again ? '재 수 배' : '현 상 수 배', 0, y0 + 40);
    ctx.font = '10px Galmuri, monospace';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText(bi.again ? 'WANTED AGAIN · 시험이 끝나도 돌아왔다' : 'WANTED · 시험장 민폐', 0, y0 + 64);
    // 얼굴: 빌런 그림 (듀오는 나란히)
    const fx = x0 + 28;
    const fy = y0 + 76;
    const fw = PW - 56;
    const fh = 116;
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(fx - 3, fy - 3, fw + 6, fh + 6);
    const bg = ctx.createLinearGradient(0, fy, 0, fy + fh);
    bg.addColorStop(0, '#f6eed6');
    bg.addColorStop(1, '#cdbd94');
    ctx.fillStyle = bg;
    ctx.fillRect(fx, fy, fw, fh);
    const sprs = bi.duo ? [bossSprite(bi.tier + 1), bossSprite(bi.tier)] : [bossSprite(bi.tier)];
    const gap = 8;
    const totW = sprs.reduce((a, sp) => a + sp.w, 0) + gap * (sprs.length - 1);
    const k = Math.min((fw - 16) / totW, (fh - 10) / Math.max(...sprs.map((sp) => sp.h)));
    let sx = -(totW * k) / 2;
    const frame = Math.floor(this.clock * 3);
    for (const sp of sprs) {
      ctx.drawImage(sp.frames[frame % sp.frames.length], Math.round(sx), Math.round(fy + fh - 4 - sp.h * k), sp.w * k, sp.h * k);
      sx += (sp.w + gap) * k;
    }
    // 이름 · 죄목
    const info = WANTED[bi.tier] ?? WANTED[13];
    const name = bi.duo ? `${BOSS_NAMES[bi.tier + 1]} · ${BOSS_NAMES[bi.tier]}` : BOSS_NAMES[bi.tier];
    this.fitFont(name, 19, 11, PW - 30);
    ctx.fillStyle = '#1f1d2b';
    ctx.fillText(name, 0, y0 + 212);
    const crime = `죄목 · ${info.crime}`;
    this.fitFont(crime, 11, 8, PW - 34);
    ctx.fillStyle = '#5a4a3a';
    ctx.fillText(crime, 0, y0 + 234);
    // 포상금 = 전리품
    const loot = trophyForBoss(bi.tier);
    const bx = x0 + 20;
    const by = y0 + 248;
    const bw = PW - 40;
    const bh = 44;
    ctx.fillStyle = '#fff7de';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#c8202e';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
    ctx.textAlign = 'left';
    ctx.font = '11px Galmuri, monospace';
    ctx.fillStyle = '#c8202e';
    ctx.fillText('포상금', bx + 10, by + bh / 2);
    if (loot) {
      const ic = iconCanvas(`trophy-${loot}`);
      const isz = 26;
      if (ic) ctx.drawImage(ic, Math.round(bx + 58), Math.round(by + (bh - isz) / 2), isz, isz);
      const val = bi.duo ? `${TROPHIES[loot].name} (1억 × 2)` : TROPHIES[loot].name;
      this.fitFont(val, 16, 9, bw - 100);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#1f1d2b';
      ctx.fillText(val, bx + 92, by + bh / 2 + 1);
    }
    ctx.textAlign = 'center';
    ctx.font = '9px Galmuri, monospace';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText('발견 즉시 격파 바람 · 제14시험장', 0, y0 + PH - 20);
    // 접힌 자국 · 접힌 귀퉁이
    ctx.fillStyle = 'rgba(90,60,20,0.12)';
    ctx.fillRect(x0, y0 + PH * 0.5, PW, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x0, y0 + PH * 0.5 + 2, PW, 1);
    ctx.fillStyle = '#d6c393';
    ctx.beginPath();
    ctx.moveTo(x0 + PW, y0 + PH - dog);
    ctx.lineTo(x0 + PW - dog, y0 + PH);
    ctx.lineTo(x0 + PW - dog, y0 + PH - dog);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,20,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // 붉은 도장: 쾅 (크게 → 제자리)
    if (age >= WANTED_STAMP) {
      const st = Math.min(1, (age - WANTED_STAMP) / 0.12);
      const sk = 1 + (1 - st) * 1.4;
      ctx.save();
      ctx.translate(x0 + PW - 58, y0 + 160);
      ctx.rotate(-0.32);
      ctx.scale(sk, sk);
      ctx.globalAlpha *= 0.4 + st * 0.5;
      this.fitFont(info.stamp, 21, 11, 108);
      const tw = Math.max(72, ctx.measureText(info.stamp).width + 24);
      ctx.strokeStyle = '#d8202e';
      ctx.lineWidth = 3;
      ctx.strokeRect(-tw / 2, -20, tw, 40);
      ctx.lineWidth = 1;
      ctx.strokeRect(-tw / 2 + 4, -16, tw - 8, 32);
      ctx.fillStyle = '#d8202e';
      ctx.textAlign = 'center';
      ctx.fillText(info.stamp, 0, 1);
      ctx.restore();
    }
    ctx.restore();
  }

  private drawBanner() {
    // 칠판 스타일 알림판: 화면 위쪽 HUD 바로 아래에, 글자는 칸에 맞게 줄인다
    if (!this.banner) return;
    const b = this.banner;
    const ctx = this.ctx;
    const inT = Math.min(1, (3 - b.life) * 4);
    const a = Math.min(1, b.life * 2) * Math.min(1, inT + 0.2);
    const small = this.h < 520 || this.w < 480;
    const bh = small ? 58 : 72;
    // 세로가 짧은 화면(가로 모드 폰)에서는 학생을 가리지 않게 화면 아래쪽에 띄운다 (보스 등장 연출 중에는 위쪽)
    const y = this.h < 450 && !this.bossIntro ? this.h - bh / 2 - 14 : Math.max(this.h * 0.24, this.uiTop + bh / 2 + 10);
    ctx.globalAlpha = a;
    const bw = Math.min(this.w - 16, 560);
    const x0 = this.w / 2 - bw / 2;
    ctx.fillStyle = '#7a4e2a';
    ctx.fillRect(x0 - 6, y - bh / 2 - 6, bw + 12, bh + 12);
    ctx.fillStyle = '#1a1424';
    ctx.fillRect(x0 - 2, y - bh / 2 - 2, bw + 4, bh + 4);
    ctx.fillStyle = 'rgba(38,82,62,0.96)';
    ctx.fillRect(x0, y - bh / 2, bw, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x0, y - bh / 2, bw, bh / 3);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const size = this.fitFont(b.text, Math.round(Math.max(20, Math.min(36, this.w / 16))), 13, bw - 24);
    ctx.lineWidth = size > 20 ? 6 : 4;
    ctx.strokeStyle = '#163024';
    const ty = y - bh * 0.1;
    ctx.strokeText(b.text, this.w / 2, ty);
    ctx.fillStyle = b.color;
    ctx.fillText(b.text, this.w / 2, ty);
    this.fitFont(b.sub, small ? 12 : 13, 9, bw - 20);
    ctx.fillStyle = '#e4efe2';
    ctx.fillText(b.sub, this.w / 2, y + bh * 0.3);
    ctx.globalAlpha = 1;
  }

  private drawJoystick() {
    if (!this.joy) return;
    const ctx = this.ctx;
    const { ox, oy, x, y } = this.joy;
    const dx = x - ox;
    const dy = y - oy;
    const d = Math.hypot(dx, dy);
    const k = d > 50 ? 50 / d : 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ox, oy, 50, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(ox + dx * k, oy + dy * k, 20, 0, Math.PI * 2);
    ctx.fill();
  }
}
