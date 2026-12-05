let ctx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let sfxOn = localStorage.getItem('vs-sfx') !== '0';
let musicOn = localStorage.getItem('vs-music') !== '0';
const lastPlayed: Record<string, number> = {};
const SFX_VOL = 5;
const MUSIC_VOL = 2.6;

function ac(): AudioContext | null {
  if (!ctx) {
    try {
      // iOS: play through the ringer/silent switch like a media app
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'playback';
      ctx = new AudioContext();
    } catch {
      return null;
    }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 10;
    comp.ratio.value = 6;
    comp.attack.value = 0.003;
    comp.release.value = 0.25;
    const master = ctx.createGain();
    master.gain.value = 0.4;
    comp.connect(master).connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = sfxOn ? SFX_VOL : 0;
    sfxBus.connect(comp);
    musicBus = ctx.createGain();
    musicBus.gain.value = musicOn ? MUSIC_VOL : 0;
    musicBus.connect(comp);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(key: string, minGap: number, freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0) {
  if (!sfxOn) return;
  const a = ac();
  if (!a || !sfxBus) return;
  const now = a.currentTime + delay;
  if (minGap > 0 && lastPlayed[key] !== undefined && now - lastPlayed[key] < minGap) return;
  lastPlayed[key] = now;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain).connect(sfxBus);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function noise(key: string, minGap: number, dur: number, vol: number, freq: number, delay = 0) {
  if (!sfxOn) return;
  const a = ac();
  if (!a || !sfxBus) return;
  const now = a.currentTime + delay;
  if (lastPlayed[key] !== undefined && now - lastPlayed[key] < minGap) return;
  lastPlayed[key] = now;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const gain = a.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(sfxBus);
  src.start(now);
}

export const sfx = {
  hit: () => tone('hit', 0.045, 260, 0.05, 'square', 0.025, 120),
  crit: () => tone('crit', 0.08, 900, 0.08, 'square', 0.03, 300),
  kill: () => noise('kill', 0.035, 0.08, 0.08, 1800),
  // chain: 연속으로 주울수록 음이 올라간다
  pickup: (chain = 0) => {
    const f = 880 * Math.pow(2, Math.min(chain, 24) / 24);
    tone('pickup', 0.025, f, 0.07, 'sine', 0.04, f * 1.5);
  },
  coin: () => {
    tone('coin1', 0.05, 1320, 0.06, 'square', 0.025);
    tone('coin2', 0.05, 1760, 0.1, 'square', 0.025, undefined, 0.05);
  },
  hurt: () => {
    tone('hurt', 0.2, 180, 0.2, 'sawtooth', 0.07, 50);
    noise('hurtn', 0.2, 0.15, 0.12, 900);
  },
  zap: () => {
    noise('zap', 0.1, 0.25, 0.14, 4000);
    tone('zapt', 0.1, 1400, 0.12, 'sawtooth', 0.03, 200);
  },
  whip: () => noise('whip', 0.1, 0.09, 0.06, 6000),
  fire: () => noise('fire', 0.2, 0.35, 0.07, 700),
  shoot: () => tone('shoot', 0.06, 700, 0.07, 'triangle', 0.025, 1200),
  boom: () => {
    noise('boom', 0.12, 0.35, 0.16, 500);
    tone('boomt', 0.12, 120, 0.25, 'sine', 0.08, 40);
  },
  ice: () => tone('ice', 0.12, 1800, 0.12, 'triangle', 0.03, 2600),
  beam: () => tone('beam', 0.15, 440, 0.3, 'sawtooth', 0.025, 880),
  levelUp: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(`lv${i}`, 0, f, 0.16, 'square', 0.04, undefined, i * 0.07));
  },
  chest: () => {
    [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(`ch${i}`, 0, f, 0.25, 'triangle', 0.06, undefined, i * 0.09));
  },
  evolve: () => {
    [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => tone(`ev${i}`, 0, f, 0.4, 'sawtooth', 0.03, undefined, i * 0.06));
  },
  boss: () => {
    tone('boss', 1, 90, 1.4, 'sawtooth', 0.1, 40);
    tone('boss2', 1, 135, 1.4, 'sawtooth', 0.06, 60);
  },
  heal: () => tone('heal', 0.1, 600, 0.3, 'sine', 0.07, 1200),
  click: () => tone('click', 0.03, 900, 0.04, 'square', 0.03),
  buy: () => {
    tone('buy1', 0, 880, 0.08, 'square', 0.04);
    tone('buy2', 0, 1320, 0.15, 'square', 0.04, undefined, 0.08);
  },
  gameOver: () => {
    [392, 330, 262, 196].forEach((f, i) => tone(`go${i}`, 0, f, 0.4, 'triangle', 0.07, undefined, i * 0.25));
  },
  victory: () => {
    bellChime([523.3, 659.3, 587.3, 392, 392, 587.3, 659.3, 523.3], 0.42);
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(`vi${i}`, 0, f, 0.3, 'square', 0.035, undefined, 3.6 + i * 0.14));
  },
  // 학교 종: 딩동댕동
  bell: () => bellChime([659.3, 523.3, 587.3, 392], 0.45),
  bossShot: () => tone('bshot', 0.12, 520, 0.12, 'square', 0.035, 260),
  // 빔 프로젝터 팬: 아주 작게 웅~
  projector: () => {
    tone('proj1', 1, 110, 0.5, 'triangle', 0.018, 118);
    tone('proj2', 1, 220, 0.35, 'sine', 0.008, 236, 0.05);
  },
  siren: () => {
    for (let i = 0; i < 3; i++) {
      tone(`sir${i}a`, 0, 660, 0.22, 'square', 0.035, 880, i * 0.5);
      tone(`sir${i}b`, 0, 880, 0.22, 'square', 0.035, 660, i * 0.5 + 0.25);
    }
  },
  heartbeat: () => {
    tone('hb1', 0.3, 70, 0.12, 'sine', 0.16, 45);
    tone('hb2', 0.3, 62, 0.14, 'sine', 0.12, 40, 0.16);
  },
  warn: () => {
    tone('warn1', 0.25, 880, 0.08, 'square', 0.035);
    tone('warn2', 0.25, 880, 0.08, 'square', 0.035, undefined, 0.12);
  },
  whistle: () => {
    tone('wh1', 0.3, 2600, 0.16, 'square', 0.035);
    tone('wh2', 0.3, 2900, 0.4, 'square', 0.035, undefined, 0.18);
  },
  // 세무냥이: 냐아옹 (올라갔다가 길게 내려온다)
  meow: () => {
    tone('mw1', 0.4, 560, 0.12, 'triangle', 0.07, 940);
    tone('mw2', 0.4, 940, 0.32, 'triangle', 0.07, 470, 0.12);
    tone('mw3', 0.4, 1880, 0.3, 'sine', 0.012, 940, 0.12);
  },
  // 카메라 셔터: 찰-칵
  shutter: () => {
    noise('sh1', 0.25, 0.04, 0.22, 6000);
    tone('sh2', 0.25, 2400, 0.03, 'square', 0.03, 1200);
    tone('sh3', 0.25, 1600, 0.05, 'square', 0.035, 700, 0.08);
  },
  // ---- 스토리 오프닝 ----
  // 자명종: 따르르릉 (두 종을 빠르게 번갈아 친다)
  alarm: () => {
    for (let i = 0; i < 16; i++) tone(`alm${i}`, 0, i % 2 ? 1760 : 1568, 0.05, 'square', 0.028, undefined, i * 0.055);
  },
  // 대사 글자 소리 (아주 작게, 말하는 사람마다 높이가 다르다)
  blip: (pitch = 1) => tone('blip', 0.045, 440 * pitch * (0.94 + Math.random() * 0.12), 0.03, 'square', 0.011),
  // 교내 방송 차임: 딩동댕동
  chime: () => bellChime([523.3, 659.3, 784, 1046.5], 0.3),
  // 후배들 함성: 와아~
  cheer: () => {
    noise('chr', 0.6, 0.9, 0.1, 2400);
    tone('chw1', 0.6, 1300, 0.45, 'triangle', 0.016, 1900, 0.1);
    tone('chw2', 0.6, 1600, 0.35, 'triangle', 0.012, 2300, 0.35);
  },
  // 경찰 오토바이: 삐뽀삐뽀
  beepo: () => {
    for (let i = 0; i < 4; i++) {
      tone(`bp${i}a`, 0, 960, 0.2, 'square', 0.028, undefined, i * 0.44);
      tone(`bp${i}b`, 0, 720, 0.2, 'square', 0.028, undefined, i * 0.44 + 0.22);
    }
  },
  // 콜록 콜록
  cough: () => {
    noise('cof1', 0.5, 0.11, 0.22, 900);
    noise('cof2', 0.5, 0.13, 0.18, 750, 0.2);
  },
  // 책상이 덜덜덜
  rattle: () => {
    for (let i = 0; i < 6; i++) noise(`rt${i}`, 0, 0.035, 0.07, 1400, i * 0.05);
  },
  // 라디오 뉴스: 지직 + 뚜뚜뚜 뚜—
  radio: () => {
    noise('rdn', 0.5, 0.25, 0.05, 3200);
    [880, 880, 880, 1318.5].forEach((f, i) => tone(`rd${i}`, 0, f, i === 3 ? 0.32 : 0.09, 'sine', 0.05, undefined, 0.2 + i * 0.14));
  },
  // 위급재난문자: 귀를 찌르는 경보음 + 휴대전화 진동
  alert: () => {
    for (let i = 0; i < 10; i++) tone(`alr${i}`, 0, i % 2 ? 780 : 1050, 0.12, 'square', 0.03, undefined, i * 0.13);
    for (let i = 0; i < 3; i++) tone(`alv${i}`, 0, 150, 0.3, 'sawtooth', 0.035, 130, i * 0.42);
  },
  // 현상수배 전단이 벽에 철썩 꽂힌다
  poster: () => {
    noise('pst', 0.2, 0.14, 0.18, 1600);
    tone('pst2', 0.2, 150, 0.2, 'sine', 0.14, 60);
  },
  // 단추 스티커: 탁 탁 탁
  sticker: () => {
    for (let i = 0; i < 3; i++) {
      noise(`stk${i}`, 0, 0.03, 0.12, 3000, i * 0.16);
      tone(`stkt${i}`, 0, 900, 0.04, 'square', 0.02, 600, i * 0.16);
    }
  },
  // ---- 빌런 전리품 ----
  // 아날로그 시계: 째깍 + 초침이 휙 도는 바람
  tick: () => {
    tone('tk1', 0.2, 2200, 0.025, 'square', 0.03);
    tone('tk2', 0.2, 1700, 0.025, 'square', 0.03, undefined, 0.12);
    noise('tkw', 0.2, 0.3, 0.05, 5200, 0.06);
  },
  // 보리차 한 모금: 후루룩 + 따뜻한 음
  sip: () => {
    for (let i = 0; i < 3; i++) noise(`sip${i}`, 0, 0.07, 0.07, 900 + i * 350, i * 0.08);
    tone('sipw', 0.3, 330, 0.35, 'sine', 0.06, 520, 0.22);
  },
  // ---- 5콤보 · 졸업 선언 ----
  // 컷인: 휙 지나가는 바람 + 칼날 같은 금속음 + 묵직한 저음
  cutin: () => {
    noise('cutn', 0.3, 0.22, 0.2, 7000);
    tone('cut1', 0.3, 1800, 0.18, 'triangle', 0.05, 4200);
    tone('cut2', 0.3, 110, 0.45, 'sine', 0.18, 42);
    tone('cut3', 0.3, 2637, 0.6, 'sine', 0.035, undefined, 0.07);
    tone('cut4', 0.3, 3951, 0.4, 'sine', 0.018, undefined, 0.1);
  },
  // 마법진이 펼쳐질 때: 위로 차오르는 화음과 반짝임
  domain: () => {
    tone('dom1', 0.5, 196, 0.55, 'sawtooth', 0.022, 392);
    tone('dom2', 0.5, 294, 0.55, 'triangle', 0.04, 587);
    [784, 988, 1175, 1568].forEach((f, i) => tone(`dom3${i}`, 0, f, 0.32, 'sine', 0.03, undefined, 0.1 + i * 0.05));
  },
  // 빛기둥: 차례로 올라가는 음
  pillar: (i = 0) => {
    const f = 587 * Math.pow(2, (i % 14) / 12);
    tone('pil', 0.035, f, 0.18, 'square', 0.02, f * 2);
    tone('pils', 0.035, f * 2, 0.25, 'sine', 0.025);
    noise('piln', 0.06, 0.12, 0.05, 6000);
  },
  // 졸업 도장: 쾅
  stamp: () => {
    tone('stp1', 0.4, 92, 0.4, 'sine', 0.22, 36);
    noise('stpn', 0.4, 0.28, 0.24, 360);
    tone('stp2', 0.4, 1568, 0.7, 'sine', 0.04, undefined, 0.05);
    tone('stp3', 0.4, 2093, 0.6, 'triangle', 0.018, undefined, 0.09);
  },
  // 전리품이 하나씩 나타날 때 (도레미솔라)
  ping: (i = 0) => {
    const notes = [523.3, 587.3, 659.3, 784, 880];
    const f = notes[i % notes.length];
    tone(`ping${i}`, 0, f, 0.4, 'sine', 0.06);
    tone(`pingh${i}`, 0, f * 2, 0.22, 'triangle', 0.02);
  },
  // 짧은 금관 팡파르 (솔-도-미-솔~)
  fanfare: () => {
    const seq: [number, number, number][] = [
      [392, 0, 0.12],
      [523.3, 0.12, 0.12],
      [659.3, 0.24, 0.12],
      [784, 0.36, 0.75],
    ];
    seq.forEach(([f, d, len], i) => {
      tone(`ff${i}`, 0, f, len, 'sawtooth', 0.032, undefined, d);
      tone(`ffs${i}`, 0, f / 2, len, 'square', 0.018, undefined, d);
    });
    tone('ffc1', 0, 659.3, 0.75, 'sawtooth', 0.022, undefined, 0.36);
    tone('ffc2', 0, 523.3, 0.75, 'sawtooth', 0.022, undefined, 0.36);
    [1568, 2093, 2637].forEach((f, i) => tone(`ffsp${i}`, 0, f, 0.28, 'triangle', 0.02, undefined, 0.44 + i * 0.06));
  },
};

function bellChime(notes: number[], gap: number) {
  notes.forEach((f, i) => {
    tone(`bell${i}`, 0, f, 1.1, 'sine', 0.09, undefined, i * gap);
    tone(`bellh${i}`, 0, f * 2.01, 0.5, 'triangle', 0.025, undefined, i * gap);
  });
}

// ---------- music ----------
// 보충수업(intensity 3)에서는 템포가 빨라진다
const stepLen = () => 60 / (intensity >= 3 ? 138 : 120) / 2;
// 하굣길 같은 경쾌한 진행: A minor → F → C → G, one bar each, eighth-note arpeggios over a pulsing bass
const PROGRESSION = [
  { bass: 55, arp: [220, 261.6, 329.6, 440, 329.6, 261.6, 220, 261.6] },
  { bass: 43.65, arp: [174.6, 220, 261.6, 349.2, 261.6, 220, 174.6, 220] },
  { bass: 65.41, arp: [261.6, 329.6, 392, 523.3, 392, 329.6, 261.6, 329.6] },
  { bass: 49, arp: [196, 246.9, 293.7, 392, 293.7, 246.9, 196, 246.9] },
];
const LEAD = [659, 0, 523, 0, 659, 0, 880, 784, 698, 0, 659, 0, 523, 0, 440, 0, 392, 0, 523, 0, 659, 0, 784, 659, 587, 0, 0, 494, 0, 587, 0, 0];

let musicTimer: number | null = null;
let nextTime = 0;
let step = 0;
let intensity = 0;

function note(freq: number, t: number, dur: number, type: OscillatorType, vol: number) {
  if (!ctx || !musicBus) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(musicBus);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

let noiseBuf: AudioBuffer | null = null;
function noiseBuffer(a: AudioContext) {
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.25), a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function drum(t: number, dur: number, vol: number, type: BiquadFilterType, freq: number) {
  if (!ctx || !musicBus) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(musicBus);
  src.start(t);
  src.stop(t + dur + 0.02);
}

function kick(t: number) {
  if (!ctx || !musicBus) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.12);
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  osc.connect(g).connect(musicBus);
  osc.start(t);
  osc.stop(t + 0.2);
}

function schedule() {
  if (!ctx) return;
  while (nextTime < ctx.currentTime + 0.2) {
    const bar = PROGRESSION[Math.floor(step / 8) % PROGRESSION.length];
    const s = step % 8;
    if (s % 4 === 0) {
      note(bar.bass, nextTime, stepLen() * 3.5, 'triangle', 0.09);
      // octave-up bass so phone and laptop speakers still carry the line
      note(bar.bass * 2, nextTime, stepLen() * 3, 'square', 0.03);
    }
    const STEP = stepLen();
    if (s % 2 === 0 && intensity > 0) kick(nextTime);
    // 드럼: 하이햇은 8분음표, 스네어는 2·4박
    if (intensity > 0) {
      drum(nextTime, 0.03, s % 2 ? 0.018 : 0.03, 'highpass', 7000);
      if (s === 2 || s === 6) drum(nextTime, 0.12, 0.07, 'bandpass', 1800);
    }
    if (intensity >= 3 && s % 2) drum(nextTime + STEP / 2, 0.025, 0.014, 'highpass', 8000);
    note(bar.arp[s], nextTime, STEP * 0.9, 'square', 0.03);
    if (intensity > 1) {
      const lead = LEAD[step % LEAD.length];
      if (lead) note(lead, nextTime, STEP * 1.8, 'sawtooth', 0.028);
    }
    nextTime += STEP;
    step++;
  }
}

export function startMusic() {
  const a = ac();
  if (!a) return;
  if (musicTimer !== null) return;
  nextTime = a.currentTime + 0.1;
  step = 0;
  musicTimer = window.setInterval(schedule, 50);
}

export function stopMusic() {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function setIntensity(level: number) {
  intensity = level;
}

// 일시정지·레벨업 화면에서는 음악을 살짝 줄인다
let ducked = false;
export function setMusicDuck(on: boolean) {
  ducked = on;
  if (ctx && musicBus && musicOn) musicBus.gain.setTargetAtTime(on ? MUSIC_VOL * 0.35 : MUSIC_VOL, ctx.currentTime, 0.08);
}

export function isSfxOn() {
  return sfxOn;
}
export function isMusicOn() {
  return musicOn;
}
export function setSfx(v: boolean) {
  sfxOn = v;
  localStorage.setItem('vs-sfx', v ? '1' : '0');
  if (sfxBus) sfxBus.gain.value = v ? SFX_VOL : 0;
}
export function setMusic(v: boolean) {
  musicOn = v;
  localStorage.setItem('vs-music', v ? '1' : '0');
  if (musicBus) musicBus.gain.value = v ? MUSIC_VOL * (ducked ? 0.35 : 1) : 0;
}
export function unlockAudio() {
  ac();
}
