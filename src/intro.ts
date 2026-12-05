// ---------- 스토리 모드 오프닝: 수능 날 아침 ----------
// 집(05:50) → 시험장 교문(07:50) → 제12시험실 앞(08:10) → 시험실 안(빌런 소개) → 1교시 문제지 표지
// 그림은 캔버스(논리 높이 540)에 그리고, 대사는 아래 상자에 타자기처럼 한 글자씩 나온다.
// 탭 · Space · Enter · → · 게임패드 A = 다음, Esc · 게임패드 Start/B · 건너뛰기 버튼 = 바로 시험 시작

import { sfx } from './audio';
import { bossSprite, hatCanvas, hatOffset, heroSprite, pixelArt, proctorSprite, sprites, type Sprite } from './sprites';
import { LUNCH, STORY_STAGES, fmtClock } from './story';
import { CHARACTERS, type CharacterDef } from './upgrades';

type SceneId = 'room' | 'gate' | 'front' | 'seats';
type Villain = 8 | 9 | 10 | 11 | 12 | 13;
type Who = 'narr' | 'hero' | 'junior' | 'proctor' | 'proctor2' | 'broadcast' | 'news' | Villain;
// 그림에서 대사를 가리키는 이름 (BEAT)
type BeatId = 'alarm' | 'wake' | 'news' | 'hoodie' | 'check' | 'ready' | 'walk' | 'cheer' | 'police' | 'gift' | 'door' | 'chime' | 'phones' | 'sticker' | 'ticket' | 'alert' | 'dim' | 'bounty' | 'resolve';
interface Beat {
  id?: BeatId;
  scene: SceneId;
  who: Who;
  text: string;
  cue?: 'alarm' | 'wake' | 'radio' | 'check' | 'walk' | 'cheer' | 'police' | 'gift' | 'door' | 'chime' | 'phones' | 'sticker' | 'ticket' | 'alert' | 'dim' | 'bounty' | 'resolve';
}

// 2027학년도 수능 풍자: 시험 이틀 전에 나온 'AI 커닝' 대책(단추마다 스티커 · 소매 걷기 · 안경 전수 점검 ·
// 전 국민 위급재난문자 · 신고 포상금 1억)과, AI는 수능을 몇 분 만에 푼다는 이야기
const SCRIPT: Beat[] = [
  { id: 'alarm', scene: 'room', who: 'narr', text: '2026년 11월 19일 목요일, 새벽 5시 50분.', cue: 'alarm' },
  { id: 'wake', scene: 'room', who: 'hero', text: '…드디어 오늘이구나. 수능 날.', cue: 'wake' },
  { id: 'news', scene: 'room', who: 'news', text: '속보입니다. ‘AI 커닝’을 막기 위해 오늘 수능에서는 모든 단추에 스티커를 붙이고, 안경도 한 명씩 검사합니다.', cue: 'radio' },
  { id: 'hoodie', scene: 'room', who: 'hero', text: '시험 이틀 전에 생긴 규칙이 몇 개야…? 됐고, 오늘은 단추 없는 후드티다.' },
  { id: 'check', scene: 'room', who: 'narr', text: '수험표, 신분증, 아날로그 시계, 도시락. 휴대전화는 시험장에서 낸다.', cue: 'check' },
  { id: 'ready', scene: 'room', who: 'hero', text: '12년 동안 버틴 거, 오늘 하루만 더 버티면 끝이다!' },
  { id: 'walk', scene: 'gate', who: 'narr', text: '아침 7시 50분, 시험장 교문 앞. 입실 마감까지 20분.', cue: 'walk' },
  { id: 'cheer', scene: 'gate', who: 'junior', text: '선배님 수능 대박!! 찍으면 다 정답이에요!!', cue: 'cheer' },
  { id: 'police', scene: 'gate', who: 'narr', text: '삐뽀삐뽀— 늦잠 잔 수험생이 경찰 오토바이를 타고 도착했다.', cue: 'police' },
  { id: 'gift', scene: 'gate', who: 'hero', text: '엿이랑 찹쌀떡까지 받았으니까, 이제 붙는 일만 남았다!', cue: 'gift' },
  { id: 'door', scene: 'front', who: 'narr', text: '아침 8시 10분, 입실 완료. 제12시험실 문이 닫혔다.', cue: 'door' },
  { id: 'chime', scene: 'front', who: 'broadcast', text: '딩동댕동~ 수험생 여러분은 감독관의 안내에 따라 휴대전화 등 전자기기를 모두 제출하시기 바랍니다.', cue: 'chime' },
  { id: 'phones', scene: 'front', who: 'proctor', text: '스마트워치, 블루투스 이어폰까지 전부 이 상자에 내세요. 가지고만 있어도 부정행위입니다.', cue: 'phones' },
  { id: 'sticker', scene: 'front', who: 'proctor2', text: '올해는 단추마다 스티커를 붙입니다. 양쪽 소매 걷고, 안경 쓴 사람은 벗어서 보여 주세요.', cue: 'sticker' },
  { id: 'ticket', scene: 'front', who: 'proctor2', text: '수험표와 신분증은 책상 위에 올려 두세요. 본인 확인하겠습니다.', cue: 'ticket' },
  { id: 'alert', scene: 'front', who: 'broadcast', text: '잠시 후 전 국민에게 위급재난문자가 발송됩니다. 지금 울리는 휴대전화는 부정행위로 처리됩니다.', cue: 'alert' },
  { id: 'dim', scene: 'seats', who: 'narr', text: '…그런데 이 시험실, 뭔가 이상하다.', cue: 'dim' },
  { scene: 'seats', who: 8, text: '(덜덜덜덜덜덜덜덜…)' },
  { scene: 'seats', who: 9, text: '콜록! 콜록! …마스크? 턱에 걸쳤는데?' },
  { scene: 'seats', who: 10, text: '안경 검사? 무사통과. 정답 스캔 준비 완료, 정확도 99%…' },
  { scene: 'seats', who: 12, text: '휴대폰? …아까 냈다냥. (찰칵)' },
  { scene: 'seats', who: 11, text: '올해는 다르다냥. 작년 커닝 페이퍼도 챙겼다냥.' },
  { scene: 'seats', who: 13, text: '……후후. 5교시에 보자.' },
  { id: 'bounty', scene: 'seats', who: 'hero', text: '민폐 빌런이 다 모였잖아…! 신고 포상금이 1억이랬지? 다 잡으면 몇 억이야?', cue: 'bounty' },
  { id: 'resolve', scene: 'seats', who: 'hero', text: '좋아, AI 말고 내 손으로! 전부 격파하고 수능 끝낸다!', cue: 'resolve' },
];
// 이름 붙은 대사의 순서 (그림이 대사에 맞춰 바뀐다)
const BEAT = Object.fromEntries(SCRIPT.flatMap((b, i) => (b.id ? [[b.id, i] as const] : []))) as Record<BeatId, number>;

const CAPTIONS: Record<SceneId, string> = {
  room: '11월 19일 (목) 05:50 · 우리 집',
  gate: '07:50 · 제14시험장 교문 앞',
  front: '08:10 · 제12시험실',
  seats: '08:12 · 제12시험실',
};

// 세로 화면에서 장면 위아래로 이어 칠할 색 (위 · 아래)
const EDGE: Record<SceneId, [string, string]> = {
  room: ['#221c38', '#2e2844'],
  gate: ['#7fb0e8', '#55565f'],
  front: ['#e6dec8', '#c09060'],
  seats: ['#e6dec8', '#c09060'],
};

const VILLAIN_NAME: Record<Villain, string> = { 8: '다리떨기 빌런', 9: '기침 빌런', 10: 'AI 안경 빌런', 11: '리트라이 고양이', 12: '세무냥이', 13: '???' };

// 시험실 자리: row 0 맨 뒷줄 · 2 맨 앞줄 (주인공은 다리떨기와 기침 사이, 최악의 자리)
const SEATS: { who: Villain | 'hero'; dx: number; row: number }[] = [
  { who: 10, dx: -200, row: 0 },
  { who: 13, dx: 200, row: 0 },
  { who: 12, dx: -100, row: 1 },
  { who: 11, dx: 100, row: 1 },
  { who: 8, dx: -200, row: 2 },
  { who: 'hero', dx: 0, row: 2 },
  { who: 9, dx: 200, row: 2 },
];
// 책상 윗면 높이 · 줄마다 책상이 놓이는 기준 x (책상 간격 200)
const ROW_Y = [268, 368, 468];
const ROW_X0 = [0, 100, 0];
// 모든 그림을 한 픽셀 = 6px로 맞춘다 (책상 4px×1.5 · 빌런 5px×1.2 · 학생 3px×2)
const DESK_K = 1.5;
const VILLAIN_K = 1.2;

const H = 540;
const CPS = 34; // 초당 글자 수
const ALERT_AT = 2.1; // 위급재난문자가 울리는 때 (대사 시작 뒤)
const EXAM_NO = '2114-1207';

const hash = (n: number) => {
  const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
  return x - Math.floor(x);
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- 작은 픽셀 소품 ----------
const ART = {
  alarm: pixelArt(
    ['.RR....RR.', 'RRRR..RRRR', 'RRRkkkkRRR', '.RWWWWWWR.', 'RWWWkWWWWR', 'RWWWkWWWWR', 'RWWWkkkWWR', 'RWWWWWWWWR', '.RWWWWWWR.', '.k.RRRR.k.'],
    { R: '#e03a3a', W: '#fff8e8', k: '#1a1424' },
    3,
  ),
  lunch: pixelArt(['....PP....', '...P..P...', 'PPPPPPPPPP', 'PpPpPpPpPp', 'pPpPpPpPpP', 'PpPpPpPpPp', 'PPPPPPPPPP'], { P: '#d84a6a', p: '#f4a8b8' }, 3),
  ticket: pixelArt(['BBBBBBBBBB', 'WkkWWWWWWW', 'WkkWllllWW', 'WkkWllllWW', 'WWWWlllllW', 'WWWWWWWWWW'], { B: '#3a6ad8', W: '#ffffff', k: '#8a8a9a', l: '#9ab0d8' }, 3),
  // 경찰 오토바이 (왼쪽을 본다): 두 장면이 경광등 색만 다르다
  bike: [
    ['...................Rb.', '...................kk.', '..ss...............kk.', '..ssW.........kkkkkkk.', '.YWWWWWWWWWWWWWWWWWWW.', '.WWBBBBBBBBBBBBBBBBWWW', '..WWWWWWggggggWWWWWW..', '..kkk....gggg....kkk..', '.kkgkk..........kkgkk.', '.kgGgk..........kgGgk.', '.kkgkk..........kkgkk.', '..kkk............kkk..'],
    ['...................bR.', '...................kk.', '..ss...............kk.', '..ssW.........kkkkkkk.', '.YWWWWWWWWWWWWWWWWWWW.', '.WWBBBBBBBBBBBBBBBBWWW', '..WWWWWWggggggWWWWWW..', '..kkk....gggg....kkk..', '.kkgkk..........kkgkk.', '.kgGgk..........kgGgk.', '.kkgkk..........kkgkk.', '..kkk............kkk..'],
  ].map((rows) =>
    pixelArt(rows, { R: '#ff3a3a', b: '#3a7aff', k: '#1a1a22', s: '#bfe4ff', W: '#f4f4f8', Y: '#ffe46a', B: '#2a4ab0', g: '#7a7a84', G: '#c8c8d0' }, 4),
  ),
  rider: pixelArt(['..WWWW..', '.WWWWWW.', '.kSSWWW.', '..SSSS..', '.LLLLLL.', 'SLLNNLL.', '.LLLLLL.', '..NNNNN.', '.NNN.NN.', '.kk..kk.'], { W: '#f4f4f8', k: '#1a1a22', S: '#f2c79b', L: '#c8f040', N: '#2a3456' }, 4),
  // 단추 없는 후드티 (끈만 달랑)
  hoodie: pixelArt(
    [
      '.....kkkkkk.....',
      '....kHHHHHHk....',
      '...kHHddddHHk...',
      '...kHddddddHk...',
      '.kkkHHddddHHkkk.',
      'kHHHHHwHHwHHHHHk',
      'kHHkHHwHHwHHkHHk',
      'kHHkHHwHHwHHkHHk',
      'kHHkHHHHHHHHkHHk',
      'kHHkHPPPPPPHkHHk',
      'kHHkHPPPPPPHkHHk',
      'kRRkHHHHHHHHkRRk',
      'kkkkRRRRRRRRkkkk',
      '....kkkkkkkk....',
    ],
    { k: '#1a1424', H: '#e8705a', R: '#b84a3a', P: '#d05a48', d: '#3a2430', w: '#f4f4f8' },
    4,
  ),
  bags: ['#e8603a', '#3a8ad8', '#4ab85a', '#c85aa8', '#e8b83a', '#5a5a6a'].map((col) =>
    pixelArt(['..kkk..', '.k...k.', '.PPPPP.', 'PPpppPP', 'PPPPPPP', 'PPpppPP', 'PPPPPPP', '.PPPPP.'], { P: col, p: shade(col), k: '#3a3a44' }, 3),
  ),
};

function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.7);
  return `#${[f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// 실루엣: 그림을 한 가지 색으로 칠한 사본
const silhouettes = new Map<HTMLCanvasElement, HTMLCanvasElement>();
function silhouette(src: HTMLCanvasElement, color: string) {
  let c = silhouettes.get(src);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const x = c.getContext('2d')!;
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  silhouettes.set(src, c);
  return c;
}

// ---------- 공개 API ----------
interface IntroOptions {
  hero: CharacterDef;
  hat: string | null;
  root: HTMLElement;
  onDone: () => void;
}

let current: Intro | null = null;
export function playStoryIntro(o: IntroOptions) {
  current?.destroy();
  current = new Intro(o);
}
export function introActive() {
  return current !== null;
}
export function introAdvance() {
  current?.advance();
}
export function introSkip() {
  current?.finish();
}

class Intro {
  private el: HTMLElement;
  private stage: HTMLElement;
  private canvas: HTMLCanvasElement;
  private c: CanvasRenderingContext2D;
  private box: HTMLElement;
  private whoEl: HTMLElement;
  private textEl: HTMLElement;
  private nextEl: HTMLElement;
  private capEl: HTMLElement;
  private cover: HTMLElement;

  private beat = 0;
  private shown = 0;
  private wait = 0;
  private t = 0; // 전체 시간
  private bt = 0; // 지금 대사가 시작된 뒤 흐른 시간
  private st = 0; // 지금 장면이 시작된 뒤 흐른 시간
  private lock = 0.35; // 시작하자마자 누른 탭이 첫 대사를 넘기지 않게
  private covering = false;
  private coverT = 0;
  private done = false;
  private fired = new Set<string>();
  private raf = 0;
  private last = performance.now();
  private W = 960;
  private view = { w: 0, h: 0, dpr: 1, k: 1, ox: 0, oy: 0 };

  private hero: Sprite;
  private hat: HTMLCanvasElement | null;
  private hatId: string | null;
  private kids: Sprite[];
  private rider: Sprite;
  private opts: IntroOptions;

  constructor(o: IntroOptions) {
    this.opts = o;
    this.hero = heroSprite(o.hero.palette);
    this.hatId = o.hat;
    this.hat = o.hat ? hatCanvas(o.hat) : null;
    const others = CHARACTERS.filter((c) => c.id !== o.hero.id);
    this.kids = others.slice(0, 3).map((c) => heroSprite(c.palette));
    this.rider = heroSprite(others[3 % others.length].palette);

    const el = document.createElement('section');
    el.className = 'story-intro';
    el.innerHTML = `
      <div class="intro-stage">
        <canvas class="intro-canvas"></canvas>
        <span class="intro-caption"></span>
        <button class="intro-skip" type="button">건너뛰기 ▶▶</button>
      </div>
      <div class="intro-box">
        <span class="intro-who"></span>
        <p class="intro-text"></p>
        <span class="intro-next">▼</span>
      </div>
      <div class="intro-cover" hidden>
        <div class="cover-sheet">
          <div class="cover-head"><span>2027학년도 대학수학능력시험 문제지</span><b class="cover-type">홀수형</b></div>
          <p class="cover-period">제 1 교시</p>
          <h2 class="cover-subject">국어 영역</h2>
          <div class="cover-ids"><span>성명</span><b class="cover-name"></b><span>수험 번호</span><b>${EXAM_NO.replace('-', ' ')}</b></div>
          <ul class="cover-table"></ul>
          <p class="cover-quote">필적 확인란 · <b>끝까지 버틴 오늘이 봄을 부른다</b></p>
          <p class="cover-note">※ 단추 스티커 · 안경 점검 완료 — AI 말고 내 손으로</p>
          <span class="cover-stamp">STORY<br />D-DAY</span>
        </div>
        <p class="cover-go">▶ 탭하면 시험이 시작됩니다</p>
      </div>`;
    o.root.appendChild(el);
    this.el = el;
    const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    this.stage = q('.intro-stage');
    this.canvas = q<HTMLCanvasElement>('.intro-canvas');
    this.c = this.canvas.getContext('2d')!;
    this.box = q('.intro-box');
    this.whoEl = q('.intro-who');
    this.textEl = q('.intro-text');
    this.nextEl = q('.intro-next');
    this.capEl = q('.intro-caption');
    this.cover = q('.intro-cover');
    q('.cover-name').textContent = o.hero.name;
    const rows = STORY_STAGES.map((s) => `<li><b>${s.period}</b><span>${s.subject}</span><em>${fmtClock(s.start)} ~ ${fmtClock(s.end)}</em></li>`);
    rows.splice(2, 0, `<li class="lunch"><b>점심</b><span>점심시간 · 도시락</span><em>${fmtClock(LUNCH.start)} ~ ${fmtClock(LUNCH.end)}</em></li>`);
    q('.cover-table').innerHTML = rows.join('');

    q('.intro-skip').addEventListener('click', (e) => {
      e.stopPropagation();
      sfx.click();
      this.finish();
    });
    el.addEventListener('pointerdown', this.onPointer);
    window.addEventListener('keydown', this.onKey, true);
    this.enter(0);
    this.raf = requestAnimationFrame(this.loop);
  }

  // ---------- 입력 ----------
  private onPointer = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('.intro-skip')) return;
    e.preventDefault();
    this.advance();
  };

  private onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.finish();
      return;
    }
    if ([' ', 'Enter', 'ArrowRight', 'z', 'Z'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) this.advance();
    }
  };

  advance() {
    if (this.done || this.lock > 0) return;
    if (this.covering) {
      this.finish();
      return;
    }
    const line = SCRIPT[this.beat].text;
    if (this.shown < line.length) {
      this.shown = line.length;
      return;
    }
    this.next();
  }

  private next() {
    if (this.beat + 1 >= SCRIPT.length) this.showCover();
    else this.enter(this.beat + 1);
  }

  private enter(i: number) {
    const sceneChanged = i === 0 || SCRIPT[i].scene !== SCRIPT[this.beat].scene;
    this.beat = i;
    this.bt = 0;
    this.shown = 0;
    this.wait = 0;
    this.fired.clear();
    const b = SCRIPT[i];
    if (sceneChanged) {
      this.st = 0;
      this.capEl.textContent = CAPTIONS[b.scene];
      // 장면이 바뀔 때마다 자막 띠가 다시 들어온다
      this.capEl.classList.remove('in');
      void this.capEl.offsetWidth;
      this.capEl.classList.add('in');
    }
    const sp = this.speaker(b.who);
    this.whoEl.textContent = sp.name;
    this.whoEl.hidden = !sp.name;
    this.whoEl.style.background = sp.color;
    this.box.classList.toggle('narr', b.who === 'narr');
    this.box.classList.toggle('broadcast', b.who === 'broadcast');
    this.box.classList.toggle('news', b.who === 'news');
    this.textEl.textContent = '';
    this.nextEl.hidden = true;
  }

  private speaker(who: Who): { name: string; color: string; pitch: number } {
    switch (who) {
      case 'narr':
        return { name: '', color: '', pitch: 0 };
      case 'hero':
        return { name: this.opts.hero.name, color: '#2f62c8', pitch: 1.25 };
      case 'junior':
        return { name: '후배들', color: '#d8487a', pitch: 1.6 };
      case 'proctor':
        return { name: '정감독관', color: '#34405e', pitch: 0.8 };
      case 'proctor2':
        return { name: '부감독관', color: '#5a5e6a', pitch: 0.9 };
      case 'broadcast':
        return { name: '시험장 방송', color: '#b87a10', pitch: 1 };
      case 'news':
        return { name: '라디오 뉴스 속보', color: '#c8202e', pitch: 1.1 };
      default:
        return { name: VILLAIN_NAME[who], color: who === 13 ? '#3a2a4a' : '#c8343a', pitch: who === 11 || who === 12 ? 1.7 : who === 13 ? 0.55 : 0.75 };
    }
  }

  private showCover() {
    this.covering = true;
    this.coverT = 0;
    this.lock = 0.6;
    this.cover.hidden = false;
    this.box.hidden = true;
    sfx.chime();
  }

  finish() {
    if (this.done) return;
    this.done = true;
    this.el.classList.add('out');
    window.setTimeout(() => {
      this.destroy();
      this.opts.onDone();
    }, 280);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this.onKey, true);
    this.el.remove();
    if (current === this) current = null;
  }

  // ---------- 진행 ----------
  private loop = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.update(dt);
    this.draw();
    this.raf = requestAnimationFrame(this.loop);
  };

  private once(key: string, at: number, fn: () => void) {
    if (this.bt >= at && !this.fired.has(key)) {
      this.fired.add(key);
      fn();
    }
  }

  private update(dt: number) {
    this.t += dt;
    this.bt += dt;
    this.st += dt;
    this.lock = Math.max(0, this.lock - dt);
    if (this.done) return;
    if (this.covering) {
      this.coverT += dt;
      if (this.coverT > 7) this.finish();
      return;
    }
    const b = SCRIPT[this.beat];
    if (this.shown < b.text.length) {
      const before = Math.floor(this.shown);
      this.shown = Math.min(b.text.length, this.shown + dt * CPS);
      const now = Math.floor(this.shown);
      if (now !== before) {
        this.textEl.textContent = b.text.slice(0, now);
        const ch = b.text[now - 1];
        if (now % 2 === 0 && ch !== ' ' && ch !== '…') sfx.blip(this.speaker(b.who).pitch || 1);
      }
    } else {
      if (this.textEl.textContent !== b.text) this.textEl.textContent = b.text;
      this.nextEl.hidden = false;
      this.wait += dt;
      // 다 읽을 시간을 준 뒤에는 저절로 넘어간다
      if (this.wait > 1.4 + b.text.length * 0.045) this.next();
    }
    this.cues(b);
  }

  // 대사에 맞춘 효과음
  private cues(b: Beat) {
    switch (b.cue) {
      case 'alarm':
        this.once('alarm', 0.5, () => sfx.alarm());
        this.once('alarm2', 1.5, () => sfx.alarm());
        break;
      case 'radio':
        this.once('radio', 0, () => sfx.radio());
        break;
      case 'check':
        for (let i = 0; i < 5; i++) this.once(`tick${i}`, 0.5 + i * 0.4, () => (i === 4 ? sfx.warn() : sfx.click()));
        break;
      case 'cheer':
        this.once('cheer', 0.1, () => sfx.cheer());
        this.once('cheer2', 1.4, () => sfx.cheer());
        break;
      case 'police':
        this.once('beepo', 0, () => sfx.beepo());
        break;
      case 'gift':
        this.once('gift', 0.2, () => sfx.pickup());
        break;
      case 'door':
        this.once('door', 0.4, () => sfx.stamp());
        break;
      case 'chime':
        this.once('chime', 0, () => sfx.chime());
        break;
      case 'phones':
        for (let i = 0; i < 4; i++) this.once(`ph${i}`, 0.75 + i * 0.45, () => sfx.click());
        break;
      case 'sticker':
        this.once('stk', 0.6, () => sfx.sticker());
        this.once('glass', 1.9, () => sfx.stamp());
        break;
      case 'ticket':
        this.once('stamp', 1.6, () => sfx.stamp());
        break;
      case 'alert':
        this.once('chime', 0, () => sfx.chime());
        this.once('alert', ALERT_AT, () => sfx.alert());
        break;
      case 'bounty':
        this.once('coin1', 0.4, () => sfx.coin());
        this.once('coin2', 0.7, () => sfx.coin());
        break;
      case 'dim':
        this.once('hb', 0.3, () => sfx.heartbeat());
        this.once('hb2', 1.2, () => sfx.heartbeat());
        break;
      case 'resolve':
        this.once('lv', 0.1, () => sfx.levelUp());
        break;
    }
    if (b.who === 8) for (let i = 0; i < 6; i++) this.once(`rt${i}`, i * 0.4, () => sfx.rattle());
    if (b.who === 9) {
      this.once('cof', 0.2, () => sfx.cough());
      this.once('cof2', 1.3, () => sfx.cough());
    }
    if (b.who === 10) this.once('scan', 0.3, () => sfx.ping(4));
    if (b.who === 12) this.once('snap', 1.0, () => sfx.shutter());
    if (b.who === 11) this.once('meow', 0.1, () => sfx.meow());
    if (b.who === 13) {
      this.once('hb', 0, () => sfx.heartbeat());
      this.once('hb2', 0.7, () => sfx.heartbeat());
    }
  }

  // ---------- 그리기 ----------
  private fit() {
    const r = this.stage.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const v = this.view;
    if (r.width !== v.w || r.height !== v.h || dpr !== v.dpr) {
      v.w = r.width;
      v.h = r.height;
      v.dpr = dpr;
      this.canvas.width = Math.max(1, Math.round(r.width * dpr));
      this.canvas.height = Math.max(1, Math.round(r.height * dpr));
      // 세로 화면에서는 가운데 600만큼, 넓은 화면에서는 양옆 배경까지 더 보여 준다
      this.W = Math.round(Math.min(1280, Math.max(600, (H * r.width) / Math.max(1, r.height))));
      const s = Math.min(r.width / this.W, r.height / H);
      v.k = s * dpr;
      v.ox = ((r.width - this.W * s) / 2) * dpr;
      // 세로로 남는 자리는 장면의 위아래 색으로 이어 칠한다 (자막 띠가 있는 위쪽을 조금 더 넓게)
      v.oy = (r.height - H * s) * 0.6 * dpr;
    }
  }

  private draw() {
    this.fit();
    const c = this.c;
    const v = this.view;
    const scene = SCRIPT[this.beat].scene;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const band = H * v.k;
    const [top, bottom] = EDGE[scene];
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0c0910';
    c.fillRect(0, 0, cw, ch);
    c.fillStyle = top;
    c.fillRect(v.ox, 0, this.W * v.k, v.oy + 2);
    c.fillStyle = bottom;
    c.fillRect(v.ox, v.oy + band - 2, this.W * v.k, ch - v.oy - band + 2);
    c.setTransform(v.k, 0, 0, v.k, v.ox, v.oy);
    c.imageSmoothingEnabled = false;
    c.save();
    c.beginPath();
    c.rect(0, 0, this.W, H);
    c.clip();
    if (scene === 'room') this.drawRoom();
    else if (scene === 'gate') this.drawGate();
    else if (scene === 'front') this.drawFront();
    else this.drawSeats();
    c.restore();
    // 장면이 바뀌면 어둠에서 밝아진다 (위아래 띠까지 함께)
    c.setTransform(1, 0, 0, 1, 0, 0);
    const fade = 1 - clamp01(this.st / 0.45);
    if (fade > 0) {
      c.fillStyle = `rgba(12,9,16,${fade})`;
      c.fillRect(0, 0, cw, ch);
    }
    if (this.covering) {
      c.fillStyle = `rgba(12,9,16,${0.7 * clamp01(this.coverT / 0.3)})`;
      c.fillRect(0, 0, cw, ch);
    }
  }

  private rect(x: number, y: number, w: number, h: number, col: string) {
    this.c.fillStyle = col;
    this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  private circle(x: number, y: number, r: number, col: string) {
    const c = this.c;
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  private text(s: string, x: number, y: number, size: number, col: string, align: CanvasTextAlign = 'left') {
    const c = this.c;
    c.font = `${size}px Galmuri, monospace`;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.fillText(s, x, y);
  }

  // 밝은 배경 위에서도 읽히도록 그림자를 깐 글씨
  private textShadow(s: string, x: number, y: number, size: number, col: string, align: CanvasTextAlign = 'left') {
    this.text(s, x + 2, y + 2, size, 'rgba(20,14,24,0.85)', align);
    this.text(s, x, y, size, col, align);
  }

  // 그림의 아래 가운데를 (x, y)에 맞춰 k배로 그린다
  private img(src: HTMLCanvasElement, x: number, y: number, k = 1, flip = false) {
    const c = this.c;
    const w = src.width * k;
    const h = src.height * k;
    if (flip) {
      c.save();
      c.translate(Math.round(x), 0);
      c.scale(-1, 1);
      c.drawImage(src, Math.round(-w / 2), Math.round(y - h), w, h);
      c.restore();
    } else c.drawImage(src, Math.round(x - w / 2), Math.round(y - h), w, h);
  }

  private drawHero(x: number, y: number, k: number, frame = 0) {
    const f = this.hero.frames[frame % this.hero.frames.length];
    this.img(f, x, y, k);
    if (this.hat && this.hatId) {
      const hc = this.hat;
      this.c.drawImage(hc, Math.round(x - (hc.width * k) / 2), Math.round(y - f.height * k + (3 + hatOffset(this.hatId)) * k), hc.width * k, hc.height * k);
    }
  }

  // 빌런: 아래 가운데 기준 (x, y)
  private villainFrame(tier: Villain) {
    const s = bossSprite(tier);
    return s.frames[Math.floor(this.t * 3) % s.frames.length];
  }

  // 말하는 사람만 밝게: 나머지는 어둡게 가라앉는다
  private spot(x: number, y: number, r: number, a: number) {
    const c = this.c;
    const g = c.createRadialGradient(x, y, r * 0.55, x, y, r * 1.5);
    g.addColorStop(0, 'rgba(8,5,18,0)');
    g.addColorStop(1, `rgba(8,5,18,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, this.W, H);
  }

  private glow(x: number, y: number, r: number, col: string) {
    const c = this.c;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.globalCompositeOperation = 'source-over';
  }

  // ===== 1. 우리 집, 새벽 5시 50분 =====
  private drawRoom() {
    const W = this.W;
    const cx = W / 2;
    const t = this.t;
    const b = this.beat;
    const bt = this.bt;
    const s = sprites();
    this.rect(0, 0, W, H, '#221c38');
    for (let x = (cx % 48) - 48; x < W; x += 48) this.rect(x, 0, 24, 392, '#251f3d');
    this.rect(0, 392, W, 8, '#3a3254');
    this.rect(0, 400, W, 140, '#2e2844');
    for (let y = 422; y < H; y += 30) this.rect(0, y, W, 3, '#28223c');

    // 창문: 아직 깜깜한 새벽 하늘
    const wx = cx - 330;
    const wy = 64;
    const ww = 190;
    const wh = 160;
    this.rect(wx - 10, wy - 10, ww + 20, wh + 20, '#4a3f62');
    this.rect(wx, wy, ww, wh, '#0e1134');
    this.rect(wx, wy + wh - 44, ww, 44, '#1a1a48');
    this.rect(wx, wy + wh - 18, ww, 18, '#2e2458');
    for (let i = 0; i < 16; i++) {
      if (Math.sin(t * 2.2 + i * 1.7) < -0.5) continue;
      this.rect(wx + 8 + hash(i) * (ww - 16), wy + 6 + hash(i + 30) * (wh - 64), 3, 3, '#fff6c8');
    }
    this.circle(wx + 146, wy + 38, 15, '#fff2b0');
    this.circle(wx + 139, wy + 33, 13, '#0e1134');
    this.rect(wx + ww / 2 - 4, wy, 8, wh, '#4a3f62');
    this.rect(wx, wy + wh / 2 - 4, ww, 8, '#4a3f62');
    this.rect(wx - 16, wy + wh + 10, ww + 32, 8, '#5a4e74');

    // 달력: 11월 19일에 빨간 동그라미
    const kx = cx - 72;
    const ky = 56;
    this.rect(kx + 4, ky + 4, 144, 134, 'rgba(0,0,0,0.3)');
    this.rect(kx, ky, 144, 134, '#f4f0e4');
    this.rect(kx, ky, 144, 26, '#d8434a');
    this.text('2026 · 11월', kx + 72, ky + 14, 13, '#ffffff', 'center');
    this.rect(kx + 66, ky - 8, 12, 12, '#3a3254');
    for (let d = 1; d <= 30; d++) {
      // 2026년 11월 1일은 일요일
      const col = (d - 1) % 7;
      const row = Math.floor((d - 1) / 7);
      const x = kx + 9 + col * 18;
      const y = ky + 34 + row * 19;
      const past = d < 19;
      this.text(String(d), x + 8, y + 8, 9, col === 0 ? '#d8434a' : past ? '#b8b0a0' : '#3a3448', 'center');
      if (past) this.rect(x + 2, y + 8, 12, 2, '#c8a8a8');
      if (d === 19) {
        const c = this.c;
        c.strokeStyle = '#e8283a';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(x + 8, y + 8, 10 + Math.sin(t * 4) * 0.8, 0, Math.PI * 2);
        c.stroke();
      }
    }
    this.rect(kx + 84, ky + 140, 64, 20, '#e8283a');
    this.text('D-DAY', kx + 116, ky + 150, 12, '#ffffff', 'center');

    // 준비물 쪽지
    const nx = cx + 104;
    const ny = 52;
    this.rect(nx + 4, ny + 4, 190, 168, 'rgba(0,0,0,0.3)');
    this.rect(nx, ny, 190, 168, '#fff0a0');
    this.rect(nx, ny, 190, 8, '#ffe46a');
    this.circle(nx + 95, ny + 6, 6, '#e8383f');
    this.text('수능 준비물', nx + 95, ny + 26, 15, '#3a2a1a', 'center');
    const items = ['수험표', '신분증', '아날로그 시계', '도시락 · 물', '휴대전화 → 제출'];
    const ticks = b < BEAT.check ? 0 : b === BEAT.check ? Math.min(5, Math.floor((bt - 0.5) / 0.4) + 1) : 5;
    items.forEach((it, i) => {
      const y = ny + 52 + i * 23;
      this.rect(nx + 14, y - 6, 12, 12, '#ffffff');
      this.rect(nx + 14, y - 6, 12, 2, '#6a5a3a');
      this.rect(nx + 14, y + 4, 12, 2, '#6a5a3a');
      this.rect(nx + 14, y - 6, 2, 12, '#6a5a3a');
      this.rect(nx + 24, y - 6, 2, 12, '#6a5a3a');
      this.text(it, nx + 34, y, 12, i === 4 ? '#c8343a' : '#3a2a1a');
      if (i < ticks) {
        if (i === 4) this.text('✕', nx + 20, y, 14, '#e8283a', 'center');
        else this.text('✓', nx + 21, y - 1, 16, '#2f8a5a', 'center');
      }
    });

    // 침대
    const bx = cx - 340;
    const by = 330;
    this.rect(bx, by - 18, 18, 110, '#5a3e2c');
    this.rect(bx, by + 40, 230, 52, '#5a3e2c');
    this.rect(bx + 18, by + 22, 212, 22, '#e8e4f4');
    this.rect(bx + 24, by + 6, 60, 22, '#f8f6ff');
    const asleep = b === BEAT.alarm;
    const ringing = asleep && bt > 0.5;
    if (asleep) {
      // 이불 속에서 자는 주인공 (머리가 베개 위)
      const f = this.hero.frames[0];
      const c = this.c;
      c.save();
      c.translate(Math.round(bx + 92 + (ringing ? Math.sin(t * 40) * 2 : 0)), Math.round(by + 16));
      c.rotate(-Math.PI / 2);
      c.drawImage(f, Math.round(-f.width), Math.round(-f.height), f.width * 2, f.height * 2);
      c.restore();
      this.rect(bx + 96, by + 2 + (ringing ? Math.sin(t * 30) * 2 : 0), 132, 42, '#3a5ab0');
      for (let i = 0; i < 6; i++) this.rect(bx + 104 + i * 21, by + 4, 8, 38, '#4a6ac8');
      if (!ringing) for (let i = 0; i < 3; i++) this.text('Z', bx + 70 + i * 16 + Math.sin(t * 2 + i) * 3, by - 26 - i * 16 - ((t * 10) % 8), 12 + i * 3, `rgba(220,220,255,${0.9 - i * 0.2})`, 'center');
    } else {
      // 벌떡 일어난 뒤의 이불
      this.rect(bx + 96, by + 14, 120, 30, '#3a5ab0');
      this.rect(bx + 150, by + 4, 60, 20, '#3a5ab0');
      for (let i = 0; i < 5; i++) this.rect(bx + 104 + i * 22, by + 16, 8, 28, '#4a6ac8');
    }

    // 책상 · 스탠드 · 자명종 · 준비물
    const dx0 = cx + 96;
    const dTop = 300;
    this.glow(dx0 + 178, dTop - 10, 170, 'rgba(255,214,130,0.32)');
    this.rect(dx0, dTop, 234, 14, '#a8743e');
    this.rect(dx0, dTop + 14, 234, 6, '#7a522a');
    this.rect(dx0 + 10, dTop + 20, 12, 82, '#7a522a');
    this.rect(dx0 + 212, dTop + 20, 12, 82, '#7a522a');
    this.rect(dx0 + 120, dTop + 20, 104, 42, '#8a5e32');
    this.rect(dx0 + 162, dTop + 38, 18, 4, '#d8b070');
    this.img(s.lamp.frames[0], dx0 + 206, dTop + 2, 2);
    this.img(s.books.frames[0], dx0 + 150, dTop + 2, 1);
    this.img(ART.lunch, dx0 + 96, dTop + 2, 1);
    this.img(ART.ticket, dx0 + 104, dTop - 24, 1);
    const shakeX = ringing ? (Math.floor(t * 30) % 2 ? 3 : -3) : 0;
    this.img(ART.alarm, dx0 + 36 + shakeX, dTop + 2, 1);
    if (ringing) {
      this.text('따르르릉!!', dx0 + 40 + shakeX, dTop - 58 - Math.abs(Math.sin(t * 12)) * 4, 18, '#ffe46a', 'center');
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i - 1) * 0.7;
        this.rect(dx0 + 36 + Math.cos(a) * 34, dTop - 18 + Math.sin(a) * 30, 4, 4, '#ffe46a');
      }
    }

    // 일어난 주인공
    if (!asleep) {
      const jump = b === BEAT.ready ? Math.abs(Math.sin(Math.min(bt, 0.8) * 8)) * 10 : 0;
      this.drawHero(cx - 24, 452 - jump, 2);
      if (b === BEAT.wake && bt < 1.2) this.text('!', cx - 24, 300 - Math.min(bt, 0.2) * 40, 26, '#ffe46a', 'center');
      if (b === BEAT.news && bt > 1.5) this.text('?', cx - 24, 316 - Math.abs(Math.sin(t * 5)) * 4, 24, '#ffe46a', 'center');
    }

    // 라디오 뉴스 속보: 시험 이틀 전에 쏟아진 'AI 커닝' 대책 (다음 대사에서 위로 빠진다)
    if (b === BEAT.news) this.newsCard(cx, ease(bt / 0.45));
    else if (b === BEAT.hoodie && bt < 0.45) this.newsCard(cx, 1 - ease(bt / 0.4));
    if (b === BEAT.hoodie) this.hoodieBubble(cx, bt);
  }

  // 뉴스 속보 자막 (k: 0 화면 위 → 1 제자리)
  private newsCard(cx: number, k: number) {
    const t = this.t;
    const c = this.c;
    const w = 404;
    const h = 126;
    const x = cx - w / 2;
    const y = lerp(-h - 12, 30, k);
    this.rect(x + 6, y + 6, w, h, 'rgba(0,0,0,0.4)');
    this.rect(x, y, w, h, '#fbfaf4');
    this.rect(x, y, w, 30, '#c8202e');
    this.rect(x + 12, y + 9, 12, 12, Math.floor(t * 3) % 2 ? '#ffffff' : '#ff9a9a');
    this.text('속보', x + 32, y + 15, 16, '#ffffff');
    this.text('06:00 라디오 뉴스', x + 80, y + 16, 12, '#ffd8d8');
    // 소리 막대
    for (let i = 0; i < 6; i++) {
      const bh = 4 + Math.abs(Math.sin(t * 11 + i * 1.7)) * 14;
      this.rect(x + w - 64 + i * 8, y + 24 - bh, 5, bh, '#ffffff');
    }
    this.text('‘AI 커닝’ 막는다!', x + 16, y + 52, 22, '#1f1d2b');
    this.text('단추마다 스티커 · 소매 걷기 · 안경 전수 점검', x + 16, y + 84, 13, '#3a3448');
    this.text('시험 이틀 전 발표 · 오늘 전 국민 재난문자도', x + 16, y + 108, 12, '#c8202e');
    // 작은 라디오와 퍼지는 소리
    const rx = x + w - 70;
    const ry = y + 40;
    this.rect(rx + 40, ry - 8, 2, 10, '#4a4858');
    this.rect(rx, ry, 52, 30, '#5a4e74');
    this.rect(rx + 4, ry + 4, 24, 22, '#3a3254');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) this.rect(rx + 7 + i * 7, ry + 7 + j * 6, 3, 3, '#8a7ab0');
    this.rect(rx + 33, ry + 6, 14, 6, '#ffe46a');
    this.circle(rx + 40, ry + 20, 4, '#c8c0e0');
    c.strokeStyle = 'rgba(200,32,46,0.75)';
    c.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const r = 8 + ((t * 24 + i * 9) % 18);
      c.globalAlpha = 1 - r / 28;
      c.beginPath();
      c.arc(rx - 4, ry + 15, r, Math.PI * 0.75, Math.PI * 1.25);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // 생각 풍선: 단추가 없으면 붙일 스티커도 없다
  private hoodieBubble(cx: number, bt: number) {
    const T0 = 0.8;
    if (bt < T0) return;
    const c = this.c;
    const dots: [number, number, number][] = [
      [cx - 44, 346, 4],
      [cx - 58, 336, 6],
    ];
    dots.forEach(([x, y, r], i) => {
      if (bt < T0 + i * 0.08) return;
      this.circle(x, y, r + 2, '#1a1424');
      this.circle(x, y, r, '#ffffff');
    });
    const k = ease((bt - T0 - 0.16) / 0.22);
    if (k <= 0) return;
    c.globalAlpha = k;
    const w = 156;
    const h = 82;
    const x = cx - 232;
    const y = 248 + (1 - k) * 8;
    this.rect(x + 4, y, w - 8, h, '#1a1424');
    this.rect(x, y + 4, w, h - 8, '#1a1424');
    this.rect(x + 2, y + 2, w - 4, h - 4, '#1a1424');
    this.rect(x + 5, y + 3, w - 10, h - 6, '#ffffff');
    this.rect(x + 3, y + 5, w - 6, h - 10, '#ffffff');
    this.img(ART.hoodie, x + 46, y + 72, 1);
    this.text('단추', x + 118, y + 26, 15, '#3a3448', 'center');
    this.text('0개!', x + 118, y + 54, 21, '#2f8a5a', 'center');
    c.globalAlpha = 1;
  }

  // ===== 2. 시험장 교문, 아침 7시 50분 =====
  private drawGate() {
    const W = this.W;
    const cx = W / 2;
    const t = this.t;
    const b = this.beat;
    const bt = this.bt;
    const c = this.c;
    const sky = c.createLinearGradient(0, 0, 0, 300);
    sky.addColorStop(0, '#7fb0e8');
    sky.addColorStop(1, '#ffdcb4');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, 300);
    this.circle(cx + 300, 70, 28, '#fff4c8');
    for (let i = 0; i < 4; i++) {
      const x = ((hash(i) * W + t * (6 + i * 2)) % (W + 160)) - 80;
      const y = 24 + i * 22;
      this.rect(x, y, 70, 12, 'rgba(255,255,255,0.8)');
      this.rect(x + 14, y - 8, 36, 10, 'rgba(255,255,255,0.8)');
    }

    // 학교 건물과 수능 현수막
    this.rect(cx - 440, 104, 880, 14, '#b8a888');
    this.rect(cx - 430, 118, 860, 190, '#ecdcc0');
    for (let row = 0; row < 2; row++) {
      for (let x = cx - 410; x < cx + 400; x += 60) {
        this.rect(x, 178 + row * 60, 38, 30, '#7a6a58');
        this.rect(x + 3, 181 + row * 60, 32, 24, '#9cc0e0');
        this.rect(x + 3, 181 + row * 60, 32, 6, '#c8e0f4');
      }
    }
    this.rect(cx - 282, 126, 564, 38, '#d8283a');
    this.rect(cx - 278, 130, 556, 30, '#ffffff');
    this.text('2027학년도 대학수학능력시험 제14시험장', cx, 145, 17, '#c8202e', 'center');

    // 담장과 교문
    this.rect(0, 296, W, 8, '#d8d0c0');
    this.rect(0, 304, W, 38, '#b05a40');
    for (let y = 312; y < 342; y += 10) for (let x = ((y / 10) % 2) * 16 - 16; x < W; x += 32) this.rect(x, y, 2, 8, '#8a4430');
    this.rect(0, 320, W, 2, '#8a4430');
    this.rect(0, 330, W, 2, '#8a4430');
    this.rect(cx - 84, 296, 168, 46, '#dcc496');
    for (const px of [cx - 114, cx + 84]) {
      this.rect(px, 232, 30, 110, '#a8a8b2');
      this.rect(px - 4, 226, 38, 10, '#c8c8d0');
      this.rect(px + 24, 236, 6, 106, '#8a8a94');
    }
    // 교패 (세로)
    this.rect(cx - 109, 246, 20, 84, '#2a2a34');
    [...'한별고등학교'].forEach((ch, i) => this.text(ch, cx - 99, 254 + i * 13, 11, '#f4f1e6', 'center'));

    // 보도 · 도로
    this.rect(0, 342, W, 84, '#c9c3b6');
    for (let x = (cx % 40) - 40; x < W; x += 40) this.rect(x, 342, 2, 84, '#b4aea2');
    this.rect(0, 384, W, 2, '#b4aea2');
    this.rect(0, 424, W, 8, '#e8e4dc');
    this.rect(0, 432, W, 108, '#55565f');
    for (let x = (cx % 90) - 90; x < W; x += 90) this.rect(x, 488, 46, 5, '#f4f1e6');

    // 입실 안내판
    const sx = cx - 260;
    this.rect(sx + 10, 338, 6, 64, '#5a5a64');
    this.rect(sx + 94, 338, 6, 64, '#5a5a64');
    this.rect(sx, 270, 110, 72, '#c8202e');
    this.rect(sx + 4, 274, 102, 64, '#ffffff');
    this.text('수험생 입실', sx + 55, 292, 14, '#2a2a34', 'center');
    this.text('08:10 까지', sx + 55, 318, 16, '#c8202e', 'center');

    // 후배 응원단: 현수막을 들고 폴짝폴짝
    const cheering = b === BEAT.cheer;
    const bxn = cx + 92;
    const bw = 230;
    const hops = this.kids.map((_, i) => Math.abs(Math.sin(t * (cheering ? 9 : 4) + i * 1.3)) * (cheering ? 14 : 3));
    this.kids.forEach((k, i) => this.img(k.frames[0], cx + 128 + i * 74, 426 - hops[i], 2));
    const wave = cheering ? Math.sin(t * 9) * 3 : 0;
    this.rect(bxn, 360 + wave, bw, 34, '#e0453a');
    this.rect(bxn + 3, 363 + wave, bw - 6, 28, '#ffffff');
    this.text('선배님 수능 대박!!', bxn + bw / 2, 377 + wave, 15, '#d8283a', 'center');
    if (cheering) {
      const cols = ['#ffd23f', '#ff8aa0', '#7ad0ff', '#7dff9a'];
      for (let i = 0; i < 24; i++) {
        const x = bxn - 20 + hash(i) * (bw + 40) + Math.sin(t * 3 + i) * 8;
        const y = 250 + ((t * 90 + hash(i + 9) * 200) % 170);
        this.rect(x, y, 5, 5, cols[i % cols.length]);
      }
    }

    // 주인공: 교문 앞까지 걸어온다
    const walking = b === BEAT.walk && bt < 2.2;
    const hx = b === BEAT.walk ? lerp(cx - 400, cx - 30, ease(bt / 2.2)) : cx - 30;
    this.drawHero(hx, 428, 2, walking ? Math.floor(t * 8) % 4 : 0);
    if (b === BEAT.gift) {
      // 받은 엿과 찹쌀떡
      const y = 352 - Math.min(bt, 0.3) * 30;
      for (let i = 0; i < 3; i++) this.rect(hx + 44 + i * 7, y - 22 + i * 2, 5, 26, '#d89a3a');
      this.rect(hx + 70, y - 12, 30, 20, '#ffffff');
      this.rect(hx + 70, y - 4, 30, 4, '#ff7aa0');
      this.rect(hx + 83, y - 12, 4, 20, '#ff7aa0');
      this.textShadow('엿 · 찹쌀떡 GET!', hx + 60, y - 40, 12, '#ffffff', 'center');
    }

    // 경찰 오토바이 긴급 수송
    if (b >= BEAT.police) {
      const arrive = b === BEAT.police ? ease(bt / 1.4) : 1;
      const x = lerp(W + 140, cx + 190, arrive);
      const bump = b === BEAT.police && arrive < 1 ? Math.abs(Math.sin(t * 20)) * 2 : 0;
      const by = 520 - bump;
      this.img(this.rider.frames[0], x + 26, by - 26, 1);
      this.img(ART.rider, x - 4, by - 26, 1);
      this.img(ART.bike[Math.floor(t * 6) % 2], x, by, 1);
      const lightX = x + 32;
      this.glow(lightX, by - 52, 46, Math.floor(t * 6) % 2 ? 'rgba(80,120,255,0.55)' : 'rgba(255,60,60,0.55)');
      if (b === BEAT.police) this.textShadow('삐뽀삐뽀~', x + 10, by - 104 - Math.abs(Math.sin(t * 8)) * 4, 15, '#ffffff', 'center');
      this.rect(x - 40, by - 4, 84, 6, 'rgba(0,0,0,0.25)');
    }
  }

  // ===== 3. 제12시험실 앞, 8시 10분 =====
  private drawFront() {
    const W = this.W;
    const cx = W / 2;
    const t = this.t;
    const b = this.beat;
    const bt = this.bt;
    const c = this.c;
    const who = SCRIPT[b].who;
    this.rect(0, 0, W, 342, '#e6dec8');
    for (let x = (cx % 64) - 64; x < W; x += 64) this.rect(x, 0, 2, 342, '#ddd4bc');
    this.rect(0, 336, W, 8, '#8a5a2e');
    this.rect(0, 344, W, 52, '#a87a4a');
    for (let x = (cx % 80) - 80; x < W; x += 80) this.rect(x, 344, 3, 52, '#946a3e');
    this.rect(0, 396, W, 144, '#c09060');
    for (let y = 410; y < H; y += 26) this.rect(0, y, W, 2, '#a87848');

    // 방송 스피커 · 태극기 · 시계
    const spx = cx - 300;
    this.rect(spx, 24, 54, 42, '#7a5a3a');
    this.rect(spx + 6, 30, 42, 30, '#5a4028');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) this.rect(spx + 10 + i * 10, 34 + j * 9, 4, 4, '#3a2818');
    if (who === 'broadcast') {
      c.strokeStyle = 'rgba(184,122,16,0.8)';
      c.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const r = 14 + ((t * 30 + i * 12) % 36);
        c.globalAlpha = 1 - r / 50;
        c.beginPath();
        c.arc(spx + 54, 45, r, -0.7, 0.7);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    this.taegukgi(cx - 38, 18, 76, 50);
    this.wallClock(cx + 270, 46, 24, 8, 10);

    // 칠판: 시험실 안내
    const bl = cx - 292;
    this.rect(bl - 8, 82, 600, 230, '#9a9aa4');
    this.rect(bl, 90, 584, 214, '#2f5a46');
    this.rect(bl, 90, 584, 4, '#3a6a54');
    this.rect(bl - 12, 304, 608, 10, '#8a8a94');
    this.rect(bl + 60, 300, 18, 5, '#ffffff');
    this.rect(bl + 90, 300, 14, 5, '#ffe46a');
    const chalk = '#eef0e4';
    this.text('제12시험실', bl + 22, 126, 28, '#ffe9a0');
    this.text('1교시  국어 영역', bl + 22, 174, 19, chalk);
    this.text('08:40 ~ 10:00', bl + 22, 206, 19, chalk);
    this.text('정숙', bl + 22, 262, 24, '#ff9a9a');
    this.rect(cx - 8, 112, 2, 170, 'rgba(238,240,228,0.35)');
    const rules = ['· 휴대전화 · 전자기기 제출', '· 수험표 · 신분증 책상 위', '· 시계는 아날로그만', '· 답안은 컴퓨터용 사인펜'];
    rules.forEach((r, i) => this.text(r, cx + 8, 132 + i * 38, 16, chalk));

    // 문 (넓은 화면에서만 보인다) · 좌석 배치도
    const doorX = cx + 330;
    this.rect(doorX, 110, 92, 286, '#8a6a4a');
    this.rect(doorX + 8, 118, 76, 278, '#a8845a');
    this.rect(doorX + 18, 132, 56, 48, '#c8e0f0');
    this.rect(doorX + 16, 200, 60, 70, '#ffffff');
    this.text('좌석배치도', doorX + 46, 210, 9, '#2a2a34', 'center');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) this.rect(doorX + 22 + i * 13, 222 + j * 11, 9, 7, '#c8d4e8');

    // 정감독관과 교탁, 봉인된 문제지 봉투
    const p1 = proctorSprite(0);
    const p1x = cx - 160;
    this.img(p1.frames[who === 'proctor' ? Math.floor(t * 2) % 2 : 0], p1x, 404, 3);
    this.rect(p1x - 100, 330, 200, 14, '#b88050');
    this.rect(p1x - 94, 344, 188, 58, '#9a6a3a');
    this.rect(p1x - 80, 354, 160, 38, '#8a5e32');
    // 얼굴을 가리지 않게 봉투는 왼쪽, 사인펜 상자는 오른쪽 끝에
    for (let i = 0; i < 3; i++) {
      this.rect(p1x - 98 + i * 3, 312 - i * 6, 58, 18, i % 2 ? '#d8c49a' : '#e4d2aa');
      this.rect(p1x - 98 + i * 3, 312 - i * 6, 58, 3, '#b8a070');
    }
    this.circle(p1x - 56, 297, 6, '#d8283a');
    this.textShadow('문제지', p1x - 70, 284, 11, '#fff6d0', 'center');
    this.rect(p1x + 46, 316, 46, 14, '#2a2a34');
    for (let i = 0; i < 5; i++) this.rect(p1x + 49 + i * 9, 309, 4, 9, '#1a1a22');
    this.textShadow('사인펜', p1x + 69, 298, 10, '#fff6d0', 'center');

    // 부감독관과 휴대전화 제출 상자
    const p2 = proctorSprite(1);
    const p2x = cx + 150;
    this.img(p2.frames[0], p2x, 480, 3);
    // 위급재난문자가 오면 상자 속 휴대전화가 한꺼번에 울린다
    const ringing = b === BEAT.alert && bt >= ALERT_AT;
    const buzz = ringing ? (Math.floor(t * 30) % 2 ? 2 : -2) : 0;
    const boxX = p2x + 52 + buzz;
    const boxY = 430;
    if (ringing) this.glow(boxX + 48, boxY + 6, 96, `rgba(255,50,50,${0.4 + Math.sin(t * 14) * 0.15})`);
    // 제출 안내가 나오면 휴대전화가 하나씩 상자에 떨어진다
    let phones = b > BEAT.phones ? 5 : 1;
    let fall = 1;
    if (b === BEAT.phones && bt >= 0.5) {
      const k = (bt - 0.5) / 0.45;
      phones = Math.min(5, 2 + Math.floor(k));
      fall = k >= 4 ? 1 : clamp01(((k % 1) * 0.45) / 0.25);
    }
    for (let i = 0; i < phones; i++) {
      const y = lerp(boxY - 110, boxY - 12, ease(i === phones - 1 ? fall : 1));
      this.rect(boxX + 10 + i * 15, y, 12, 22, '#2a2a34');
      const lit = ringing && Math.floor(t * 8 + i) % 2 === 0;
      this.rect(boxX + 12 + i * 15, y + 2, 8, 14, lit ? '#ff4a4a' : ['#7ad0ff', '#ffd23f', '#7dff9a', '#ff8aa0', '#c89aff'][i]);
    }
    this.rect(boxX, boxY, 96, 50, '#8a9aaa');
    this.rect(boxX, boxY, 96, 6, '#a8b8c8');
    this.rect(boxX + 10, boxY + 16, 76, 22, '#ffffff');
    this.text('휴대전화 제출', boxX + 48, boxY + 27, 10, '#c8202e', 'center');
    this.rect(boxX + 4, boxY + 50, 88, 5, 'rgba(0,0,0,0.2)');

    if (ringing) this.textShadow('위이잉!', boxX + 48, boxY - 32 - Math.abs(Math.sin(t * 16)) * 3, 17, '#ffe46a', 'center');

    // 올해 새로 생긴 점검 · 본인 확인(수험표) · 위급재난문자 화면
    if (b === BEAT.sticker) this.checkCard(cx, bt);
    if (b === BEAT.ticket) this.ticketCard(cx, bt);
    if (ringing) this.alertCard(cx, bt - ALERT_AT);
  }

  // 'AI 커닝' 방지 점검: 단추마다 스티커 · 양쪽 소매 걷기 · 안경 벗어 보이기
  private checkCard(cx: number, bt: number) {
    const c = this.c;
    const w = 372;
    const h = 214;
    const x = cx - w / 2;
    const y = lerp(H + 10, 228, ease(bt / 0.45));
    this.rect(x + 6, y + 6, w, h, 'rgba(0,0,0,0.35)');
    this.rect(x, y, w, h, '#fbfaf4');
    this.rect(x, y, w, 34, '#34405e');
    this.text('AI 커닝 방지 점검', cx, y + 17, 15, '#ffffff', 'center');
    const pw = 108;
    const gap = 12;
    const px0 = x + (w - pw * 3 - gap * 2) / 2;
    const py = y + 44;
    const ph = 136;
    const labels = ['단추마다 스티커', '양쪽 소매 걷기', '안경 벗어 보이기'];
    labels.forEach((l, i) => {
      const px = px0 + i * (pw + gap);
      this.rect(px, py, pw, ph, '#eee8d6');
      this.text(l, px + pw / 2, py + ph - 14, 12, '#3a3448', 'center');
    });
    // 1) 셔츠 단추 셋에 스티커가 탁 탁 탁
    {
      const sx = px0 + pw / 2;
      this.rect(sx - 40, py + 22, 12, 50, '#6a7ab0');
      this.rect(sx + 28, py + 22, 12, 50, '#6a7ab0');
      this.rect(sx - 30, py + 16, 60, 90, '#6a7ab0');
      this.rect(sx - 12, py + 12, 24, 10, '#f4f4f8');
      this.rect(sx - 1, py + 22, 2, 84, '#3a4a7a');
      for (let j = 0; j < 3; j++) {
        const by = py + 36 + j * 24;
        this.circle(sx, by, 4, '#e8e4d8');
        const tj = 0.6 + j * 0.16;
        if (bt < tj) continue;
        const pop = 1 + 0.8 * (1 - clamp01((bt - tj) / 0.12));
        this.circle(sx, by, 9 * pop, '#b88a10');
        this.circle(sx, by, 8 * pop, '#ffd23f');
      }
    }
    // 2) 양쪽 소매를 걷어 손목을 보여 준다 (시계도 이어폰도 없음)
    {
      const px = px0 + pw + gap;
      const roll = ease((bt - 1.1) / 0.35);
      for (let j = 0; j < 2; j++) {
        const ay = py + 34 + j * 40;
        this.rect(px + 12, ay, 76, 14, '#f6cfa6');
        this.rect(px + 86, ay - 3, 12, 20, '#f6cfa6');
        const sl = lerp(76, 30, roll);
        this.rect(px + 8, ay - 3, sl, 20, '#6a7ab0');
        this.rect(px + 8 + sl - 6, ay - 4, 8, 22, '#4a5a90');
      }
      if (bt > 1.5) this.text('✓', px + pw - 14, py + 16, 18, '#2f8a5a', 'center');
    }
    // 3) 안경: 돋보기로 훑고 나면 '통과'
    {
      const sx = px0 + (pw + gap) * 2 + pw / 2;
      const gy = py + 56;
      c.fillStyle = 'rgba(160,210,255,0.5)';
      c.beginPath();
      c.arc(sx - 20, gy, 15, 0, Math.PI * 2);
      c.arc(sx + 20, gy, 15, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#1a1424';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(sx - 20, gy, 15, 0, Math.PI * 2);
      c.moveTo(sx + 35, gy);
      c.arc(sx + 20, gy, 15, 0, Math.PI * 2);
      c.moveTo(sx - 5, gy - 2);
      c.lineTo(sx + 5, gy - 2);
      c.moveTo(sx - 35, gy - 4);
      c.lineTo(sx - 44, gy - 10);
      c.moveTo(sx + 35, gy - 4);
      c.lineTo(sx + 44, gy - 10);
      c.stroke();
      if (bt < 1.9) {
        const mx = sx - 26 + ((bt * 1.4) % 1) * 52;
        c.strokeStyle = '#7a5a3a';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(mx, gy + 4, 11, 0, Math.PI * 2);
        c.moveTo(mx + 8, gy + 12);
        c.lineTo(mx + 18, gy + 24);
        c.stroke();
      } else {
        const k = Math.max(1, 1.8 - (bt - 1.9) * 6);
        c.save();
        c.translate(sx, gy + 30);
        c.rotate(-0.18);
        c.scale(k, k);
        c.globalAlpha = 0.9;
        c.strokeStyle = '#e8283a';
        c.lineWidth = 3;
        c.strokeRect(-26, -13, 52, 26);
        this.text('통과', 0, 1, 15, '#e8283a', 'center');
        c.restore();
      }
    }
    this.text('※ 시험 이틀 전에 새로 생긴 규칙입니다', x + 14, y + h - 17, 11, '#7d7a8c');
  }

  // 위급재난문자 화면 (at: 울린 뒤 흐른 시간)
  private alertCard(cx: number, at: number) {
    const c = this.c;
    const w = 300;
    const h = 150;
    const k = ease(at / 0.2);
    const shake = at < 1.2 ? (Math.floor(at * 30) % 2 ? 3 : -3) : 0;
    const x = cx - w / 2 + shake;
    const y = 112 + (1 - k) * 30;
    c.globalAlpha = k;
    this.rect(x - 10, y - 10, w + 20, h + 20, '#1a1a22');
    this.rect(x - 6, y - 6, w + 12, h + 12, '#2a2a34');
    this.rect(x, y, w, h, '#fbfaf4');
    this.rect(x, y, w, 30, '#e8283a');
    c.fillStyle = '#ffe46a';
    c.beginPath();
    c.moveTo(x + 22, y + 6);
    c.lineTo(x + 33, y + 25);
    c.lineTo(x + 11, y + 25);
    c.closePath();
    c.fill();
    this.text('!', x + 22, y + 18, 12, '#1a1424', 'center');
    this.text('위급재난문자', x + 42, y + 15, 15, '#ffffff');
    this.text('방금', x + w - 12, y + 16, 11, '#ffd8d8', 'right');
    this.text('[수능] 지금 이 문자가 울린 수험생은', x + 14, y + 52, 13, '#1f1d2b');
    this.text('휴대전화를 안 낸 겁니다.', x + 14, y + 76, 13, '#1f1d2b');
    this.text('감독관에게 바로 제출하세요.', x + 14, y + 100, 13, '#1f1d2b');
    this.text('※ 전 국민에게 발송됨', x + 14, y + 128, 12, '#c8202e');
    c.globalAlpha = 1;
  }

  private taegukgi(x: number, y: number, w: number, h: number) {
    const c = this.c;
    this.rect(x - 5, y - 5, w + 10, h + 10, '#6a4a2a');
    this.rect(x, y, w, h, '#ffffff');
    const cx = x + w / 2;
    const cy = y + h / 2;
    const r = h * 0.25;
    c.save();
    c.translate(cx, cy);
    c.rotate(Math.atan2(h, w));
    c.fillStyle = '#cd2e3a';
    c.beginPath();
    c.arc(0, 0, r, Math.PI, 0);
    c.fill();
    c.fillStyle = '#0047a0';
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI);
    c.fill();
    c.fillStyle = '#cd2e3a';
    c.beginPath();
    c.arc(-r / 2, 0, r / 2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#0047a0';
    c.beginPath();
    c.arc(r / 2, 0, r / 2, 0, Math.PI * 2);
    c.fill();
    c.restore();
    // 네 귀퉁이의 괘
    const bars = (bx: number, by: number, ang: number) => {
      c.save();
      c.translate(bx, by);
      c.rotate(ang);
      c.fillStyle = '#1a1424';
      for (let i = 0; i < 3; i++) c.fillRect(-5, -5 + i * 4, 10, 2);
      c.restore();
    };
    const a = Math.atan2(h, w);
    bars(x + w * 0.2, y + h * 0.22, a - Math.PI / 2);
    bars(x + w * 0.8, y + h * 0.78, a - Math.PI / 2);
    bars(x + w * 0.8, y + h * 0.22, -a + Math.PI / 2);
    bars(x + w * 0.2, y + h * 0.78, -a + Math.PI / 2);
  }

  private wallClock(x: number, y: number, r: number, hh: number, mm: number) {
    const c = this.c;
    this.circle(x, y, r + 4, '#2a2a34');
    this.circle(x, y, r, '#fffdf6');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.rect(x + Math.cos(a) * (r - 4) - 1, y + Math.sin(a) * (r - 4) - 1, 3, 3, '#4a4858');
    }
    c.strokeStyle = '#1a1424';
    c.lineCap = 'round';
    const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2;
    const ma = (mm / 60) * Math.PI * 2 - Math.PI / 2;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(ha) * r * 0.5, y + Math.sin(ha) * r * 0.5);
    c.stroke();
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(ma) * r * 0.78, y + Math.sin(ma) * r * 0.78);
    c.stroke();
    // 초침
    const sa = ((this.t * 6) % 60) / 60 * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = '#e8283a';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(sa) * r * 0.85, y + Math.sin(sa) * r * 0.85);
    c.stroke();
    this.circle(x, y, 2, '#e8283a');
  }

  private ticketCard(cx: number, bt: number) {
    const w = 330;
    const h = 214;
    const x = cx - w / 2;
    const y = lerp(H + 10, 236, ease(bt / 0.45));
    this.rect(x + 6, y + 6, w, h, 'rgba(0,0,0,0.35)');
    this.rect(x, y, w, h, '#fbfaf4');
    this.rect(x, y, w, 34, '#2f62c8');
    this.text('2027학년도 대학수학능력시험 수험표', cx, y + 17, 14, '#ffffff', 'center');
    // 사진
    this.rect(x + 16, y + 48, 84, 104, '#1a1424');
    this.rect(x + 18, y + 50, 80, 100, '#d8e8f8');
    const f = this.hero.frames[0];
    this.c.save();
    this.c.beginPath();
    this.c.rect(x + 18, y + 50, 80, 100);
    this.c.clip();
    this.c.drawImage(f, Math.round(x + 58 - f.width), Math.round(y + 62), f.width * 2, f.height * 2);
    this.c.restore();
    const fields: [string, string][] = [
      ['수험 번호', EXAM_NO],
      ['성      명', this.opts.hero.name],
      ['시  험  장', '제14시험장'],
      ['시  험  실', '제12시험실 · 7번'],
    ];
    fields.forEach(([k, v], i) => {
      const fy = y + 58 + i * 26;
      this.rect(x + 112, fy + 11, w - 128, 1, '#c8c8d4');
      this.text(k, x + 114, fy, 11, '#7d7a8c');
      this.text(v, x + 186, fy, 14, '#1f1d2b');
    });
    this.text('※ 시험 당일 신분증과 함께 지참', x + 16, y + 172, 10, '#7d7a8c');
    this.text('※ 분실 시 시험장 본부에 즉시 신고', x + 16, y + 190, 10, '#7d7a8c');
    // 본인 확인 도장
    if (bt > 1.6) {
      const k = Math.max(1, 1.8 - (bt - 1.6) * 6);
      const c = this.c;
      c.save();
      c.translate(x + w - 52, y + h - 46);
      c.rotate(-0.2);
      c.scale(k, k);
      c.globalAlpha = 0.85;
      c.strokeStyle = '#e8283a';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 26, 0, Math.PI * 2);
      c.stroke();
      this.text('확인', 0, 1, 16, '#e8283a', 'center');
      c.restore();
    }
  }

  // ===== 4. 시험실 안: 민폐 빌런들 =====
  private drawSeats() {
    const W = this.W;
    const cx = W / 2;
    const t = this.t;
    const b = this.beat;
    const bt = this.bt;
    const s = sprites();
    const who = SCRIPT[b].who;

    // 뒷벽 · 게시판 · 사물함 · 가방
    this.rect(0, 0, W, 240, '#e6dec8');
    for (let x = (cx % 64) - 64; x < W; x += 64) this.rect(x, 0, 2, 150, '#ddd4bc');
    const gx = cx - 260;
    this.rect(gx - 6, 22, 312, 112, '#8a5a2e');
    this.rect(gx, 28, 300, 100, '#c8a070');
    this.rect(gx + 14, 38, 74, 80, '#ffffff');
    this.text('정숙', gx + 51, 66, 24, '#d8283a', 'center');
    this.text('시험 중', gx + 51, 98, 12, '#2a2a34', 'center');
    this.rect(gx + 102, 42, 70, 54, '#fff0a0');
    this.text('수능 D-0', gx + 137, 69, 13, '#3a2a1a', 'center');
    this.rect(gx + 186, 36, 100, 82, '#dbe8fb');
    this.text('시험 시간표', gx + 236, 50, 10, '#2a2a34', 'center');
    for (let i = 0; i < 5; i++) this.rect(gx + 196, 64 + i * 10, 80, 3, '#9ab0d8');
    for (const [px, py] of [
      [gx + 51, 36],
      [gx + 137, 40],
      [gx + 236, 34],
    ])
      this.circle(px, py, 4, '#e8383f');
    this.wallClock(cx + 210, 70, 22, 8, 12);
    this.rect(0, 150, W, 90, '#7a8aa8');
    for (let x = (cx % 76) - 76; x < W; x += 76) {
      this.rect(x + 3, 154, 70, 38, '#8a9ab8');
      this.rect(x + 3, 196, 70, 38, '#8a9ab8');
      this.rect(x + 58, 168, 8, 4, '#c8d0e0');
      this.rect(x + 58, 210, 8, 4, '#c8d0e0');
    }
    for (let x = (cx % 70) - 70, i = 0; x < W; x += 70, i++) this.img(ART.bags[i % ART.bags.length], x + 20 + hash(i) * 20, 246, 1);
    this.rect(0, 240, W, 300, '#c09060');
    for (let y = 256; y < H; y += 26) this.rect(0, y, W, 2, '#a87848');

    // 책상 줄: 뒷줄부터 앞줄로 그린다
    const desk = s.desk.frames[0];
    const spots: Record<string, { x: number; y: number; r: number }> = {};
    for (let row = 0; row < 3; row++) {
      const dy = ROW_Y[row];
      for (let k = -4; k <= 4; k++) {
        const x0 = cx + ROW_X0[row] + k * 200;
        if (x0 < -80 || x0 > W + 80) continue;
        const seat = SEATS.find((p) => p.row === row && Math.abs(cx + p.dx - x0) < 40);
        let jit = 0;
        if (seat) {
          const sx = cx + seat.dx;
          if (seat.who === 8 && who === 8) jit = Math.floor(t * 28) % 2 ? 3 : -3;
          if (seat.who === 'hero' && who === 8) jit = Math.floor(t * 28) % 2 ? 1 : -1;
          const base = dy + 30;
          if (seat.who === 'hero') {
            this.drawHero(sx + jit, base + 4, 2, 0);
            const hh = this.hero.h * 2;
            spots.hero = { x: sx, y: base - hh * 0.55, r: hh * 0.7 };
          } else {
            const tier = seat.who;
            const f = this.villainFrame(tier);
            if (tier === 13) {
              // 마지막 빌런은 아직 정체를 숨기고 있다
              this.img(silhouette(f, '#1a1226'), sx, base, VILLAIN_K);
              const ey = base - f.height * VILLAIN_K * 0.64;
              const pulse = 0.6 + Math.sin(t * 5) * 0.4;
              this.rect(sx - 18, ey, 9, 5, `rgba(255,60,80,${pulse})`);
              this.rect(sx + 9, ey, 9, 5, `rgba(255,60,80,${pulse})`);
              if (who === 13) {
                this.glow(sx - 13, ey + 2, 26, `rgba(255,40,60,${0.6 * pulse})`);
                this.glow(sx + 13, ey + 2, 26, `rgba(255,40,60,${0.6 * pulse})`);
              }
            } else this.img(f, sx + jit, base, VILLAIN_K);
            spots[String(tier)] = { x: sx, y: base - f.height * VILLAIN_K * 0.5, r: Math.max(f.width, f.height) * VILLAIN_K * 0.7 };
          }
        }
        this.img(desk, x0 + jit, dy + desk.height * DESK_K, DESK_K);
        // 수험번호 스티커
        this.rect(x0 - 40 + jit, dy + 8, 26, 11, '#ffffff');
        this.rect(x0 - 37 + jit, dy + 11, 18, 2, '#8a8aa0');
        this.rect(x0 - 37 + jit, dy + 15, 12, 2, '#8a8aa0');
      }
    }

    // 빌런 한 명씩: 개그 연출
    const at = (key: string) => spots[key];
    if (who === 8) {
      const p = at('8');
      for (let i = 0; i < 4; i++) {
        const k = Math.floor(t * 5) + i;
        this.textShadow('덜', p.x - 80 + hash(k) * 160, ROW_Y[2] - 6 + hash(k + 50) * 50, 15 + hash(k + 7) * 6, '#ffe46a', 'center');
      }
    }
    if (who === 9) {
      const p = at('9');
      for (let i = 0; i < 6; i++) {
        const age = (bt * 1.3 + i * 0.33) % 2;
        this.c.globalAlpha = 0.55 * (1 - age / 2);
        this.circle(p.x - 24 - age * 46, p.y - 10 - age * 24 + Math.sin(i) * 6, 7 + age * 13, '#a8c898');
      }
      this.c.globalAlpha = 1;
    }
    if (who === 10) {
      const p = at('10');
      const gy = p.y - 18;
      const sweep = (bt * 1.6) % 1.4;
      this.c.globalAlpha = clamp01(1 - Math.abs(sweep - 0.5) * 2);
      this.rect(p.x - 34 + sweep * 50, gy - 8, 6, 18, '#ffffff');
      this.c.globalAlpha = 1;
      const pct = Math.min(99, Math.floor(bt * 60));
      this.text(`스캔 ${pct}%`, p.x, p.y - 84 - Math.min(bt, 0.4) * 20, 14, '#3ad8ff', 'center');
    }
    if (who === 11) {
      const p = at('11');
      const fx = p.x + 58 + Math.sin(t * 5) * 4;
      const fy = p.y + 4 + Math.cos(t * 4) * 3;
      const c = this.c;
      c.save();
      c.translate(fx, fy);
      c.rotate(Math.sin(t * 3) * 0.25);
      this.rect(-14, -10, 28, 20, '#fff2a0');
      for (let i = 0; i < 3; i++) this.rect(-10, -6 + i * 5, 16 - i * 3, 2, '#5a5a6a');
      c.restore();
    }
    if (who === 12 && bt > 1.0) {
      const p = at('12');
      this.textShadow('찰칵!', p.x + 64, p.y - 56 - Math.min(bt - 1, 0.3) * 30, 16, '#ffffff', 'center');
    }

    // 조명: 하나씩 비춘다
    if (b === BEAT.dim) {
      const flick = hash(Math.floor(t * 10)) < 0.15 ? 0.2 : 0;
      this.rect(0, 0, W, H, `rgba(8,5,18,${0.15 + 0.35 * clamp01(bt / 1.2) + flick})`);
    } else if (b > BEAT.dim) {
      const key = who === 'hero' ? 'hero' : String(who);
      const p = spots[key];
      if (p) this.spot(p.x, p.y, p.r, who === 13 ? 0.78 : 0.62);
    }
    if (who === 'hero' && b > BEAT.dim) {
      const p = spots.hero;
      this.glow(p.x, p.y, p.r * 1.2, `rgba(255,220,120,${0.25 + Math.sin(t * 6) * 0.08})`);
    }
    // 신고 포상금 1억: 눈앞에 동전이 아른거린다 (커닝하는 빌런만: AI 안경 1억 + 냥이 둘 2억)
    if (b === BEAT.bounty) {
      const p = spots.hero;
      for (let i = 0; i < 7; i++) {
        const age = (bt * 0.7 + i / 7) % 1;
        const x = p.x - 70 + hash(i + 3) * 140 + Math.sin(t * 3 + i) * 6;
        const y = p.y + 10 - age * 110;
        this.c.globalAlpha = Math.sin(age * Math.PI);
        this.circle(x, y, 8, '#b88a10');
        this.circle(x, y, 7, '#ffd23f');
        this.rect(x - 1, y - 4, 2, 8, '#b88a10');
      }
      this.c.globalAlpha = 1;
      const rise = Math.min(bt, 0.3) * 40;
      this.textShadow('커닝 3명 × 1억 = 3억?!', p.x, p.y - 112 - rise, 18, '#ffe46a', 'center');
    }
    // 찰칵! 카메라 플래시는 조명 위로 번쩍
    if (who === 12 && bt > 1.0 && bt < 1.6) this.rect(0, 0, W, H, `rgba(255,252,235,${0.9 * (1 - (bt - 1.0) / 0.6)})`);
  }
}
