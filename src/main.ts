import './style.css';
import fontUrl from 'galmuri/dist/Galmuri11-Bold.woff2?url';
import { isMusicOn, isSfxOn, setMusic, setMusicDuck, setSfx, sfx, startMusic, stopMusic, unlockAudio } from './audio';
import { BOSS_NAMES, BOSS_TIMES, Game, LIBERATION_DESC, VICTORY_TIME, VILLAIN_TIERS, type ChestReward, type HudState, type RunResult } from './game';
import { STORY_STAGES } from './story';
import { bossPortrait, heroPortrait, heroSprite, iconUrl } from './sprites';
import { introActive, introAdvance, introSkip, playStoryIntro } from './intro';
import {
  CHARACTERS,
  HATS,
  SNACKS,
  SNACK_STOCK,
  STORY_LOOT,
  LIMIT_BONUS,
  LIMIT_DESC,
  LIMIT_MAX,
  META,
  PASSIVES,
  RELICS,
  ACHIEVEMENTS,
  SYNERGIES,
  TROPHIES,
  TROPHY_COMBOS,
  WEAPONS,
  trophyForBoss,
  describeChoice,
  describeTrophy,
  trophyComboText,
  metaCost,
  type CharacterDef,
  type Choice,
  type HatId,
  type MetaId,
  type RelicId,
  type SnackId,
  type TrophyId,
  type WeaponId,
} from './upgrades';

new FontFace('Galmuri', `url(${fontUrl})`)
  .load()
  .then((f) => document.fonts.add(f))
  .catch(() => {});

// ---------- persistence ----------
interface Save {
  gold: number;
  meta: Record<MetaId, number>;
  best: { time: number; kills: number } | null;
  lastChar: string;
  runs: number;
  achievements: string[];
  played: string[];
  discovered: { secrets: string[]; combos: string[]; villains: string[] };
  // 스토리 모드 최고 기록: 끝낸 교시 수 · 완주 여부 · 자유 시간
  storyBest: { stage: number; done: boolean; free: number; kills: number } | null;
  snacks: Record<SnackId, number>; // 매점에서 사 둔 간식 개수
  hats: HatId[]; // 산 모자
  hat: HatId | null; // 쓰고 있는 모자
}

function loadSave(): Save {
  const empty: Save = {
    gold: 0,
    meta: Object.fromEntries(Object.keys(META).map((k) => [k, 0])) as Record<MetaId, number>,
    best: null,
    lastChar: CHARACTERS[0].id,
    runs: 0,
    achievements: [],
    played: [],
    discovered: { secrets: [], combos: [], villains: [] },
    storyBest: null,
    snacks: Object.fromEntries(Object.keys(SNACKS).map((k) => [k, 0])) as Record<SnackId, number>,
    hats: [],
    hat: null,
  };
  try {
    const raw = JSON.parse(localStorage.getItem('vs-save') ?? 'null');
    if (!raw) return empty;
    const s: Save = {
      ...empty,
      ...raw,
      meta: { ...empty.meta, ...raw.meta },
      discovered: { ...empty.discovered, ...raw.discovered },
      snacks: { ...empty.snacks, ...raw.snacks },
    };
    s.hats = (Array.isArray(s.hats) ? s.hats : []).filter((id) => id in HATS);
    if (!s.hat || !s.hats.includes(s.hat)) s.hat = null;
    return s;
  } catch {
    return empty;
  }
}
let save = loadSave();
const persist = () => localStorage.setItem('vs-save', JSON.stringify(save));

// ---------- markup ----------
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <canvas id="game"></canvas>

  <div class="hud" hidden>
    <div class="xp"><div class="xp-fill"></div><span class="xp-level">LV 1</span></div>
    <div class="hud-row">
      <div class="inventory">
        <div class="slots weapons"></div>
        <div class="slots passives"></div>
        <div class="slots relics"></div>
      </div>
      <div class="hud-center">
        <div class="clock">00:00</div>
        <div class="period" hidden></div>
        <div class="boss-bar" hidden><span class="boss-name"></span><div><i></i></div></div>
      </div>
      <div class="hud-right">
        <div class="counter"><img src="${iconUrl('gold')}" alt="" /><b class="gold-count">0</b></div>
        <div class="counter kills-row"><img src="${iconUrl('kills')}" alt="" /><b class="kill-count">0</b></div>
        <button class="icon-btn pause-btn" aria-label="쉬는 시간">❚❚</button>
      </div>
    </div>
  </div>

  <section class="screen title-screen">
    <div class="title-wrap">
      <div class="board">
        <p class="eyebrow">HIGH SCHOOL SURVIVOR</p>
        <h1><span>시험</span> 격파</h1>
        <p class="lead">쏟아지는 숙제와 쪽지시험을 뚫고 방학까지 버텨라.<br />중간고사, 기말고사, 그리고 수능을 때려 부숴라!</p>
        <p class="date">D-10분 · 방학까지 · 10분 뒤에는…</p>
      </div>
      <div class="menu">
        <button class="btn primary big start-btn">등교하기</button>
        <button class="btn story-btn"><img src="${iconUrl('story')}" alt="" />수능 보러 가기 <small>스토리</small></button>
        <button class="btn shop-btn"><img src="${iconUrl('gold')}" alt="" />매점 · 학원 <b class="title-gold"></b></button>
        <div class="menu-row">
          <button class="btn book-btn"><img src="${iconUrl('synergy')}" alt="" />콤보 노트</button>
          <button class="btn record-btn"><img src="${iconUrl('wisdom')}" alt="" />생활기록부 <b class="record-count"></b></button>
        </div>
        <div class="toggles">
          <button class="chip sfx-toggle"></button>
          <button class="chip music-toggle"></button>
          <button class="chip shake-toggle"></button>
          <button class="chip lunchbell-toggle"></button>
        </div>
      </div>
      <p class="best"></p>
      <p class="controls"><span class="ctl-key"><kbd>WASD</kbd> 이동 · <kbd>Esc</kbd> 일시정지 · 게임패드 지원</span><span class="ctl-touch">화면을 드래그해서 이동 · 공격은 자동</span></p>
    </div>
  </section>

  <section class="screen select-screen" hidden>
    <div class="panel wide">
      <p class="eyebrow select-eyebrow">CHOOSE YOUR STUDENT</p>
      <h2 class="select-title">오늘의 주인공은?</h2>
      <p class="bag-line" hidden></p>
      <div class="heroes"></div>
      <button class="btn ghost back-btn">돌아가기</button>
    </div>
  </section>

  <section class="screen shop-screen" hidden>
    <div class="panel wide">
      <p class="eyebrow">AFTER SCHOOL</p>
      <h2>방과후</h2>
      <p class="wallet"><img src="${iconUrl('gold')}" alt="" /><b class="shop-gold">0</b></p>
      <div class="shop-tabs">
        <button class="shop-tab" data-tab="meta"><img src="${iconUrl('might')}" alt="" />학원 등록</button>
        <button class="shop-tab" data-tab="snack"><img src="${iconUrl('snack-gimbap')}" alt="" />매점</button>
        <button class="shop-tab" data-tab="hat"><img src="${iconUrl('hat-shop')}" alt="" />꾸미기</button>
      </div>
      <p class="shop-note"></p>
      <div class="shop-grid"></div>
      <button class="btn ghost back-btn">돌아가기</button>
    </div>
  </section>

  <section class="screen record-screen" hidden>
    <div class="panel wide">
      <p class="eyebrow">SCHOOL RECORD</p>
      <h2>생활기록부</h2>
      <p class="record-sum"></p>
      <div class="records"></div>
      <button class="btn ghost back-btn">돌아가기</button>
    </div>
  </section>

  <section class="screen book-screen" hidden>
    <div class="panel wide">
      <p class="eyebrow">STUDY NOTES</p>
      <h2>콤보 노트</h2>
      <div class="book"></div>
      <button class="btn ghost back-btn">돌아가기</button>
    </div>
  </section>

  <section class="screen modal levelup-screen" hidden>
    <div class="panel wide">
      <p class="eyebrow blue">LEVEL UP</p>
      <h2>무엇을 챙길까?</h2>
      <div class="choices"></div>
      <div class="levelup-build"></div>
      <div class="levelup-foot">
        <span class="rr-group"><button class="btn ghost small reroll-btn"></button><span class="rr-wallet" hidden></span></span>
        <span class="hint"><kbd>1</kbd>~<kbd>4</kbd> 선택 · <kbd>R</kbd> 다시 고르기</span>
      </div>
    </div>
  </section>

  <section class="screen modal chest-screen" hidden>
    <div class="panel chest-panel">
      <div class="chest-rays"></div>
      <p class="eyebrow gold">SECRET NOTES</p>
      <h2 class="chest-title">족보 획득</h2>
      <div class="rewards"></div>
      <button class="btn primary chest-btn">외웠다!</button>
    </div>
  </section>

  <section class="screen modal pause-screen" hidden>
    <div class="panel wide">
      <p class="eyebrow">PAUSED</p>
      <h2>쉬는 시간</h2>
      <div class="pause-cols">
        <div>
          <h3>필기구</h3>
          <div class="slots big pause-weapons"></div>
          <h3>소지품</h3>
          <div class="slots big pause-passives"></div>
          <div class="pause-combos"></div>
        </div>
        <div>
          <h3>능력치</h3>
          <dl class="stat-list"></dl>
        </div>
      </div>
      <div class="toggles">
        <button class="chip sfx-toggle"></button>
        <button class="chip music-toggle"></button>
        <button class="chip shake-toggle"></button>
        <button class="chip cutin-toggle" hidden></button>
        <button class="chip lunchbell-toggle"></button>
      </div>
      <div class="btn-row">
        <button class="btn primary resume-btn">수업 복귀</button>
        <button class="btn ghost quit-btn">조퇴하기</button>
      </div>
    </div>
  </section>

  <section class="screen modal end-screen" hidden>
    <div class="panel wide report">
      <div class="grade"></div>
      <p class="eyebrow end-eyebrow"></p>
      <h2 class="end-title"></h2>
      <div class="stats"></div>
      <div class="boss-stamps"></div>
      <div class="damage-table"></div>
      <div class="new-records"></div>
      <p class="best end-best"></p>
      <div class="btn-row two">
        <button class="btn primary retry-btn">재도전</button>
        <button class="btn ghost menu-btn">메인 메뉴</button>
      </div>
    </div>
  </section>
`;

const $ = <T extends HTMLElement>(sel: string) => app.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement>(sel: string) => [...app.querySelectorAll<T>(sel)];

const canvas = $<HTMLCanvasElement>('#game');
const hud = $('.hud');
const screens = {
  title: $('.title-screen'),
  select: $('.select-screen'),
  shop: $('.shop-screen'),
  book: $('.book-screen'),
  record: $('.record-screen'),
  levelup: $('.levelup-screen'),
  chest: $('.chest-screen'),
  pause: $('.pause-screen'),
  end: $('.end-screen'),
};
type ScreenId = keyof typeof screens;

function show(id: ScreenId | null) {
  for (const [k, el] of Object.entries(screens)) el.hidden = k !== id;
  game.paradeOn = id === 'title';
  setMusicDuck(game.running && id !== null);
}

const game = new Game(canvas);
game.onDiscover = (kind, id) => {
  const list = kind === 'secret' ? save.discovered.secrets : kind === 'villain' ? save.discovered.villains : save.discovered.combos;
  if (list.includes(id)) return;
  list.push(id);
  persist();
};
game.setParade(CHARACTERS.map((c) => heroSprite(c.palette)));
if (import.meta.env.DEV) Object.assign(window, { __game: game });
let currentChar: CharacterDef = CHARACTERS.find((c) => c.id === save.lastChar) ?? CHARACTERS[0];

const fmt = (t: number) => {
  const s = Math.floor(t);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

// ---------- sound toggles ----------
function syncToggles() {
  for (const b of $$('.shake-toggle')) {
    b.textContent = `화면 흔들림 ${game.shakeOn ? 'ON' : 'OFF'}`;
    b.classList.toggle('off', !game.shakeOn);
  }
  for (const b of $$('.sfx-toggle')) {
    b.textContent = `효과음 ${isSfxOn() ? 'ON' : 'OFF'}`;
    b.classList.toggle('off', !isSfxOn());
  }
  for (const b of $$('.music-toggle')) {
    b.textContent = `음악 ${isMusicOn() ? 'ON' : 'OFF'}`;
    b.classList.toggle('off', !isMusicOn());
  }
  for (const b of $$('.cutin-toggle')) {
    b.textContent = `졸업 선언 컷인 매번 ${game.gradCutinAlways ? 'ON' : 'OFF'}`;
    b.classList.toggle('off', !game.gradCutinAlways);
  }
  for (const b of $$('.lunchbell-toggle')) {
    b.textContent = `점심시간 소리 ${game.lunchBellOn ? 'ON' : 'OFF'}`;
    b.classList.toggle('off', !game.lunchBellOn);
  }
}
for (const b of $$('.sfx-toggle')) b.addEventListener('click', () => (setSfx(!isSfxOn()), syncToggles(), sfx.click()));
for (const b of $$('.music-toggle')) b.addEventListener('click', () => (setMusic(!isMusicOn()), syncToggles()));
for (const b of $$('.shake-toggle')) {
  b.addEventListener('click', () => {
    game.shakeOn = !game.shakeOn;
    localStorage.setItem('vs-shake', game.shakeOn ? '1' : '0');
    syncToggles();
    sfx.click();
  });
}
// 5콤보를 한 번이라도 얻으면(이전 판 포함) 쉬는 시간에 보이는 설정: 졸업 선언 컷인을 매번 볼지 (기본은 판마다 처음 한 번)
for (const b of $$('.cutin-toggle')) {
  b.addEventListener('click', () => {
    game.gradCutinAlways = !game.gradCutinAlways;
    localStorage.setItem('vs-gradcut', game.gradCutinAlways ? '1' : '0');
    syncToggles();
    sfx.click();
  });
}
// 점심시간(트리플 콤보)이 6초마다 울리는 종소리 끄기. 타이틀 · 쉬는 시간에 항상 보인다
for (const b of $$('.lunchbell-toggle')) {
  b.addEventListener('click', () => {
    game.lunchBellOn = !game.lunchBellOn;
    localStorage.setItem('vs-lunchbell', game.lunchBellOn ? '1' : '0');
    syncToggles();
    sfx.click();
  });
}
syncToggles();

// ---------- title ----------
function renderTitle() {
  $('.title-gold').textContent = save.gold.toLocaleString();
  $('.record-count').textContent = `${save.achievements.length}/${ACHIEVEMENTS.length}`;
  const lines = [
    save.best ? `최고 기록 · ${fmt(save.best.time)} 생존 · ${save.best.kills.toLocaleString()}개 격파` : '',
    save.storyBest ? `수능 기록 · ${storyBestText(save.storyBest)}` : '',
  ].filter(Boolean);
  $('.best').innerHTML = lines.join('<br />');
}

// ---------- 스토리 모드 ----------
let runMode: 'normal' | 'story' = 'normal';
type StoryBest = NonNullable<Save['storyBest']>;
function storyBestText(b: StoryBest) {
  if (b.done) return b.free >= 1 ? `수능 완주 · 자유 시간 ${fmt(b.free)}` : '수능 완주';
  return b.stage === 0 ? '1교시 도전 중' : `${b.stage}교시까지 통과`;
}
function storyBetter(a: StoryBest, b: StoryBest | null) {
  if (!b) return true;
  if (a.done !== b.done) return a.done;
  if (a.done) return a.free > b.free + 0.5 || (Math.abs(a.free - b.free) <= 0.5 && a.kills > b.kills);
  return a.stage > b.stage || (a.stage === b.stage && a.kills > b.kills);
}
function storyGrade(r: RunResult) {
  if (r.storyDone) return r.freeTime >= 300 ? 'S' : 'A+';
  return ['F', 'D', 'C', 'B', 'A'][Math.min(4, r.storyStage)];
}
// 학생 고르기 화면 문구
function openSelect(mode: 'normal' | 'story') {
  runMode = mode;
  $('.select-eyebrow').textContent = mode === 'story' ? 'D-DAY · 대학수학능력시험' : 'CHOOSE YOUR STUDENT';
  $('.select-title').textContent = mode === 'story' ? '수능 보러 갈 학생은?' : '오늘의 주인공은?';
  renderHeroes();
  show('select');
}
renderTitle();

$('.start-btn').addEventListener('click', () => {
  unlockAudio();
  sfx.click();
  openSelect('normal');
});
$('.story-btn').addEventListener('click', () => {
  unlockAudio();
  sfx.click();
  openSelect('story');
});
$('.shop-btn').addEventListener('click', () => {
  unlockAudio();
  sfx.click();
  renderShop();
  show('shop');
});
$('.book-btn').addEventListener('click', () => {
  unlockAudio();
  sfx.click();
  renderBook();
  show('book');
});
$('.record-btn').addEventListener('click', () => {
  unlockAudio();
  sfx.click();
  renderRecords();
  show('record');
});

function renderRecords() {
  const done = new Set(save.achievements);
  const total = ACHIEVEMENTS.reduce((a, x) => a + (done.has(x.id) ? x.reward : 0), 0);
  $('.record-sum').textContent = `기록 ${done.size}/${ACHIEVEMENTS.length} · 받은 장학금 ${total.toLocaleString()}원`;
  $('.records').innerHTML = ACHIEVEMENTS.map(
    (a) => `
      <div class="record ${done.has(a.id) ? 'done' : ''}">
        <span class="record-mark">${done.has(a.id) ? '참 잘했어요' : ''}</span>
        <span class="record-body"><strong>${a.name}</strong><small>${a.desc}</small></span>
        <span class="record-reward"><img src="${iconUrl('gold')}" alt="" />${a.reward}</span>
      </div>`,
  ).join('');
}

for (const b of $$('.back-btn')) {
  b.addEventListener('click', () => {
    sfx.click();
    renderTitle();
    show('title');
  });
}

// ---------- hero select ----------
function heroStats(c: CharacterDef) {
  const clamp = (v: number) => Math.max(0.12, Math.min(1, v));
  const rows: [string, number][] = [
    ['체력', clamp((120 + c.maxHp) / 155 + c.armor * 0.08)],
    ['공격', clamp((c.might - 0.85) / 0.32)],
    ['연사', clamp((1.08 - c.cd) / 0.2)],
    ['이속', clamp((c.speed - 0.88) / 0.29)],
  ];
  return rows.map(([k, v]) => `<span class="stat"><em>${k}</em><i><b style="width:${Math.round(v * 100)}%"></b></i></span>`).join('');
}

// 이번 판에 먹을 간식 (사 둔 종류마다 1개)
const packedSnacks = () => (Object.keys(SNACKS) as SnackId[]).filter((id) => save.snacks[id] > 0);

function renderHeroes() {
  const bag = $('.bag-line');
  const snacks = packedSnacks();
  bag.hidden = snacks.length === 0;
  bag.innerHTML = snacks.length ? `<b>가방에 챙긴 간식</b>${snacks.map((id) => `<span>${ico(SNACKS[id].icon)}${SNACKS[id].name}</span>`).join('')}` : '';
  const wrap = $('.heroes');
  wrap.innerHTML = '';
  CHARACTERS.forEach((c, i) => {
    const btn = document.createElement('button');
    btn.className = 'hero';
    btn.classList.toggle('last', c.id === save.lastChar);
    btn.style.animationDelay = `${i * 70}ms`;
    const w = WEAPONS[c.weapon];
    btn.innerHTML = `
      <div class="hero-portrait"><img src="${heroPortrait(c.palette, save.hat)}" alt="" /></div>
      <div class="hero-body">
        <span class="hero-title">${c.title}</span>
        <strong>${c.name}</strong>
        <span class="hero-desc">${c.desc}</span>
        <span class="hero-stats">${heroStats(c)}</span>
        <span class="hero-trait"><b>특성 · ${c.trait.name}</b> ${c.trait.desc}</span>
        <span class="hero-weapon"><img src="${iconUrl(c.weapon)}" alt="" />주무기 · ${w.name}</span>
      </div>`;
    btn.addEventListener('click', () => beginRun(c));
    wrap.appendChild(btn);
  });
}

// ---------- shop (방과후: 학원 등록 · 매점 · 꾸미기) ----------
type ShopTab = 'meta' | 'snack' | 'hat';
let shopTab: ShopTab = 'meta';
const SHOP_NOTES: Record<ShopTab, string> = {
  meta: '한 번 등록하면 모든 판에 계속 적용돼요',
  snack: `등교할 때 종류마다 1개씩 자동으로 챙겨 먹어요 · 효과는 그 판에만 · 종류마다 ${SNACK_STOCK}개까지`,
  hat: '한 번 사면 계속 쓸 수 있어요 · 하나만 쓸 수 있고 능력치는 없어요',
};
for (const b of $$<HTMLButtonElement>('.shop-tab')) {
  b.addEventListener('click', () => {
    if (shopTab === b.dataset.tab) return;
    shopTab = b.dataset.tab as ShopTab;
    sfx.click();
    renderShop();
  });
}

function buyCard(icon: string, name: string, desc: string, extra: string, button: string, disabled: boolean, cls = '') {
  const card = document.createElement('div');
  card.className = `shop-card ${cls}`;
  card.innerHTML = `
      ${icon}
      <div class="shop-body">
        <strong>${name}</strong>
        <span>${desc}</span>
        ${extra}
      </div>
      <button class="btn small buy" ${disabled ? 'disabled' : ''}>${button}</button>`;
  return card;
}
const goldTag = (n: number) => `<img src="${iconUrl('gold')}" alt="" />${n}`;

function renderShop() {
  $('.shop-gold').textContent = save.gold.toLocaleString();
  for (const b of $$<HTMLButtonElement>('.shop-tab')) b.classList.toggle('on', b.dataset.tab === shopTab);
  $('.shop-note').textContent = SHOP_NOTES[shopTab];
  const grid = $('.shop-grid');
  grid.innerHTML = '';
  grid.dataset.tab = shopTab;
  if (shopTab === 'snack') return renderSnackShop(grid);
  if (shopTab === 'hat') return renderHatShop(grid);
  for (const id of Object.keys(META) as MetaId[]) {
    const def = META[id];
    const lv = save.meta[id];
    const maxed = lv >= def.max;
    const cost = metaCost(id, lv);
    const card = document.createElement('div');
    card.className = 'shop-card';
    card.innerHTML = `
      <img class="shop-icon" src="${iconUrl(def.icon)}" alt="" />
      <div class="shop-body">
        <strong>${def.name}</strong>
        <span>${def.desc}</span>
        <div class="pips">${Array.from({ length: def.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>
      </div>
      <button class="btn small buy" ${maxed || save.gold < cost ? 'disabled' : ''}>${maxed ? '수강 완료' : `<img src="${iconUrl('gold')}" alt="" />${cost}`}</button>`;
    card.querySelector('button')!.addEventListener('click', () => {
      if (maxed || save.gold < cost) return;
      save.gold -= cost;
      save.meta[id]++;
      persist();
      sfx.buy();
      renderShop();
    });
    grid.appendChild(card);
  }
}

function renderSnackShop(grid: HTMLElement) {
  for (const id of Object.keys(SNACKS) as SnackId[]) {
    const def = SNACKS[id];
    const have = save.snacks[id];
    const full = have >= SNACK_STOCK;
    const stock = `<div class="pips stock">${Array.from({ length: SNACK_STOCK }, (_, i) => `<i class="${i < have ? 'on' : ''}"></i>`).join('')}<em>가방 ${have}/${SNACK_STOCK}</em></div>`;
    const card = buyCard(`<img class="shop-icon" src="${iconUrl(def.icon)}" alt="" />`, def.name, def.desc, stock, full ? '가방 가득' : goldTag(def.cost), full || save.gold < def.cost);
    card.querySelector('button')!.addEventListener('click', () => {
      if (save.snacks[id] >= SNACK_STOCK || save.gold < def.cost) return;
      save.gold -= def.cost;
      save.snacks[id]++;
      persist();
      sfx.buy();
      renderShop();
    });
    grid.appendChild(card);
  }
}

function renderHatShop(grid: HTMLElement) {
  const ch = CHARACTERS.find((c) => c.id === save.lastChar) ?? CHARACTERS[0];
  for (const id of Object.keys(HATS) as HatId[]) {
    const def = HATS[id];
    const owned = save.hats.includes(id);
    const worn = save.hat === id;
    const pic = `<span class="hat-portrait"><img src="${heroPortrait(ch.palette, id)}" alt="" /></span>`;
    const tag = worn ? '<em class="worn-tag">쓰는 중</em>' : '';
    const label = worn ? '벗기' : owned ? '쓰기' : goldTag(def.cost);
    const card = buyCard(pic, def.name, def.desc, tag, label, !owned && save.gold < def.cost, `hat${worn ? ' worn' : ''}`);
    card.querySelector('button')!.addEventListener('click', () => {
      if (worn) save.hat = null;
      else if (owned) save.hat = id;
      else {
        if (save.gold < def.cost) return;
        save.gold -= def.cost;
        save.hats.push(id);
        save.hat = id; // 사면 바로 쓴다
      }
      persist();
      if (owned) sfx.click();
      else sfx.buy();
      renderShop();
    });
    grid.appendChild(card);
  }
}

// ---------- recipe book ----------
const ico = (id: string) => `<img src="${iconUrl(id)}" alt="" />`;
function recipeN(inputs: [string, string][], out: string, outName: string, desc: string, color: string, lore = '') {
  const items = inputs.map(([id, name]) => `<span class="recipe-item">${ico(id)}<small>${name}</small></span>`).join('<b>+</b>');
  return `
    <div class="recipe${inputs.length > 2 ? ' triple' : ''}${inputs.length > 3 ? ' wide' : ''}" style="--c:${color}">
      <div class="recipe-in">${items}<b>→</b></div>
      <div class="recipe-out">${ico(out)}<span><strong>${outName}</strong>${lore ? `<i>${lore}</i>` : ''}<small>${desc}</small></span></div>
    </div>`;
}
function recipe(a: string, aName: string, b: string, bName: string, out: string, outName: string, desc: string, color: string) {
  return recipeN([[a, aName], [b, bName]], out, outName, desc, color);
}
function synergyText(sy: (typeof SYNERGIES)[number]) {
  return sy.ability ? `${sy.desc} · 새 능력 「${sy.ability.name}」 ${sy.ability.desc}` : sy.desc;
}

function synergyRecipe(sy: (typeof SYNERGIES)[number]) {
  const triple = sy.parts.length === 3;
  return recipeN(
    sy.parts.map((w) => [w, `${WEAPONS[w].name} LV8`]),
    triple ? 'synergy3' : 'synergy',
    sy.name,
    synergyText(sy),
    triple ? '#e8a020' : '#3a7ad8',
    sy.lore,
  );
}
function renderBook() {
  const evo = (Object.keys(WEAPONS) as WeaponId[])
    .map((id) => {
      const w = WEAPONS[id];
      const pa = PASSIVES[w.evo.passive];
      return recipe(id, `${w.name} LV8`, w.evo.passive, pa.name, `${id}-evo`, `★ ${w.evo.name}`, w.evo.desc, '#e8a020');
    })
    .join('');
  const syn = SYNERGIES.filter((sy) => sy.parts.length === 2).map(synergyRecipe).join('');
  const syn3 = SYNERGIES.filter((sy) => sy.parts.length === 3).map(synergyRecipe).join('');
  const rel = (Object.keys(RELICS) as RelicId[])
    .map((id) => {
      const r = RELICS[id];
      return recipe(r.a, `${PASSIVES[r.a].name} MAX`, r.b, `${PASSIVES[r.b].name} MAX`, `relic-${id}`, r.name, r.desc, r.color);
    })
    .join('');
  $('.book').innerHTML = `
    <h3>필기구 각성 <em>족보를 얻으면 각성</em></h3>${evo}
    <h3>콤보 <em>두 필기구가 모두 최대 레벨이면 자동 발동</em></h3>${syn}
    <h3>트리플 콤보 <em>세 필기구가 모두 최대 레벨이면 자동 발동 · 2개 콤보와 중복 적용</em></h3>${syn3}
    <h3>꿀템 합성 <em>레벨업·족보에서 합성</em></h3>${rel}
    <h3>심화 학습 <em>더 공부할 것이 없을 때</em></h3>
    <div class="recipe" style="--c:#e8a020"><div class="recipe-out">${ico('limit')}<span><strong>심화 학습</strong><small>최대 레벨 필기구 ${LIMIT_DESC}</small></span></div></div>
    ${secretBook()}`;
}

// 시크릿 보스 전리품 조합 (빌런 전리품 조합 「건물주」는 빌런 도감에서 따로)
const SECRET_COMBOS = TROPHY_COMBOS.filter((c) => c.id !== 'tycoon');

// 10분 뒤의 기록: 만나기 전에는 ??? 로 가려 둔다
function secretBook() {
  const seen = save.discovered.secrets;
  const bosses = [3, 4, 5, 6, 7]
    .map((tier) => {
      const known = seen.includes(String(tier));
      const loot = trophyForBoss(tier)!;
      const t = TROPHIES[loot];
      return known
        ? `<div class="dex known" style="--c:${t.color}">
            <img class="dex-boss" src="${bossPortrait(tier)}" alt="" />
            <span><strong>${BOSS_NAMES[tier]}</strong><small>전리품 · ${ico(`trophy-${loot}`)} ${t.name} [${t.kind}]</small><small>${describeTrophy(loot, 1)}</small></span>
          </div>`
        : `<div class="dex"><img class="dex-boss" src="${bossPortrait(tier)}" alt="" /><span><strong>???</strong><small>아직 만나지 못했다</small></span></div>`;
    })
    .join('');
  const combos = SECRET_COMBOS.map((c) => {
    if (!save.discovered.combos.includes(c.id)) {
      return `<div class="recipe unknown-recipe" style="--c:#b06aff"><div class="recipe-in">${c.parts.map(() => '<span class="recipe-item"><span class="unknown">?</span><small>???</small></span>').join('<b>+</b>')}<b>→</b></div><div class="recipe-out"><span class="unknown">?</span><span><strong>???</strong><small>발동하면 기록됩니다</small></span></div></div>`;
    }
    return recipeN(
      c.parts.map((id) => [`trophy-${id}`, TROPHIES[id].name] as [string, string]),
      c.parts.length > 2 ? 'trophy-graduate' : 'trophy-combo',
      c.parts.length > 2 ? `5콤보 · ${c.name}` : c.name,
      trophyComboText(c),
      c.parts.length > 2 ? '#e8a020' : '#b06aff',
      c.lore,
    );
  }).join('');
  return `
    <h3>10분 뒤에는… <em>보충수업에서 만난 것들 · ${seen.length}/5</em></h3>
    <div class="dex-grid">${bosses}</div>
    <h3>전리품 조합 <em>발동한 조합만 기록 · ${SECRET_COMBOS.filter((c) => save.discovered.combos.includes(c.id)).length}/${SECRET_COMBOS.length}</em></h3>${combos}
    ${villainBook()}`;
}

// 스토리 모드에서 만난 수능 빌런과 빌런 전리품
// 4교시 듀오(세무냥이 · 리트라이 고양이)는 한 칸에: 둘을 다 잡아야 2억원 (신고 포상금 1억 × 2명)
const VILLAIN_CARDS: { tiers: number[]; note: string }[] = [
  { tiers: [8], note: '1교시 · 다리를 떨어 책상 진동 고리와 책상 지진을 일으킨다' },
  { tiers: [9], note: '2교시 · 침방울을 뿌리고, 한동안 남는 기침 구름을 피운다' },
  { tiers: [10], note: '3교시 · 스캔 레이저와 갈 곳을 미리 읽는 예측 사격' },
  { tiers: [12, 11], note: '4교시 듀오 · 세무냥이는 찰칵 찍어 AI에게 답을 받고, 리트라이 고양이는 커닝 페이퍼를 연사하며 쓰러져도 한 번 재시험을 본다. 한 명이 쓰러지면 남은 쪽이 강해진다' },
  { tiers: [13], note: '5교시 · 다른 빌런의 기술을 돌아가며 전부 쓴다' },
];
// 빌런마다 전리품 하나 (듀오는 둘이 함께 2억원)
const villainLoot = (tier: number): TrophyId | null => trophyForBoss(tier === 12 ? 11 : tier) ?? null;
const unknownRecipe = (n: number, color: string, hint: string) =>
  `<div class="recipe unknown-recipe" style="--c:${color}"><div class="recipe-in">${Array.from({ length: n }, () => '<span class="recipe-item"><span class="unknown">?</span><small>???</small></span>').join('<b>+</b>')}<b>→</b></div><div class="recipe-out"><span class="unknown">?</span><span><strong>???</strong><small>${hint}</small></span></div></div>`;
function villainBook() {
  const seen = save.discovered.villains;
  const met = (card: (typeof VILLAIN_CARDS)[number]) => card.tiers.some((t) => seen.includes(String(t)));
  const list = VILLAIN_CARDS.map((card) => {
    const faces = card.tiers.map((t) => `<img class="dex-boss" src="${bossPortrait(t)}" alt="" />`).join('');
    const pic = card.tiers.length > 1 ? `<div class="dex-pair">${faces}</div>` : faces;
    if (!met(card)) {
      return `<div class="dex">${pic}<span><strong>???</strong><small>스토리 모드에서 만날 수 있다</small></span></div>`;
    }
    const loot = villainLoot(card.tiers[0]);
    const t = loot ? TROPHIES[loot] : null;
    return `<div class="dex known" style="--c:${t ? t.color : '#5ab0ff'}">
        ${pic}
        <span><strong>${card.tiers.map((x) => BOSS_NAMES[x]).join(' · ')}</strong><small>${card.note}</small>${
          loot && t
            ? `<small>전리품 · ${ico(`trophy-${loot}`)} ${t.name} [${t.kind}]</small>${t.lore ? `<small class="dex-lore">${t.lore}</small>` : ''}<small>${describeTrophy(loot, 1)}</small>`
            : ''
        }</span>
      </div>`;
  }).join('');
  const tycoon = TROPHY_COMBOS.find((c) => c.id === 'tycoon')!;
  const recipe = save.discovered.combos.includes(tycoon.id)
    ? recipeN(
        tycoon.parts.map((id) => [`trophy-${id}`, TROPHIES[id].name] as [string, string]),
        'trophy-combo',
        tycoon.name,
        tycoon.desc,
        '#e8a020',
        tycoon.lore,
      )
    : unknownRecipe(tycoon.parts.length, '#e8a020', '발동하면 기록됩니다');
  // 해방 선언: 빌런 다섯 무리에게서 모은 전리품 다섯이 하나로 (만난 빌런의 전리품만 먼저 보인다)
  const liberation = save.storyBest?.done
    ? recipeN(
        STORY_LOOT.map((id) => [`trophy-${id}`, TROPHIES[id].name] as [string, string]),
        'liberation',
        '★ 해방 선언',
        LIBERATION_DESC,
        '#5a8ae8',
        'AI 없이, 내 손으로 끝까지 푼 하루가 모이면 시험 종료 종이 울린다',
      )
    : `<div class="recipe unknown-recipe wide" style="--c:#5a8ae8"><div class="recipe-in">${STORY_LOOT.map((id) =>
        seen.includes(String(TROPHIES[id].boss))
          ? `<span class="recipe-item">${ico(`trophy-${id}`)}<small>${TROPHIES[id].name}</small></span>`
          : '<span class="recipe-item"><span class="unknown">?</span><small>???</small></span>',
      ).join('<b>+</b>')}<b>→</b></div><div class="recipe-out"><span class="unknown">?</span><span><strong>???</strong><small>수능을 완주하면 기록됩니다</small></span></div></div>`;
  return `
    <h3>수능 빌런 <em>스토리 모드에서 만난 빌런 · ${VILLAIN_CARDS.filter(met).length}/${VILLAIN_CARDS.length}</em></h3>
    <div class="dex-grid">${list}</div>
    <h3>빌런 전리품 조합 <em>빌런마다 하나씩 · 모으면 합체</em></h3>${recipe}${liberation}`;
}

// ---------- run ----------
// 스토리 모드는 학생을 고르면 수능 날 아침 컷씬부터 (재도전은 바로 시험장으로)
function beginRun(c: CharacterDef) {
  if (runMode !== 'story') {
    startRun(c);
    return;
  }
  sfx.click();
  currentChar = c;
  show(null);
  playStoryIntro({ hero: c, hat: save.hat, root: app, onDone: () => startRun(c) });
}

let runSnacks: SnackId[] = [];
function startRun(c: CharacterDef) {
  currentChar = c;
  save.lastChar = c.id;
  if (!save.played.includes(c.id)) save.played.push(c.id);
  // 매점 간식: 사 둔 종류마다 하나씩 먹고 간다
  runSnacks = packedSnacks();
  for (const id of runSnacks) save.snacks[id]--;
  persist();
  sfx.click();
  show(null);
  hud.hidden = false;
  lastHudKey = '';
  game.start({ character: c, meta: { ...save.meta }, tutorial: save.runs === 0, snacks: runSnacks, hat: save.hat, mode: runMode });
  save.runs++;
  persist();
  startMusic();
}

// ---------- HUD ----------
let lastHudKey = '';
const xpFill = $('.xp-fill');
const xpLevel = $('.xp-level');
const clock = $('.clock');
const killCount = $('.kill-count');
const goldCount = $('.gold-count');
const bossBar = $('.boss-bar');
const bossFill = $('.boss-bar i');
const bossName = $('.boss-name');
const period = $('.period');

interface SlotItem {
  icon: string;
  color: string;
  name: string;
  label: string;
  evo?: boolean;
}

function slotsHtml(items: SlotItem[], total: number) {
  let html = '';
  for (let i = 0; i < total; i++) {
    const it = items[i];
    html += it
      ? `<div class="slot ${it.evo ? 'evo' : ''}" style="--c:${it.color}" title="${it.name}"><img src="${iconUrl(it.icon)}" alt="" />${it.label ? `<i>${it.label}</i>` : ''}</div>`
      : `<div class="slot empty"></div>`;
  }
  return html;
}

let lastHud: HudState | null = null;
// 알림판이 HUD 아래에 오도록 HUD가 끝나는 높이를 게임에 알려 준다
function measureHud() {
  game.uiTop = hud.hidden ? 0 : hud.getBoundingClientRect().bottom;
}
window.addEventListener('resize', () => requestAnimationFrame(measureHud));
game.onHud = (h) => {
  lastHud = h;
  xpFill.style.width = `${Math.min(100, (h.xp / h.xpNeed) * 100)}%`;
  xpLevel.textContent = `LV ${h.level}`;
  if (h.story) {
    // 스토리 모드: 시험장 시계 + 지금 교시
    clock.textContent = h.story.clock;
    clock.classList.toggle('late', h.story.late);
    clock.classList.remove('over');
    clock.classList.toggle('free', h.story.free);
    period.hidden = false;
    period.textContent = h.story.label;
  } else {
    clock.textContent = fmt(h.time);
    clock.classList.toggle('late', h.time > VICTORY_TIME - 60 && h.time < VICTORY_TIME);
    clock.classList.toggle('over', h.time >= VICTORY_TIME);
    clock.classList.remove('free');
    period.hidden = true;
  }
  killCount.textContent = h.kills.toLocaleString();
  goldCount.textContent = h.gold.toLocaleString();
  bossBar.hidden = h.boss < 0;
  if (h.boss >= 0) {
    bossFill.style.width = `${h.boss * 100}%`;
    bossName.textContent = h.bossName;
    bossBar.classList.toggle('secret', h.bossClass === 'secret');
    bossBar.classList.toggle('villain', h.bossClass === 'villain');
  }
  const key = JSON.stringify([h.weapons, h.passives, h.relics, h.trophies, h.boss >= 0]);
  if (key !== lastHudKey) {
    lastHudKey = key;
    $('.slots.weapons').innerHTML = weaponSlots(h);
    $('.slots.passives').innerHTML = passiveSlots(h);
    $('.slots.relics').innerHTML = relicSlots(h);
    measureHud();
  }
};

const weaponSlots = (h: HudState) =>
  slotsHtml(
    h.weapons.map(([id, lv, evo, limit]) => ({
      icon: evo ? `${id}-evo` : id,
      color: evo ? '#ffd36b' : WEAPONS[id].color,
      name: evo ? WEAPONS[id].evo.name : WEAPONS[id].name,
      label: limit ? `★${limit}` : evo ? '★' : String(lv),
      evo: evo || limit > 0,
    })),
    6,
  );
const passiveSlots = (h: HudState) =>
  slotsHtml(
    h.passives.map(([id, lv]) => ({ icon: id, color: PASSIVES[id].color, name: PASSIVES[id].name, label: lv >= PASSIVES[id].maxLevel ? 'M' : String(lv) })),
    6,
  );
const relicSlots = (h: HudState) =>
  slotsHtml(
    [
      ...h.relics.map((id) => ({ icon: `relic-${id}`, color: RELICS[id].color, name: RELICS[id].name, label: '', evo: true })),
      ...h.trophies.map(([id, lv]) => ({ icon: `trophy-${id}`, color: TROPHIES[id].color, name: TROPHIES[id].name, label: lv > 1 ? String(lv) : '', evo: true })),
    ],
    h.relics.length + h.trophies.length,
  );

// ---------- popup input guard ----------
// 레벨업 · 족보 창은 뜨고 0.5초 동안 입력을 받지 않는다. 이동하려고 화면을 톡톡 치던 손가락,
// 앞 창을 닫던 연타, 캐릭터 카드 더블 탭이 방금 뜬 창을 보지도 못한 채 눌러 버리는(씹히는) 걸 막는다
const POPUP_ARM_MS = 500;
let popupAt = 0;
let pressAt = 0;
const tracksPress = 'PointerEvent' in window;
window.addEventListener('pointerdown', () => (pressAt = performance.now()), { capture: true, passive: true });
const armPopup = () => (popupAt = performance.now());
function popupArmed(e?: Event) {
  if (performance.now() - popupAt < POPUP_ARM_MS) return false;
  // 창이 뜨기 전부터 누르고 있던 손가락이 창 위에서 떨어지며 만든 클릭도 받지 않는다
  if (tracksPress && e instanceof MouseEvent && e.detail > 0 && pressAt < popupAt) return false;
  return true;
}

// ---------- level up ----------
let currentChoices: Choice[] = [];
game.onLevelUp = (choices) => {
  armPopup();
  currentChoices = choices;
  const { weapons, passives } = game.build;
  const wrap = $('.choices');
  wrap.innerHTML = '';
  choices.forEach((c, i) => {
    const d = describeChoice(c, weapons, passives);
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.style.setProperty('--c', d.color);
    btn.style.animationDelay = `${i * 60}ms`;
    const pips = d.max ? `<span class="pips">${Array.from({ length: d.max }, (_, k) => `<i class="${k < d.level ? 'on' : ''}"></i>`).join('')}</span>` : '';
    btn.innerHTML = `
      <span class="choice-icon"><img src="${iconUrl(d.icon)}" alt="" /></span>
      <span class="choice-body">
        <span class="choice-head"><strong>${d.name}</strong><em class="${d.tag === 'NEW' ? 'new' : c.kind === 'fuse' || c.kind === 'limit' ? 'special' : ''}">${d.tag}</em></span>
        <span class="choice-desc">${d.desc}</span>
        ${d.hint ? `<span class="choice-hint">${d.hint}</span>` : ''}
        ${pips}
      </span>
      <kbd>${i + 1}</kbd>`;
    btn.addEventListener('click', (e) => pick(i, e));
    wrap.appendChild(btn);
  });
  const rr = $<HTMLButtonElement>('.reroll-btn');
  const wallet = $('.rr-wallet');
  if (game.rerolls > 0) {
    rr.innerHTML = `<img src="${iconUrl('reroll')}" alt="" />다시 고르기 ${game.rerolls}`;
    rr.disabled = false;
    wallet.hidden = true;
  } else {
    // 공짜 기회를 다 쓰면 이번 판 용돈으로 (50원부터, 쓸 때마다 50원씩 오른다)
    const cost = game.rerollCost;
    rr.innerHTML = `<img src="${iconUrl('reroll')}" alt="" />다시 고르기 <b class="rr-cost">${goldTag(cost)}</b>`;
    rr.disabled = game.shownGold < cost;
    wallet.hidden = false;
    wallet.innerHTML = `용돈 ${goldTag(game.shownGold)}`;
  }
  if (lastHud) $('.levelup-build').innerHTML = `<div class="slots">${weaponSlots(lastHud)}</div><div class="slots">${passiveSlots(lastHud)}</div>`;
  show('levelup');
};

function pick(i: number, e?: Event) {
  const c = currentChoices[i];
  if (!c || screens.levelup.hidden || !popupArmed(e)) return;
  sfx.click();
  show(null);
  currentChoices = [];
  game.applyChoice(c);
}

// 다시 고르기도 새 카드가 뜨면 0.5초 기다린다 (연타로 기회 · 용돈이 두 번 나가지 않게)
function rerollChoices(e?: Event) {
  if (screens.levelup.hidden || !popupArmed(e)) return;
  sfx.click();
  game.reroll();
}
$('.reroll-btn').addEventListener('click', rerollChoices);

// ---------- chest ----------
game.onChest = (rewards: ChestReward[], title?: string, eyebrow?: string) => {
  armPopup();
  const evo = rewards.some((r) => r.evo);
  $('.chest-screen .eyebrow').textContent = eyebrow ?? (title ? 'SECRET BOSS LOOT' : 'SECRET NOTES');
  $('.chest-title').textContent = title ?? (evo ? '필기구 각성!' : rewards.length > 1 ? '전설의 족보' : '족보 획득');
  screens.chest.classList.toggle('evo', evo);
  const wrap = $('.rewards');
  wrap.innerHTML = rewards
    .map(
      (r, i) => `
      <div class="reward ${r.evo ? 'evo' : ''} ${r.icon === 'trophy-graduate' ? 'legend' : ''}" style="--c:${r.color};animation-delay:${200 + i * 280}ms">
        <span class="choice-icon"><img src="${iconUrl(r.icon)}" alt="" /></span>
        <span class="choice-body"><strong>${r.evo ? '★ ' : ''}${r.name}</strong><span class="choice-desc">${r.desc}</span></span>
      </div>`,
    )
    .join('');
  show('chest');
  wrap.scrollTop = 0;
  requestAnimationFrame(markMoreRewards);
};

// 족보가 길어 목록이 스크롤되면, 아래에 더 있다는 걸 끝을 흐리게 해서 알린다
function markMoreRewards() {
  const w = $('.rewards');
  w.classList.toggle('more', w.scrollTop + w.clientHeight < w.scrollHeight - 4);
}
$('.rewards').addEventListener('scroll', markMoreRewards, { passive: true });

function closeChest(e?: Event) {
  if (screens.chest.hidden || !popupArmed(e)) return;
  sfx.click();
  show(null);
  game.closeChest();
}
$('.chest-btn').addEventListener('click', closeChest);

// ---------- pause ----------
function togglePause(force?: boolean) {
  if (!game.running) return;
  if (!screens.levelup.hidden || !screens.chest.hidden) return;
  const next = force ?? Boolean(screens.pause.hidden);
  game.setPaused(next);
  show(next ? 'pause' : null);
  $('.quit-btn').textContent = game.cleared ? '하교하기 (결과 보기)' : '조퇴하기';
  // 5콤보를 한 번이라도 발동해 봤으면(이전 판 포함, 도감 기록) 쉬는 시간에 컷인 설정이 보인다
  $('.cutin-toggle').hidden = !(save.discovered.combos.includes('graduate') || lastHud?.trophyCombos.includes('graduate'));
  if (next && lastHud) {
    $('.pause-weapons').innerHTML = weaponSlots(lastHud);
    $('.pause-passives').innerHTML = passiveSlots(lastHud);
    const relics = lastHud.relics.map((id) => `<li style="--c:${RELICS[id].color}">${ico(`relic-${id}`)}<span><strong>${RELICS[id].name}</strong><small>${RELICS[id].desc}</small></span></li>`);
    const syns = SYNERGIES.filter((sy) => lastHud!.synergies.includes(sy.id)).map(
      (sy) =>
        sy.parts.length === 3
          ? `<li style="--c:#e8a020">${ico('synergy3')}<span><strong>트리플 콤보 · ${sy.name}</strong><small>${synergyText(sy)}</small></span></li>`
          : `<li style="--c:#3a7ad8">${ico('synergy')}<span><strong>콤보 · ${sy.name}</strong><small>${sy.desc}</small></span></li>`,
    );
    const limits = lastHud.weapons
      .filter(([, , , l]) => l > 0)
      .map(([id, , , l]) => `<li style="--c:#e8a020">${ico('limit')}<span><strong>${WEAPONS[id].name} 심화 학습 ★${l}/${LIMIT_MAX}</strong><small>피해량 +${Math.round(l * LIMIT_BONUS * 100)}%</small></span></li>`);
    const trophies = lastHud.trophies.map(
      ([id, lv]) =>
        `<li style="--c:${TROPHIES[id].color}">${ico(`trophy-${id}`)}<span><strong>전리품 · ${TROPHIES[id].name} LV ${lv}${lastHud!.trophyCombos.includes('graduate') ? ' (졸업 +1)' : ''}</strong><small>[${TROPHIES[id].kind}] ${describeTrophy(id, lv)}</small></span></li>`,
    );
    const trophyCombos = TROPHY_COMBOS.filter((c) => lastHud!.trophyCombos.includes(c.id))
      .sort((a, b) => b.parts.length - a.parts.length)
      .map((c) =>
      c.parts.length > 2
        ? `<li class="legend" style="--c:#e8a020">${ico('trophy-graduate')}<span><strong>5콤보 · ${c.name}</strong><small>${trophyComboText(c)}</small></span></li>`
        : `<li style="--c:#b06aff">${ico('trophy-combo')}<span><strong>전리품 조합 · ${c.name}</strong><small>${c.desc}</small></span></li>`,
    );
    const all = [...trophyCombos, ...trophies, ...syns, ...relics, ...limits];
    const snacks = runSnacks.map((id) => `<li class="snack" style="--c:#e8a020">${ico(SNACKS[id].icon)}<span><strong>${SNACKS[id].name}</strong><small>${SNACKS[id].desc}</small></span></li>`);
    $('.pause-combos').innerHTML =
      (all.length ? `<h3>콤보 · 꿀템 · 전리품</h3><ul class="combo-list">${all.join('')}</ul>` : '') +
      (snacks.length ? `<h3>챙겨 온 간식</h3><ul class="combo-list">${snacks.join('')}</ul>` : '');
    $('.stat-list').innerHTML = game.stats.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  }
}
$('.pause-btn').addEventListener('click', () => togglePause(true));
$('.resume-btn').addEventListener('click', () => togglePause(false));
$('.quit-btn').addEventListener('click', () => {
  if (game.cleared) {
    // 방학은 이미 맞이했으니 보상과 함께 결과 화면으로
    show(null);
    game.retire();
    return;
  }
  game.stop();
  stopMusic();
  hud.hidden = true;
  renderTitle();
  show('title');
});

// ---------- end ----------
function gradeFor(r: RunResult) {
  if (r.time >= VICTORY_TIME + 300) return 'S';
  if (r.victory) return 'A+';
  if (r.time >= 540) return 'A';
  if (r.time >= 360) return 'B';
  if (r.time >= 180) return 'C';
  if (r.time >= 60) return 'D';
  return 'F';
}

function endTitle(time: number) {
  if (time >= BOSS_TIMES[2]) return '수능에 깔렸다…';
  if (time >= BOSS_TIMES[1]) return '기말고사에 깔렸다…';
  if (time >= BOSS_TIMES[0]) return '중간고사에 깔렸다…';
  return '숙제에 깔렸다…';
}

game.onEnd = (r: RunResult) => {
  stopMusic();
  hud.hidden = true;
  const story = r.mode === 'story';
  const storyRun: StoryBest = { stage: r.storyStage, done: r.storyDone, free: r.freeTime, kills: r.kills };
  const isRecord = story
    ? storyBetter(storyRun, save.storyBest)
    : !save.best || r.time > save.best.time + 0.5 || (Math.abs(r.time - save.best.time) <= 0.5 && r.kills > save.best.kills);
  if (isRecord) {
    if (story) save.storyBest = storyRun;
    else save.best = { time: r.time, kills: r.kills };
  }
  save.gold += r.gold;
  const stats = {
    mode: r.mode,
    storyDone: r.storyDone,
    freeTime: r.freeTime,
    victory: r.victory,
    time: r.time,
    kills: r.kills,
    level: r.level,
    bosses: r.bosses,
    evolved: r.evolved,
    secretsSeen: save.discovered.secrets.length,
    combosSeen: save.discovered.combos.filter((id) => SECRET_COMBOS.some((c) => c.id === id)).length,
    studentsPlayed: save.played.length,
  };
  const unlocked = ACHIEVEMENTS.filter((a) => !save.achievements.includes(a.id) && a.check(stats));
  for (const a of unlocked) {
    save.achievements.push(a.id);
    save.gold += a.reward;
  }
  persist();
  $('.new-records').innerHTML = unlocked
    .map((a, i) => `<span class="new-record" style="animation-delay:${1500 + i * 200}ms">생활기록부 · ${a.name} <b>+${a.reward}원</b></span>`)
    .join('');

  const grade = story ? storyGrade(r) : gradeFor(r);
  const extra = r.time - VICTORY_TIME;
  if (story) {
    const at = STORY_STAGES[Math.min(r.storyStage, STORY_STAGES.length - 1)];
    $('.end-eyebrow').textContent = r.storyDone ? (r.freeTime >= 1 ? `수능 완주 · 자유 시간 +${fmt(r.freeTime)}` : '수능 완주') : `REPORT CARD · ${r.storyClock}`;
    $('.end-title').textContent = r.storyDone ? (r.freeTime >= 60 ? '수능 끝, 자유를 만끽했다!' : '수능 완주!') : `${at.period} ${at.short} 시간에 쓰러졌다…`;
  } else {
    $('.end-eyebrow').textContent = r.victory ? (extra >= 1 ? `SCHOOL'S OUT · 보충수업 +${fmt(extra)}` : "SCHOOL'S OUT") : 'REPORT CARD';
    $('.end-title').textContent = r.victory ? (extra >= 1 ? '방학까지 버텼다!' : '방학이다!') : endTitle(r.time);
  }
  $('.grade').textContent = grade;
  $('.grade').dataset.grade = grade[0];
  screens.end.classList.toggle('victory', r.victory);
  $('.stats').innerHTML = `
    <div><span>버틴 시간</span><b>${fmt(r.time)}</b></div>
    <div><span>격파 수</span><b>${r.kills.toLocaleString()}</b></div>
    <div><span>도달 레벨</span><b>${r.level}</b></div>
    <div class="gold-stat"><span>받은 용돈</span><b><img src="${iconUrl('gold')}" alt="" />${r.gold.toLocaleString()}</b></div>`;
  const secretKills = r.bosses.filter((t) => t >= 3 && t <= 7).length;
  // 스토리 모드: 빌런 도장 (자유 시간에 다시 잡은 빌런은 개수로)
  const STAMP_NAMES: Record<number, string> = { 8: '다리떨기', 9: '기침', 10: 'AI 안경', 11: '리트라이 고양이', 12: '세무냥이', 13: '종합 선물 세트' };
  const again = Math.max(0, r.bosses.filter((t) => t >= 8).length - new Set(r.bosses.filter((t) => t >= 8)).size);
  $('.boss-stamps').innerHTML = story
    ? VILLAIN_TIERS.map((t, i) => `<span class="stamp villain ${r.bosses.includes(t) ? 'on' : ''}" style="animation-delay:${900 + i * 140}ms">${STAMP_NAMES[t]}${r.bosses.includes(t) ? ' 격파' : ''}</span>`).join('') +
      (again ? `<span class="stamp on villain" style="animation-delay:1800ms">돌아온 빌런 ×${again}</span>` : '')
    : [0, 1, 2].map((t, i) => `<span class="stamp ${r.bosses.includes(t) ? 'on' : ''}" style="animation-delay:${900 + i * 180}ms">${BOSS_NAMES[t]}${r.bosses.includes(t) ? ' 격파' : ''}</span>`).join('') +
      (secretKills ? `<span class="stamp on secret" style="animation-delay:1440ms">시크릿 보스 ×${secretKills}</span>` : '');
  const max = Math.max(1, ...r.damage.map(([, d]) => d));
  $('.damage-table').innerHTML = r.damage.length
    ? `<h3>필기구별 피해량</h3>` +
      r.damage
        .map(
          ([id, d]) => `
        <div class="dmg-row" style="--c:${WEAPONS[id].color}">
          <img src="${iconUrl(r.evolvedIds.includes(id) ? `${id}-evo` : id)}" alt="" />
          <span class="dmg-name">${r.evolvedIds.includes(id) ? `★ ${WEAPONS[id].evo.name}` : WEAPONS[id].name}</span>
          <span class="dmg-bar"><i style="width:${(d / max) * 100}%"></i></span>
          <b>${Math.round(d).toLocaleString()}</b>
        </div>`,
        )
        .join('')
    : '';
  $('.end-best').textContent = isRecord
    ? '새로운 최고 기록!'
    : story
      ? save.storyBest
        ? `최고 기록 · ${storyBestText(save.storyBest)}`
        : ''
      : save.best
        ? `최고 기록 · ${fmt(save.best.time)}`
        : '';
  setTimeout(() => show('end'), 700);
};

$('.retry-btn').addEventListener('click', () => startRun(currentChar));
$('.menu-btn').addEventListener('click', () => {
  sfx.click();
  renderTitle();
  show('title');
});

// ---------- gamepad ----------
// A·B·X = 선택지 1·2·3, Y = 다시 고르기, A = 확인, Start = 쉬는 시간
let padPrev: boolean[] = [];
function pollPad() {
  const pad = navigator.getGamepads?.().find((g) => g && g.connected);
  if (pad) {
    const now = pad.buttons.map((b) => b.pressed);
    const hit = (i: number) => Boolean(now[i] && !padPrev[i]);
    if (introActive()) {
      if (hit(0)) introAdvance();
      else if (hit(9) || hit(1)) introSkip();
    } else if (!screens.levelup.hidden) {
      if (hit(0)) pick(0);
      else if (hit(1)) pick(1);
      else if (hit(2)) pick(2);
      else if (hit(3)) rerollChoices();
    } else if (!screens.chest.hidden) {
      if (hit(0)) closeChest();
    } else if (game.running && hit(9)) {
      togglePause();
    } else if (!screens.pause.hidden && hit(0)) {
      togglePause(false);
    } else if (!screens.title.hidden && hit(0)) {
      $('.start-btn').click();
    } else if (!screens.select.hidden && hit(0)) {
      beginRun(currentChar);
    } else if (!screens.end.hidden && hit(0)) {
      $('.retry-btn').click();
    }
    padPrev = now;
  }
  requestAnimationFrame(pollPad);
}
requestAnimationFrame(pollPad);

// ---------- keyboard ----------
window.addEventListener('keydown', (e) => {
  // 꾹 누른 키의 반복 입력은 다음 창까지 넘어가지 않게 버린다
  if (!screens.levelup.hidden) {
    if (e.repeat) return;
    if (['1', '2', '3', '4'].includes(e.key)) pick(Number(e.key) - 1);
    if (e.key.toLowerCase() === 'r' || e.key === 'ㄱ') rerollChoices();
    return;
  }
  if (!screens.chest.hidden) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) closeChest();
    }
    return;
  }
  if (e.key === 'Escape' || e.key.toLowerCase() === 'p') togglePause();
  if ((e.key === 'Enter' || e.key === ' ') && !screens.title.hidden) {
    e.preventDefault();
    $('.start-btn').click();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.running && !game.paused) togglePause(true);
});
