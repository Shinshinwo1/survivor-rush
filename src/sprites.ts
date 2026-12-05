export interface Sprite {
  frames: HTMLCanvasElement[];
  white: HTMLCanvasElement[];
  w: number;
  h: number;
}

type Palette = Record<string, string>;

const OUTLINE = '#0c0910';

function paint(rows: string[], pal: Palette, scale: number, mode: 'color' | 'white'): HTMLCanvasElement {
  const gw = rows[0].length;
  const gh = rows.length;
  const c = document.createElement('canvas');
  c.width = (gw + 2) * scale;
  c.height = (gh + 2) * scale;
  const ctx = c.getContext('2d')!;
  const filled = (x: number, y: number) => y >= 0 && y < gh && x >= 0 && x < gw && pal[rows[y][x]] !== undefined;

  ctx.fillStyle = mode === 'white' ? '#ffffff' : OUTLINE;
  for (let y = -1; y <= gh; y++) {
    for (let x = -1; x <= gw; x++) {
      if (filled(x, y)) continue;
      if (filled(x + 1, y) || filled(x - 1, y) || filled(x, y + 1) || filled(x, y - 1)) {
        ctx.fillRect((x + 1) * scale, (y + 1) * scale, scale, scale);
      }
    }
  }
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const col = pal[rows[y][x]];
      if (!col) continue;
      ctx.fillStyle = mode === 'white' ? '#ffffff' : col;
      ctx.fillRect((x + 1) * scale, (y + 1) * scale, scale, scale);
    }
  }
  return c;
}

function sprite(frames: string[][], pal: Palette, scale: number): Sprite {
  const f = frames.map((r) => paint(r, pal, scale, 'color'));
  const w = frames.map((r) => paint(r, pal, scale, 'white'));
  return { frames: f, white: w, w: f[0].width, h: f[0].height };
}

// ---------- characters (교복 입은 학생) ----------
// 걷기 4프레임: 서기 → 왼발 들기(오른팔 앞으로) → 서기 → 오른발 들기(왼팔 앞으로)
const HEAD = [
  '....HHHHH....',
  '...HHhhhHH...',
  '..HHHHHHHHH..',
  '..HHSSSSSHH..',
  '..HSESSSESH..',
  '...SpSSSpS...',
  '....SSmSS....',
];
const HEAD_LONG = [
  '....HHHHH....',
  '...HHhhhHH...',
  '..HHHHHHHHH..',
  '..HHSSSSSHH..',
  '..HSESSSESH..',
  '..HSpSSSpSH..',
  '..HHSSmSSHH..',
];
// 팔: N 내림 · L 화면 왼쪽 손이 앞으로(위로) · R 화면 오른쪽 손이 앞으로
const ARMS: Record<'N' | 'L' | 'R', [string, string]> = {
  N: ['..rRRRBRRRr..', '..SrRRRRRrS..'],
  L: ['..SRRRBRRRr..', '...rRRRRRrS..'],
  R: ['..rRRRBRRRS..', '..SrRRRRRr...'],
};
// 다리: N 두 발 · L 화면 왼쪽 발을 들어 올림 · R 오른쪽 발
const LEGS: Record<'N' | 'L' | 'R', string[]> = {
  N: ['....bb.bb....', '....bb.bb....', '...KKK.KKK...'],
  L: ['....bb.bb....', '...KKK.bb....', '.......KKK...'],
  R: ['....bb.bb....', '....bb.KKK...', '...KKK.......'],
};
const LEGS_LONG: Record<'N' | 'L' | 'R', string[]> = {
  N: ['....SS.SS....', '....WW.WW....', '...KKK.KKK...'],
  L: ['....SS.SS....', '...KKK.WW....', '.......KKK...'],
  R: ['....SS.SS....', '....WW.KKK...', '...KKK.......'],
};

function heroFrame(long: boolean, arm: 'N' | 'L' | 'R', leg: 'N' | 'L' | 'R'): string[] {
  const [a9, a10] = ARMS[arm];
  if (long) return [...HEAD_LONG, '..HrRWWWRrH..', '..HRRWBWRRH..', a9, a10, '...bbbbbbb...', ...LEGS_LONG[leg]];
  return [...HEAD, '...rRWWWRr...', '..rRRWBWRRr..', a9, a10, '....bbbbb....', ...LEGS[leg]];
}

function heroFrames(long: boolean): string[][] {
  return [heroFrame(long, 'N', 'N'), heroFrame(long, 'R', 'L'), heroFrame(long, 'N', 'N'), heroFrame(long, 'L', 'R')];
}

export interface HeroPalette {
  H: string;
  h: string;
  R: string;
  r: string;
  B: string;
  b: string;
  long?: boolean;
}

export function heroSprite(p: HeroPalette): Sprite {
  const { long, ...cols } = p;
  const frames = heroFrames(!!long);
  return sprite(frames, { ...cols, S: '#f6cfa6', E: '#1a1020', p: '#f4a49a', m: '#c8604e', W: '#f4f4f8', K: '#2a2a34' }, 3);
}

// ---------- enemies (학교생활의 적들) ----------
const PAPER: Palette = { W: '#f4f1e6', w: '#c8c2ae', l: '#8aa4d4', k: '#1a1424', R: '#e8383f' };
const WORKBOOK: Palette = { O: '#e8742a', o: '#a84a1a', Y: '#fff0a0', W: '#f4efe2', k: '#1a1424', R: '#ff3a3a' };
const SLEEPY: Palette = { C: '#cbbcf2', c: '#8a78c8', k: '#2a2048', z: '#ffffff', p: '#ff9ab8' };
const BOOKS: Palette = { B: '#3a6ad8', b: '#24449a', G: '#3aa860', g: '#226a3a', R: '#d84a3a', r: '#8a2a20', P: '#9a5ad8', p: '#5e3496', W: '#f4efe2', k: '#1a1424', Y: '#ffd23f' };
const NAG: Palette = { W: '#ffffff', w: '#b8c0d0', R: '#e8383f', k: '#1a1424' };
const CLOCK: Palette = { R: '#e03a3a', r: '#981e2a', Y: '#ffcf4a', W: '#fff8e8', k: '#1a1424', w: '#c8c0b0' };
const TEACHER: Palette = { k: '#1e1a22', S: '#f2c79b', G: '#3a3a4a', g: '#bfe4ff', T: '#2f8a5a', t: '#1e5e3c', W: '#f4f4f8', P: '#2a3a5a', R: '#c83a3a' };

// 학생주임 그림 (스토리 오프닝의 감독관도 같은 그림에 옷 색만 바꿔 쓴다)
const TEACHER_FRAMES: string[][] = [
  [
    '....kkkk....',
    '...kkkkkk...',
    '...kSSSSk...',
    '...GgSGgS...',
    '...SSSSSS...',
    '....SRRS....',
    '..TTTWWTTT..',
    '.TTTTWTTTT..',
    '.TTTTWTTTSW.',
    '.STTTTTTT...',
    '..TTTTTTT...',
    '..PPPPPPP...',
    '..PP...PP...',
    '..kk...kk...',
  ],
  [
    '....kkkk....',
    '...kkkkkk.W.',
    '...kSSSSk.S.',
    '...GgSGgS.T.',
    '...SSSSSS.T.',
    '....SRRS..T.',
    '..TTTWWTTTT.',
    '.TTTTWTTTT..',
    '.TTTTWTTTT..',
    '.STTTTTTT...',
    '..TTTTTTT...',
    '..PPPPPPP...',
    '..PP...PP...',
    '..kk...kk...',
  ],
];

function examPalette(header: string, headerDark: string): Palette {
  return { W: '#f6f2e4', w: '#c8c2ae', H: header, h: headerDark, l: '#9ab0d8', k: '#1a1424', R: '#ff2a3d', r: '#e8383f' };
}

const EXAM = [
  '.WWWWWWWWWWWWWW.',
  'WHHHHHHHHHHHHHHw',
  'WHWWhWWHHWWhWWHw',
  'WHHHHHHHHHHHHHHw',
  'WWWWWWWWWWWWWWWw',
  'WWkkWWWWWWWWkkWw',
  'WWWkkWWWWWWkkWWw',
  'WWWRRkWWWWkRRWWw',
  'WWWRRkWWWWkRRWWw',
  'WWWWWWWWWWWWWWWw',
  'WWkWkWkWkWkWkWWw',
  'WWWkWkWkWkWkWWWw',
  'WlllllllWWrrrWWw',
  'WllllllWWrWWWrWw',
  'WlllllllWrWWWrWw',
  'WllllllWWWrrrWWw',
  'wwwwwwwwwwwwwwww',
];

// ---------- 시크릿 보스 (10분 이후) ----------
const PRINCIPAL = [
  '.....SSSSSS.....',
  '....SSSSSSSS....',
  '...GSSSSSSSSG...',
  '..GGkkkkSkkkkGG.',
  '..GGkggkSkggkGG.',
  '...SkkkkSkkkkS..',
  '...SSSSSsSSSSS..',
  '...SSSkkkkkSSS..',
  '....SSkOOOkSS...',
  '.....SSSSSSS..MM',
  '...BBBWRRWBBB.MM',
  '..BBBBWRRWBBBBm.',
  '.BBBBBBRRBBBBSm.',
  '.BBbBBBRRBBBBS..',
  '.BBbBBBBBBBBB...',
  '.SS.BBBBBBBBB...',
  '....PPPP.PPPP...',
  '...kkkkk.kkkkk..',
];
const COACH = [
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '....HSSSSSSH....',
  '....DDDSSDDD....',
  '....SDDSSDDS....',
  '....SSSSSSSS....',
  '....SSRRRRSS....',
  '.....SSRRSS.....',
  '..TTTTTWWTTTTT..',
  '.TTTTTkWWkTTTTT.',
  '.TTTTTTkYTTTTTT.',
  'SSTTTTTWWTTTTTSS',
  'SS.TTTTWWTTTT.SS',
  '...tTTTWWTTTt...',
  '...WTTTTTTTTW...',
  '...WTTT..TTTW...',
  '...WTTT..TTTW...',
  '..kkkkk..kkkkk..',
];
const ASSESS = [
  '..........Y.Y...',
  '...........O....',
  '..........Y.Y...',
  '..........k.....',
  '.........k......',
  '..WWWWWWWkWWWW..',
  '..WllllllllllWw.',
  '.WWWWWWWWWWWWWw.',
  '.WkkWWWWWWWWkkw.',
  '.WWRkWWWWWWkRWw.',
  '.WWWWWkkkkWWWWw.',
  '.WWWWkWWWWkWWWw.',
  'FFFFFFFFFFFFFFFf',
  'FRRRRFFFFFFFFFFf',
  'FRWRRFFFFFFFFFFf',
  'FRRRRFFFFFFFFFFf',
  'ffffffffffffffff',
  '..kkk......kkk..',
];
const OMR = [
  'RRRRRRRRRRRRRRRR',
  'RWWWWWWWWWWWWWWR',
  'RWkkWWWWWWWWkkWR',
  'RWWkEWWWWWWEkWWR',
  'RWWWWWkkkkWWWWWR',
  'RWWWWkWWWWkWWWWR',
  'RRRRRRRRRRRRRRRR',
  'RWoWkWoWoWkWoWWR',
  'RWkWoWoWkWoWoWWR',
  'RWoWoWkWoWoWkWWR',
  'RWoWkWoWoWkWoWWR',
  'RWkWoWoWkWoWoWWR',
  'RWoWoWkWoWoWkWWR',
  'RWoWkWoWoWoWoWWR',
  'RWWWWWWWWWWWWWWR',
  'RrrrrrrrrrrrrrrR',
  '..kkk......kkk..',
  '..kkk......kkk..',
];
const NSU = [
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '...HHhhhhhhHH...',
  '...HhCCCCCChH...',
  '...HhkkkCkkkhH..',
  '...HhkgkCkgkhH..',
  '...HhuuCCCuuhH..',
  '...HhCCkkkCChH..',
  '...HHhCCCCChHH..',
  '..HHHHHHHHHHHHH.',
  '.HHHHBBBBWHHHHHH',
  '.HHHHBBBBWHHHHH.',
  '.HHhHBBBBWHHhHH.',
  '.HHhHHHHHHHHhHH.',
  '.HHhHHHHHHHHhHH.',
  '..HHHHHHHHHHHH..',
  '..H.HHH..HHH.H..',
  '..H..H....H..H..',
];

let cache: ReturnType<typeof buildAll> | null = null;

function buildAll() {
  return {
    // 쪽지시험: 펄럭이며 날아다니는 시험지
    bat: sprite(
      [
        [
          'WW..........WW',
          'WlW.WWWWWW.WlW',
          '.WWWWkWWkWWWW.',
          '....WWWWWW....',
          '....WRWWRW....',
          '....WWRRWW....',
          '....WllllW....',
          '....wwwwww....',
        ],
        [
          '..............',
          '....WWWWWW....',
          '....WkWWkW....',
          '.WWWWWWWWWWWW.',
          'WlW.WRWWRW.WlW',
          'WW..WWRRWW..WW',
          '....WllllW....',
          '....wwwwww....',
        ],
      ],
      PAPER,
      3,
    ),
    // 밀린 숙제: 팔을 뻗고 쫓아오는 숙제 종이
    zombie: sprite(
      [
        [
          '..WWWWWWWw..',
          '..WllllllWw.',
          '..WWWWWWWWw.',
          '..WkWWWWkWw.',
          '..WkWWWWkWw.',
          '..WWWkkWWWw.',
          '..WllllllWkk',
          '..WWWWWWWWw.',
          '..WllllllWkk',
          '..WWWWWWWWw.',
          '..wwwwwwwww.',
          '...kk..kk...',
          '...kk..kk...',
          '..kkk..kkk..',
        ],
        [
          '..WWWWWWWw..',
          '..WllllllWw.',
          '..WWWWWWWWw.',
          '..WkWWWWkWw.',
          '..WkWWWWkWw.',
          '..WWWkkWWWw.',
          '..WllllllWkk',
          '..WWWWWWWWw.',
          '..WllllllWkk',
          '..WWWWWWWWw.',
          '..wwwwwwwww.',
          '...kk.kk....',
          '..kk...kk...',
          '.kkk...kkk..',
        ],
      ],
      PAPER,
      3,
    ),
    // 문제집: 두껍고 화난 문제집
    skeleton: sprite(
      [
        [
          '..OOOOOOOOW.',
          '..OYYYYYYOWW',
          '..OOOOOOOOWW',
          '..OkkOOkkOWW',
          '..OORkOkROWW',
          '..OOOOOOOOWW',
          '..OOkkkkOOWW',
          '.kOOOOOOOOWk',
          'k.OYYYYYYOWk',
          '..OOOOOOOOW.',
          '..oooooooo..',
          '...kk..kk...',
          '...kk..kk...',
          '..kkk..kkk..',
        ],
        [
          '..OOOOOOOOW.',
          '..OYYYYYYOWW',
          '..OOOOOOOOWW',
          '..OkkOOkkOWW',
          '..OORkOkROWW',
          '..OOOOOOOOWW',
          '..OOkkkkOOWW',
          '.kOOOOOOOOWk',
          'k.OYYYYYYOWk',
          '..OOOOOOOOW.',
          '..oooooooo..',
          '...kk.kk....',
          '..kk...kk...',
          '.kkk...kkk..',
        ],
      ],
      WORKBOOK,
      3,
    ),
    // 졸음: 꾸벅꾸벅 떠다니는 졸음 귀신
    ghost: sprite(
      [
        [
          '....CCCC..zz',
          '..CCCCCCC..z',
          '.CCCCCCCCCzz',
          '.CCCCCCCCCc.',
          '.CkkkCkkkCc.',
          '.CCCCCCCCCc.',
          '.CpCCCCCpCc.',
          '.CCCCkkCCCc.',
          '.CCCCkkCCCc.',
          '.cCCCCCCCCc.',
          '.cC.cCC.cCc.',
          '.c...c...c..',
        ],
        [
          '....CCCC.z..',
          '..CCCCCCCzz.',
          '.CCCCCCCCC.z',
          '.CCCCCCCCCc.',
          '.CkkkCkkkCc.',
          '.CCCCCCCCCc.',
          '.CpCCCCCpCc.',
          '.CCCCkkCCCc.',
          '.CCCCkkCCCc.',
          '.cCCCCCCCCc.',
          '..cC.cCC.cC.',
          '...c...c...c',
        ],
      ],
      SLEEPY,
      3,
    ),
    // 참고서 탑 (엘리트): 쌓아 올린 책 더미
    golem: sprite(
      [
        [
          '.....BBBBBBb....',
          '.....WWWWWWb....',
          '....GGGGGGGGg...',
          '....GYYYYYYGg...',
          '....WWWWWWWWg...',
          '...RRRRRRRRRRr..',
          '..kRkkRRRRkkRrk.',
          '.k.RRkYRRYkRRr.k',
          'k..RRRRRRRRRRr..',
          '...RRRkkkkRRRr..',
          '...WWWWWWWWWWr..',
          '..PPPPPPPPPPPPp.',
          '..PYYYYYYYYYYPp.',
          '..WWWWWWWWWWWWp.',
          '....kkk..kkk....',
          '...kkkk..kkkk...',
        ],
      ],
      BOOKS,
      4,
    ),
    // 시험 보스: 중간고사 · 기말고사 · 수능
    reaper: sprite([EXAM], examPalette('#3a6ad8', '#24449a'), 5),
    reaper2: sprite([EXAM], examPalette('#8a3ad8', '#5a2496'), 5),
    reaper3: sprite([EXAM], examPalette('#2a2430', '#ff3a4a'), 5),
    principal: sprite(
      [PRINCIPAL],
      { S: '#f2c79b', s: '#d8a070', G: '#b8b8c0', k: '#1a1424', g: '#bfe4ff', O: '#8a2a2a', M: '#9a9aa8', m: '#3a3a44', B: '#2a3456', b: '#1a2038', W: '#f4f4f8', R: '#c83a3a', P: '#2a2a38' },
      5,
    ),
    coach: sprite(
      [COACH],
      { H: '#1e1a22', S: '#f2c79b', D: '#2a2a34', R: '#8a2a2a', T: '#d83a3a', t: '#982030', W: '#f4f4f8', Y: '#ffd23f', k: '#1a1424' },
      5,
    ),
    assess: sprite(
      [ASSESS],
      { W: '#f4f1e6', w: '#c8c2ae', l: '#8aa4d4', k: '#1a1424', R: '#e8383f', Y: '#ffd23f', O: '#ff8a2a', F: '#e8a83a', f: '#a8701a' },
      5,
    ),
    omr: sprite([OMR], { R: '#f07a8a', r: '#c84a5a', W: '#fffaf4', o: '#ffd0d8', k: '#1a1424', E: '#ff2a3d' }, 5),
    nsu: sprite(
      [NSU],
      { H: '#4a3a6a', h: '#2e2448', C: '#d8d0f0', k: '#1a1424', g: '#9ad8ff', u: '#8a78b8', B: '#e8742a', W: '#f4efe2' },
      5,
    ),
    // ---- 수능 빌런 (스토리 모드) ----
    // 다리떨기 빌런: 다리를 덜덜 떨어 책상을 흔든다 (2프레임)
    shaker: sprite(
      [
        [
          '.....HHHHHH.....',
          '....HHhHHHHH....',
          '...HHHHHHHHHH...',
          '...HHSSSSSSHH...',
          '...HSkkSSkkSH...',
          '...HSSSSSSSSH...',
          '....SSSSkkkS....',
          '.....rWWWWr.....',
          '...RRRWBBWRRR...',
          '..SRRRRBBRRRRS..',
          'DDDWWWWDDDDDDDDD',
          'dddddddddddddddd',
          '.g..bbb..bbb..g.',
          '.g..bbb..bbb..g.',
          '.g..bb....bb..g.',
          '.g..bb....bb..g.',
          '.g.kkk....kkk.g.',
          '.gg..........gg.',
        ],
        [
          '.....HHHHHH.....',
          '....HHhHHHHH....',
          '...HHHHHHHHHH...',
          '...HHSSSSSSHH...',
          '...HSkkSSkkSH...',
          '...HSSSSSSSSH...',
          '....SSSSkkkS....',
          '.....rWWWWr.....',
          '...RRRWBBWRRR...',
          '..SRRRRBBRRRRS..',
          'DDDWWWWDDDDDDDDD',
          'dddddddddddddddd',
          '.g..bbb..bbb..g.',
          '.g..bbb..bbb..g.',
          '.g..bb....bb..g.',
          '.g.kkk....bb..g.',
          '.g........kkk.g.',
          '.gg..........gg.',
        ],
      ],
      { H: '#2a1e24', h: '#5a4450', S: '#f2c79b', k: '#1a1424', r: '#1e2a50', W: '#f4f4f8', B: '#c83a3a', R: '#2e4a8a', D: '#d8a060', d: '#8a5428', g: '#8a8a98', b: '#2a2a3a' },
      5,
    ),
    // 기침 빌런: 마스크는 턱에 걸치고 콜록콜록
    cougher: sprite(
      [
        [
          '.....HHHHHH.....',
          '....HHHHHHHH....',
          '...HHHhhHHHHH...',
          '...HHSSSSSSHH...',
          '...HSkkSSkkSH...',
          '...HpSSrrSSpH...',
          '....SSSkkSSS....',
          '....MmMMMMmM....',
          '...FFFFFFFFFF...',
          '..GGGFfGGGGGGG..',
          '.GGGGFfGGGGGGGG.',
          'SGGGGFfGGGGGGGGT',
          'S.GGGGGGGGGGGGTT',
          '...bbbbbbbbbb...',
          '...bbbb..bbbb...',
          '...bbbb..bbbb...',
          '...bbb....bbb...',
          '..kkkk....kkkk..',
        ],
      ],
      { H: '#3a2418', h: '#6a4430', S: '#f2c79b', k: '#1a1424', p: '#ff8aa0', r: '#e8383f', M: '#cfe8f8', m: '#8ab8d8', F: '#d83a3a', f: '#f4e4c8', G: '#3a6a4a', T: '#ffffff', b: '#2a2a3a' },
      5,
    ),
    // AI 안경 빌런: 렌즈에 정답이 비치는 스마트 안경
    aiglass: sprite(
      [
        [
          '.....HHHHHH.....',
          '....HHHHHHHH....',
          '...HHHhHHHHHH...',
          '...HSSSSSSSSH...',
          '..GGGGGGGGGGGG..',
          '..GcCcGSSGcCcGE.',
          '..GcccGSSGcccG..',
          '..GGGGGSSGGGGG..',
          '..wHSSWWWWSSH...',
          '....SSSSSSSS....',
          '....rWWWWWWr....',
          '..RRRRWBBWRRRR..',
          '.RRRRRRBBRRRRRR.',
          'SRRRRRRBBRRRRRRS',
          'S.bbbbbbbbbbbb.S',
          '...bbbb..bbbb...',
          '...bbbb..bbbb...',
          '..kkkkk..kkkkk..',
        ],
      ],
      { H: '#1e1a2a', h: '#4a4060', S: '#f2c79b', G: '#2a2a38', c: '#3ad8ff', C: '#d8faff', E: '#ff2a3d', w: '#f4f4f8', W: '#ffffff', r: '#1e2a50', R: '#2e4a8a', B: '#3ad8ff', b: '#2a2a3a', k: '#1a1424' },
      5,
    ),
    // 리트라이 고양이: 필승 머리띠를 맨 회색 고양이, 다크서클에 곁눈질, 손에는 작년 커닝 페이퍼 (2프레임: 눈알 굴리기)
    retrycat: sprite(
      [
        [
          '..GG........GG..',
          '..GpG......GpG..',
          '..GppGGGGGGppG..',
          '..RRRRwRRwRRRRR.',
          '..GGGgGGGGgGGGRR',
          '..GGkkGGGGkkGG..',
          '..GGYkGGGGYkGG..',
          'wwGGddGnnGddGGww',
          '..GGGWWkkWWGGG..',
          '...GGWWWWWWGG...',
          '....HHHwwHHH....',
          'g..HHHHwwHHHHCCC',
          'G..HHHHwwHHHHCcC',
          'G..HHHhhhhHHWCcC',
          'GGWHHHhhhhHHWCCC',
          '.GGHHHHHHHHHH...',
          '...bbbb..bbbb...',
          '..kkkk....kkkk..',
        ],
        [
          '..GG........GG..',
          '..GpG......GpG..',
          '..GppGGGGGGppG..',
          '..RRRRwRRwRRRRRR',
          '..GGGgGGGGgGGG.R',
          '..GGkkGGGGkkGG..',
          '..GGkYGGGGkYGG..',
          'wwGGddGnnGddGGww',
          '..GGGWWkkWWGGG..',
          '...GGWWWWWWGG...',
          '....HHHwwHHH....',
          '...HHHHwwHHHHCCC',
          'g..HHHHwwHHHHCcC',
          'G..HHHhhhhHHWCcC',
          'GGWHHHhhhhHHWCCC',
          '.GGHHHHHHHHHH...',
          '...bbbb..bbbb...',
          '..kkkk....kkkk..',
        ],
      ],
      { G: '#a4a4b4', g: '#62627a', p: '#ff9aa8', R: '#e8383f', w: '#ffffff', k: '#1a1424', Y: '#f0d040', d: '#6a5a80', n: '#ff7a9a', W: '#f8f4ec', H: '#3a7a5a', h: '#2a5a44', C: '#fff2a0', c: '#5a5a6a', b: '#2a3a5a' },
      5,
    ),
    // 세무냥이: 정장 입은 고양이, 넥타이에 초소형 카메라, 손에는 스마트폰 (2프레임: 눈치 보기 · 화면 번쩍)
    semucat: sprite(
      [
        [
          '..OO........OO..',
          '..OpO......OpO..',
          '..OppOOOOOOppO..',
          '..OOOooOOooOOO..',
          '..OOOOOOOOOOOO..',
          '..OOkkOOOOkkOO..',
          '..OOGkOOOOkGOO..',
          'wwOOOOOnnOOOOOww',
          '..OOOWWkkWWOOO..',
          '...OOWWWWWWOO...',
          '....NNWTTWNN....',
          'o..NNNWTTWNNNkkk',
          'O..NNNWkEWNNNkck',
          'O.NNNNWTTWNNWkck',
          'OOWNNNWTTWNNWkkk',
          '.OONNNNTTNNNN...',
          '...bbbb..bbbb...',
          '..kkkk....kkkk..',
        ],
        [
          '..OO........OO..',
          '..OpO......OpO..',
          '..OppOOOOOOppO..',
          '..OOOooOOooOOO..',
          '..OOOOOOOOOOOO..',
          '..OOkkOOOOkkOO..',
          '..OOkGOOOOGkOO..',
          'wwOOOOOnnOOOOOww',
          '..OOOWWkkWWOOO..',
          '...OOWWWWWWOO...',
          '....NNWTTWNN....',
          '...NNNWTTWNNNkkk',
          'o..NNNWkeWNNNkCk',
          'O.NNNNWTTWNNWkCk',
          'OOWNNNWTTWNNWkkk',
          '.OONNNNTTNNNN...',
          '...bbbb..bbbb...',
          '..kkkk....kkkk..',
        ],
      ],
      { O: '#f0a040', o: '#c06a1c', p: '#ff9aa8', k: '#1a1424', G: '#7ae05a', n: '#ff7a9a', w: '#ffffff', W: '#f8f4ec', N: '#26305a', T: '#e8b030', E: '#ff2a3d', e: '#7a1a24', c: '#3ad8ff', C: '#e8fcff', b: '#2a2a3a' },
      5,
    ),
    // 빌런 종합 선물 세트: 리본 · 필승 머리띠 · AI 안경 · 마스크 · 스마트폰 · 세금 고지서 · 떠는 다리 (2프레임)
    giftset: sprite(
      [
        [
          '.......pp...pp......',
          '......pqqp.pqqp.....',
          '.......pqqKqqp......',
          '.....HHHHHHHHHH.....',
          '....HHHHHHhHHHHH....',
          '....RRRRWRRWRRRR....',
          '...GGGGGGGGGGGGGG...',
          '...GcCcGGSSGGcCcGE..',
          '...GcccGGSSGGcccG...',
          '...GGGGGGSSGGGGGG...',
          '....HSSWWWWWWSSH....',
          '.....MmMMMMMMmM.....',
          'kk.XXXXXXYYXXXXXX.yy',
          'kcSXXXXXXYYXXXXXXSAA',
          'kcSXXxXXXYYXXXxXXSaa',
          'kcSYYYYYYYYYYYYYYSAA',
          'kkSYYYYYYYYYYYYYYSaa',
          '...XXXXXXYYXXXXXX.AA',
          '...XXxXXXYYXXXxXX...',
          '...XXXXXXYYXXXXXX...',
          '....bbbb....bbbb....',
          '....bbbb....bbbb....',
          '...kkkk......kkkk...',
        ],
        [
          '.......pp...pp......',
          '......pqqp.pqqp.....',
          '.......pqqKqqp......',
          '.....HHHHHHHHHH.....',
          '....HHHHHHhHHHHH....',
          '....RRRRWRRWRRRR....',
          '...GGGGGGGGGGGGGG...',
          '...GcCcGGSSGGcCcGE..',
          '...GcccGGSSGGcccG...',
          '...GGGGGGSSGGGGGG...',
          '....HSSWWWWWWSSH....',
          '.....MmMMMMMMmM.....',
          '...XXXXXXYYXXXXXX.yy',
          'kkSXXXXXXYYXXXXXXSAA',
          'kcSXXxXXXYYXXXxXXSaa',
          'kcSYYYYYYYYYYYYYYSAA',
          'kcSYYYYYYYYYYYYYYSaa',
          'kk.XXXXXXYYXXXXXX.AA',
          '...XXxXXXYYXXXxXX...',
          '...XXXXXXYYXXXXXX...',
          '....bbbb....bbbb....',
          '...kkkk.....bbbb....',
          '.............kkkk...',
        ],
      ],
      { p: '#ff8ac0', K: '#d83a7a', R: '#e8383f', H: '#2a1e24', h: '#5a4450', S: '#f2c79b', G: '#2a2a38', c: '#3ad8ff', C: '#d8faff', E: '#ff2a3d', W: '#ffffff', M: '#f4f4f8', m: '#b8c0d0', X: '#8a3ad8', x: '#b07aff', Y: '#ffd23f', y: '#e8383f', A: '#f4f0e8', a: '#b8b0a0', b: '#2a2a3a', k: '#1a1424', q: '#d84a9a' },
      5,
    ),
    // 학생주임: 분필을 던지는 선생님
    witch: sprite(TEACHER_FRAMES, TEACHER, 3),
    // 잔소리: 터지면 둘로 쪼개지는 말풍선
    slime: sprite(
      [
        [
          '..WWWWWWWW..',
          '.WWWRWWRWWW.',
          'WWWWRWWRWWWw',
          'WWWWRWWRWWWw',
          'WWWWWWWWWWWw',
          'WWWWRWWRWWWw',
          '.wWWWWWWWWw.',
          '..wwWWwwww..',
          '...WW.......',
          '..W.........',
        ],
        [
          '............',
          '..WWWWWWWW..',
          '.WWWRWWRWWW.',
          'WWWWRWWRWWWw',
          'WWWWWWWWWWWw',
          'WWWWRWWRWWWw',
          'wWWWWWWWWWWw',
          '.wwwWWwwwww.',
          '...WW.......',
          '..W.........',
        ],
      ],
      NAG,
      3,
    ),
    slimeling: sprite(
      [
        ['.WWWWW.', 'WWWWWWw', 'WkWkWkw', 'WWWWWWw', '.wWwww.', '.W.....'],
        ['.......', '.WWWWW.', 'WWWWWWw', 'WkWkWkw', 'wWWwwww', '.W.....'],
      ],
      NAG,
      3,
    ),
    // 지각 알람시계: 울리면 돌진
    knight: sprite(
      [
        [
          '.YY......YY.',
          'YYYY.kk.YYYY',
          '.YRRRRRRRRY.',
          '.RRWWWWWWRR.',
          'RRWWWkWWWWRr',
          'RWkkWkWkkWWr',
          'RWWWWkkkWWWr',
          'RWWWWWWWWWWr',
          'RRWWkkkkWWRr',
          '.RRWWWWWWRr.',
          '..rrrrrrrr..',
          '..kk....kk..',
        ],
        [
          'YY........YY',
          'YYYY.kk.YYYY',
          '.YRRRRRRRRY.',
          '.RRWWWWWWRR.',
          'RRWWWkWWWWRr',
          'RWkkWkWkkWWr',
          'RWWWWkkkWWWr',
          'RWWWWWWWWWWr',
          'RRWWkkkkWWRr',
          '.RRWWWWWWRr.',
          '..rrrrrrrr..',
          '.kk......kk.',
        ],
      ],
      CLOCK,
      3,
    ),

    // ---------- pickups / props ----------
    gemBlue: star('#d8ecff', '#5aa8ff', '#2860c0'),
    gemGreen: star('#e0ffd8', '#4adf6a', '#1f8a3a'),
    gemRed: star('#ffe0e4', '#ff4a6a', '#a01a3a'),
    coin: sprite([['.YYYY.', 'YYyyYY', 'YyYYYY', 'YyYYYY', 'YYyyYY', '.YYYY.']], { Y: '#ffd04a', y: '#c88a1a' }, 2),
    milk: sprite([MILK], MILK_PAL, 3),
    // 족보: 빛나는 비밀 노트
    chest: sprite(
      [
        [
          'BBBBBBBBBBBW',
          'BYYBBBBBBYYW',
          'BYBBWWWWBBYW',
          'BBBBWkkWBBBW',
          'BBBBWWWWBBBW',
          'BBBBWkkWBBBW',
          'BBBBWWWWBBBW',
          'BYBBBBBBBBYW',
          'BYYBBBBBBYYW',
          'BBBBBBBBBBBW',
          '.WWWWWWWWWWW',
        ],
      ],
      { B: '#4a2a8a', Y: '#ffcf4a', W: '#f4efe2', k: '#2a1a4a' },
      3,
    ),
    magnet: sprite([MAGNET], { R: '#ff4d5e', W: '#e8e8f0' }, 3),
    // 시크릿 보스 전리품 (바닥에 떨어진 트로피)
    trophy: sprite(
      [['..YYYYYYYY..', 'YYYWYYYYYyYY', 'Y.YWYYYYYy.Y', 'Y.YWYYYYYy.Y', '.YYYYYYYYyY.', '...YYYYYy...', '....YYyy....', '.....Yy.....', '....YYYy....', '...BBBBBB...', '...BBBBBB...']],
      { Y: '#ffcf4a', y: '#c88a1a', W: '#fff8d0', B: '#6a3a8a' },
      3,
    ),
    desk: sprite(
      [
        [
          'TTTTTTTTTTTTTT',
          'TttttttttttttT',
          'TTTTTTTTTTTTTT',
          'MMMMMMMMMMMMMM',
          'M.BBBGGGRRR..M',
          'MMMMMMMMMMMMMM',
          'M............M',
          'M............M',
          'M............M',
          'm............m',
        ],
      ],
      { T: '#d8a868', t: '#e8c088', M: '#8a909c', m: '#5a606c', B: '#3a6ad8', G: '#3aa860', R: '#d84a3a' },
      4,
    ),
    chair: sprite(
      [['.TTTTTT.', '.TttttT.', '.TTTTTT.', '.M....M.', 'TTTTTTTT', 'tttttttt', '.M....M.', '.M....M.', '.M....M.', '.m....m.']],
      { T: '#c89858', t: '#a87838', M: '#8a909c', m: '#5a606c' },
      4,
    ),
    plant: sprite(
      [
        [
          '..G.G..G..',
          '.GGgG.GgG.',
          'GgGGGGGGgG',
          '.GGgGGgGG.',
          '..GGgGGG..',
          '...GGGG...',
          '..PPPPPP..',
          '..pPPPPp..',
          '...PPPP...',
          '...pppp...',
        ],
      ],
      { G: '#4ab85a', g: '#2a7a3a', P: '#c8683a', p: '#8a4422' },
      4,
    ),
    books: sprite(
      [['..RRRRRRR...', '..WWWWWWR...', '.BBBBBBBBB..', '.BWWWWWWWB..', 'GGGGGGGGGGG.', 'GWWWWWWWWWG.', '.YYYYYYYYYY.', '.YWWWWWWWWY.']],
      { R: '#d84a3a', B: '#3a6ad8', G: '#3aa860', Y: '#e8a83a', W: '#f4efe2' },
      4,
    ),
    lamp: sprite(
      [['...kkkk.', '..kGGGGk', '.kGGGGGk', '..k.YY..', '...k....', '....k...', '.....k..', '....k...', '...k....', '.kkkkk..']],
      { k: '#3a3a44', G: '#3a8a5a', Y: '#fff2a0' },
      3,
    ),
  };
}

// 바나나우유 팩
const MILK = ['..WWWW..', '.WWWWWW.', 'WwwwwwwW', 'YYYYYYYy', 'YGGGGGYy', 'YGhYYGYy', 'YGGGGGYy', 'YYYYYYYy', 'YBBBBBYy', 'YYYYYYYy', 'yyyyyyyy'];
const MILK_PAL: Palette = { W: '#ffffff', w: '#c8c8d4', Y: '#ffe46a', y: '#d8b030', G: '#4ab85a', h: '#fff4a0', B: '#a8702a' };

const MAGNET = ['.RRRRRRR.', 'RRRRRRRRR', 'RRR...RRR', 'RRR...RRR', 'RRR...RRR', 'RRR...RRR', 'WWW...WWW', 'WWW...WWW'];

// 경험치: 참 잘했어요 별 스티커
function star(hi: string, base: string, dark: string): Sprite {
  return sprite([['...A...', '..ABa..', 'AABBBaa', '.ABBBa.', '.ABaBa.', '.Ba.aB.', '.a...a.']], { A: hi, B: base, a: dark }, 2);
}

export function sprites() {
  if (!cache) cache = buildAll();
  return cache;
}

// ---------- icons (for DOM) ----------
const ICONS: Record<string, { rows: string[]; pal: Palette }> = {
  // ---- weapons ----
  wand: {
    rows: ['.........k', '........SS', '.......SBS', '......BBB.', '.....BWB..', '....BWB...', '...BBB....', '..BbB.....', '.CBb......', 'CC........'],
    pal: { k: '#2a2a2a', S: '#c8ccd8', B: '#3a7ad8', b: '#24509a', W: '#9ac0ff', C: '#e8ecf4' },
  },
  aura: {
    rows: ['..kkkkkk..', '.k......k.', 'k........k', 'k........k', 'MM......MM', 'MmM....MmM', 'MmM....MmM', '.MM....MM.'],
    pal: { k: '#3a3a4a', M: '#4ad0a8', m: '#a8ffe0' },
  },
  orbit: {
    rows: ['.........k', '........TT', '.......YTT', '......YYy.', '.....YYy..', '....YYy...', '...YYy....', '..MYy.....', '.PPM......', 'PPP.......'],
    pal: { k: '#2a2a2a', T: '#f0c890', Y: '#ffd23f', y: '#d8a020', M: '#b8bcc8', P: '#ff8aa0' },
  },
  lightning: {
    rows: ['....YYYY..', '...YYYY...', '..YYYY....', '.YYYYYYY..', '....YYY...', '...YYY....', '..YYY.....', '.YY.......', 'Y.........'],
    pal: { Y: '#ffe04a' },
  },
  whip: {
    rows: ['........RR', '.......RkR', '......RRR.', '.....RkR..', '....RRR...', '...RkR....', '..RRR.....', '.RkR......', 'RRR.......', 'RR........'],
    pal: { R: '#9fd8ff', k: '#2a4a6a' },
  },
  fire: {
    rows: ['.......GG.', '......GGGG', '.....BBGG.', '....BBBB..', '...BWBB...', '..BWBB....', '.CCBB.....', 'CCCC......', 'CCC.......'],
    pal: { G: '#f6ff4a', B: '#ffe84a', W: '#fffbc0', C: '#5a5a6a' },
  },
  axe: {
    rows: ['.rRRRRRRR.', '.rRYYYYRR.', '.rRRRRRRR.', '.rRRYYRRR.', '.rRRRRRRR.', '.rRRRRRRR.', '.rRYYYYRR.', '.rRRRRRRRW', '..WWWWWWWW'],
    pal: { R: '#c84a3a', r: '#8a2a20', Y: '#ffd36b', W: '#f4efe2' },
  },
  cross: {
    rows: ['.........W', '.......WWW', '.....WWWWl', '...WWWWWl.', '.WWWWWWl..', 'WWWWWll...', '...WWl....', '....Wl....', '....l.....'],
    pal: { W: '#f4f6ff', l: '#a8b4d0' },
  },
  frost: {
    rows: ['..........', '.BBBBBB...', 'BBhhhhBB..', 'BBBBBBBBB.', 'BBbbbbBBBB', '.BBBBBBBWW', '......WWW.', 'WWWWWWW...'],
    pal: { B: '#4aa0f0', b: '#2a70c0', h: '#a8d8ff', W: '#ffffff' },
  },
  beam: {
    rows: ['R.........', '.r........', '..R.......', '...r......', '....kS....', '....SSS...', '.....SBS..', '......SSS.', '.......SSS', '........SS'],
    pal: { R: '#ff3a4a', r: '#ff9aa0', k: '#ff3a4a', S: '#b8c0d0', B: '#e0303a' },
  },
  spirit: {
    rows: ['..PPPPPPPP', '..PPPPPPPP', 'YYYYYYYYPP', 'YYYYYYYYPP', 'YkkkkkYYPP', 'YYYYYYYYPP', 'YkkkkYYYP.', 'YYYYYYYY..', 'YYYYYYYy..', 'yyyyyyy...'],
    pal: { Y: '#ffe35a', y: '#d8b030', P: '#ff8ac0', k: '#c89a30' },
  },
  bomb: {
    rows: ['.d......d.', '...d..d...', '.WWWWWWWW.', '.BBBBBBBB.', '.BBBBBBBB.', '.FFFFFFFF.', '.FfFfFfFf.', 'd.d....d.d'],
    pal: { B: '#4a5aa8', W: '#8a9ae0', F: '#b8b8c4', f: '#7a7a88', d: '#ffffff' },
  },
  // ---- passives ----
  might: {
    rows: ['RRRRRRRR..', 'RWWRWWRRR.', 'RRRRRRRRRR', '......RRR.', '.....RR.RR', '....RR...R'],
    pal: { R: '#ff3a4a', W: '#ffffff' },
  },
  haste: {
    rows: ['......k...', '.....k....', '.WWWkWWW..', '.WCCkCCW..', '.WCCCCCW..', '..WCICW...', '..WCCCW...', '..WCCCW...', '...WWW....'],
    pal: { k: '#2a2a2a', W: '#e8f4ff', C: '#6a3a1a', I: '#cfefff' },
  },
  speed: {
    rows: ['...WWW....', '...WRW....', '...WWWW...', '..WWWRWW..', '.WWWWWWWWW', 'RRRRRRRRRR', 'kkkkkkkkkk'],
    pal: { W: '#ffffff', R: '#ff4a4a', k: '#6a6a7a' },
  },
  vitality: {
    rows: ['SSSSSSSSSS', 'SRRSYYSGGS', 'SRRSYYSGGS', 'SSSSSSSSSS', 'SWWWWSBBBS', 'SWWWWSBBBS', 'SSSSSSSSSS'],
    pal: { S: '#b8c0cc', R: '#e0503a', Y: '#ffd04a', G: '#5ac85a', W: '#ffffff', B: '#c8803a' },
  },
  armor: {
    rows: ['...kkkk...', '..k....k..', '.BBBBBBBB.', '.BbbbbbbB.', '.BBBBBBBB.', '.BBYYYYBB.', '.BBYBBYBB.', '.BBYYYYBB.', '.BBBBBBBB.', '..bb..bb..'],
    pal: { B: '#4a6ad8', b: '#2a4aa8', Y: '#ffd36b', k: '#2a2a3a' },
  },
  magnet: { rows: MAGNET, pal: { R: '#ff4d5e', W: '#e8e8f0' } },
  regen: {
    rows: ['......OOO.', '.....OOhOO', '....OOOOOO', '...WWOOOO.', '..WWWWOO..', '.WhWWWW...', '.WWWWW....', '..WWW.....'],
    pal: { O: '#ff9a3a', W: '#fff4e0', h: '#ffffff' },
  },
  area: {
    rows: ['..kkkk....', '.kCCCCk...', 'kCWCCCCk..', 'kCCCCCCk..', 'kCCCCCCk..', '.kCCCCk...', '..kkkkHH..', '......HHH.', '.......HHH', '........HH'],
    pal: { k: '#3a3a4a', C: '#9ad8ff', W: '#ffffff', H: '#8a5a2a' },
  },
  luck: {
    rows: ['.GG..GG.', 'GGGGGGGG', 'GGGGGGGG', '.GGGGGG.', 'GGGGGGGG', 'GGGGGGGG', '.GG.kGG.', '....k...', '...k....'],
    pal: { G: '#5adf5a', k: '#2a7a2a' },
  },
  amount: {
    rows: ['BBBBBB....', 'BllllB....', 'BBBWWWWWW.', 'BllWllllW.', 'BBBWWWWWW.', 'BllWllllW.', 'BBBWWWWWW.', '...WllllW.', '...WWWWWW.'],
    pal: { B: '#c8d0e8', W: '#ffffff', l: '#7a8ab8' },
  },
  duration: {
    rows: ['kkkkkkkk', '.kYYYYk.', '..kYYk..', '...kk...', '...kk...', '..k..k..', '.k.YY.k.', 'kkkkkkkk'],
    pal: { k: '#c8a050', Y: '#ffe9a0' },
  },
  wisdom: {
    rows: ['BBBBBBBB.', 'BWWWWWWBk', 'BWRWWRWBk', 'BWWRRWWBk', 'BWWRRWWBk', 'BWRWWRWBk', 'BWWWWWWBk', 'BBBBBBBBk', '.kkkkkkkk'],
    pal: { B: '#3a9a5a', W: '#f4f8f0', R: '#e8383f', k: '#1e5e38' },
  },
  // ---- misc ----
  heal: { rows: MILK, pal: MILK_PAL },
  gold: {
    rows: ['.YYYY.', 'YYyyYY', 'YyYYYY', 'YyYYYY', 'YYyyYY', '.YYYY.'],
    pal: { Y: '#ffd04a', y: '#c88a1a' },
  },
  growth: {
    rows: ['...A...', '..ABa..', 'AABBBaa', '.ABBBa.', '.ABaBa.', '.Ba.aB.', '.a...a.'],
    pal: { A: '#d8ecff', B: '#5aa8ff', a: '#2860c0' },
  },
  revive: {
    rows: ['.RR..RR.', 'RRRRRRRR', 'RRWWWWRR', 'RWWkkWWR', '.RWWWWR.', '..RRRR..', '...RR...'],
    pal: { R: '#ff5a7a', W: '#ffe8c8', k: '#e8b890' },
  },
  reroll: {
    rows: ['..GGGG..', '.G....G.', 'G......G', 'G...GGGG', 'G....GG.', '.G....G.', '..GGGG..'],
    pal: { G: '#5ab0ff' },
  },
  kills: {
    rows: ['.......RR', '......RR.', '.....RR..', 'RR..RR...', '.RRRR....', '..RR.....'],
    pal: { R: '#ff3a4a' },
  },
  limit: {
    rows: ['....Y....', '...YYY...', 'YYYYWYYYY', '.YYYYYYY.', '..YYYYY..', '.YYY.YYY.', 'YY.....YY'],
    pal: { Y: '#ffd36b', W: '#fff8d0' },
  },
  synergy: {
    rows: ['.PP..CC.', 'P..PC..C', 'P..CP..C', 'P..CP..C', 'P..PC..C', '.PP..CC.'],
    pal: { P: '#ff8a7a', C: '#5ab0ff' },
  },
  synergy3: {
    rows: ['...YYYY...', '..Y....Y..', '..Y....Y..', '.PPP..CCC.', 'P..YYYY..C', 'P..P..C..C', 'P..P..C..C', '.PP....CC.'],
    pal: { P: '#ff8a7a', C: '#5ab0ff', Y: '#ffc83a' },
  },
  // ---- 시크릿 보스 전리품 ----
  'trophy-mic': {
    rows: ['......MMM.', '.....MMMMM', '.....MmMmM', '......MMM.', '.....kk...', '....kk....', '...kk.....', '..kk......', '.kk.......', 'kk........'],
    pal: { M: '#c8ccd8', m: '#8a8e9a', k: '#2a2a34' },
  },
  'trophy-whistle': {
    rows: ['....k.....', '...k......', '..k.......', '.YYYYYYY..', 'YYWYYYYYYY', 'YYYYYYYYYY', 'YYYYYYY...', '.YYYYY....'],
    pal: { Y: '#ffd23f', W: '#fff8c0', k: '#3a3a44' },
  },
  'trophy-remote': {
    rows: ['.......k..', '.......k..', '..RRRR.k..', '.RRWRRRk..', 'kkkkkkkkkk', 'kGGGGGGGGk', 'kGkkGGGGGk', 'kGGGGGGGGk', 'kkkkkkkkkk'],
    pal: { R: '#ff3a3a', W: '#ffd0d0', G: '#6a6a7a', k: '#1a1424' },
  },
  'trophy-omr': {
    rows: ['RRRRRRRR', 'RWkWWoWR', 'RWoWkWWR', 'RWWkWoWR', 'RWoWWkWR', 'RWkWoWWR', 'RRRRRRRR'],
    pal: { R: '#f07a8a', W: '#fffaf4', o: '#ffd0d8', k: '#1a1424' },
  },
  'trophy-grit': {
    rows: ['....P.....', '...PP...P.', '...PPP.PP.', '..PPLPPPP.', '..PLLLPPP.', '.PPLWLLPP.', '.PLLWWLLP.', '.PLLWWLLP.', '..PLLLLP..', '...PPPP...'],
    pal: { P: '#8a4ad8', L: '#c89aff', W: '#fff0ff' },
  },
  'trophy-combo': {
    rows: ['.PP..CC.', 'P..PC..C', 'P..CP..C', 'P..CP..C', 'P..PC..C', '.PP..CC.'],
    pal: { P: '#b06aff', C: '#ffc83a' },
  },
  // 학사모: 비스듬한 네모 판 + 둥근 모자 + 금색 술
  'trophy-graduate': {
    rows: [
      '......oo......',
      '....ooKKoo....',
      '..ooKhhKKKoo..',
      'ooKhhhKYKKKKoo',
      '..ooKKKKKKooY.',
      '....oooooo..Y.',
      '...oBBBBBBo.Y.',
      '...oBhBBBBoYYY',
      '...oBBBBBBoYYY',
      '....oooooo....',
    ],
    pal: { o: '#1a1424', K: '#40405e', h: '#8a8ab0', B: '#2a2a3c', Y: '#ffd23f' },
  },
  // ---- 수능 빌런 전리품 · 스토리 모드 ----
  // 5억원: 오만원권 다발
  'trophy-money5': {
    rows: ['.OOOOOOOOO.', 'OYYYYYYYYYO', 'OYyYWWWYyYO', 'OYYYWkWYYYO', 'OYyYWWWYyYO', 'OYYYYYYYYYO', '.ooooooooo.', '.OOOOOOOOO.'],
    pal: { O: '#e8a020', o: '#b8700a', Y: '#ffd86a', y: '#e8b040', W: '#fffaf0', k: '#c83a3a' },
  },
  // 10억원: 금괴 더미
  'trophy-money10': {
    rows: ['....WWWYY....', '...YYYYYYYy..', '...yyyyyyyy..', '.WWWYYoWWWYY.', 'YYYYYYoYYYYYy', 'yyyyyyoyyyyyy'],
    pal: { Y: '#ffd23f', W: '#fff8c0', y: '#d89a1a', o: '#9a6a10' },
  },
  // 아날로그 시계: 가죽 줄 손목시계 (빨간 초침)
  'trophy-watch': {
    rows: [
      '...kSSSk...',
      '...kSsSk...',
      '..kGGGGGk..',
      '.kGWWWWWGk.',
      'kGWWWhWWWGk',
      'kGWWWhWWWGk',
      'kGWWWhhhWGk',
      'kGWWWWRWWGk',
      'kGWWWWWRWGk',
      '.kGWWWWWGk.',
      '..kGGGGGk..',
      '...kSsSk...',
      '...kSSSk...',
    ],
    pal: { k: '#2a1e24', S: '#8a5a2a', s: '#b07a3a', G: '#e8b020', W: '#fffaf0', h: '#2a1e24', R: '#e83a3a' },
  },
  // 보리차 보온병: 빨간 뚜껑, 보리색 띠, 피어오르는 김
  'trophy-tea': {
    rows: [
      '...w..w...',
      '....w..w..',
      '...w..w...',
      '..kkkkkk..',
      '..kRRRRk..',
      '..krrrrk..',
      '.kkkkkkkk.',
      '.kSsSSSdk.',
      '.kSsSSSdk.',
      '.kBBBBBbk.',
      '.kBBBBBbk.',
      '.kSsSSSdk.',
      '.kSSSSSdk.',
      '.kkkkkkkk.',
    ],
    pal: { k: '#2a2a34', R: '#d84a3a', r: '#9a2a22', S: '#c8d0dc', s: '#ffffff', d: '#8a94a4', B: '#d8a050', b: '#a87030', w: '#e8eef4' },
  },
  // 수험표: 사진 · 이름 칸 · 빨간 확인 도장
  'trophy-ticket': {
    rows: [
      'oooooooooooo',
      'oBBBBBBBBBBo',
      'oWWWWWWWWWWo',
      'oWHHWkkkkkWo',
      'oWSSWWWWWWWo',
      'oWSSWkkkWWWo',
      'oWWWWWWWRRWo',
      'oWkkkkWWRRWo',
      'oWWWWWWWWWWo',
      'oooooooooooo',
    ],
    pal: { o: '#1a1424', B: '#3a6ad8', W: '#fffaf0', H: '#2a1e24', S: '#f2c79b', k: '#8a8a98', R: '#e83a3a' },
  },
  // 해방 선언: 시험 종료 종
  'liberation': {
    rows: ['....Y.....', '...YYY....', '..YYWYY...', '..YWYYY...', '.YYYYYYY..', '.YYYYYYY..', 'YYYYYYYYY.', '....k.....', '...kkk....'],
    pal: { Y: '#ffd23f', W: '#fff8c0', k: '#8a5a1a' },
  },
  // 스토리 모드: 수험표
  'story': {
    rows: ['BBBBBBBBBB', 'WWWWWWWWWW', 'WSSWkkkkkW', 'WSSWWWWWWW', 'WHHWkkkWWW', 'WWWWWWWWWW'],
    pal: { B: '#3a6ad8', W: '#fffaf0', S: '#f2c79b', H: '#2a1e24', k: '#8a8a98' },
  },
  'relic-berserk': relic('#ffd8b0', '#ff8a4a', '#9a3a10'),
  'relic-hourglass': relic('#d0f8ff', '#3ac8f0', '#16608a'),
  'relic-phoenix': relic('#ffd0c8', '#e8504a', '#8a1a1a'),
  'relic-gale': relic('#d8e4ff', '#4a7ae8', '#1e3a8a'),
  'relic-compass': relic('#e8d8ff', '#9a6aff', '#4a2a9a'),
  'relic-eclipse': relic('#fff0c0', '#d8a860', '#7a5420'),
  'relic-sage': relic('#d8ffe4', '#4ab87a', '#1a6a3a'),
  'relic-gambler': relic('#fff8c0', '#ffd23f', '#a87a10'),
  // ---- 학원 ----
  // 기출 분석반: 동그라미 친 시험지
  'meta-exam': {
    rows: ['WWWWWWWf..', 'WkkkkkWff.', 'WWWWWWWWW.', 'WWRRRWWWW.', 'WRWWWRWkW.', 'WRWWWRWWW.', 'WRWWWRWkW.', 'WWRRRWWWW.', 'WWWWWWWWW.', 'WkkkWkkkW.', 'WWWWWWWWW.'],
    pal: { W: '#fbfaf4', f: '#c8c4b4', k: '#8a8aa0', R: '#e8383f' },
  },
  // 선행 학습반: 화살표가 그려진 문제집
  'meta-prestudy': {
    rows: ['BBBBBBBBBk', 'BBBBYBBBBk', 'BBBYYYBBBk', 'BBYYYYYBBk', 'BYYYYYYYBk', 'BBBYYYBBBk', 'BBBYYYBBBk', 'BBBBBBBBBk', 'bbbbbbbbbk', 'PPPPPPPPPk', '.kkkkkkkkk'],
    pal: { B: '#3a7ad8', b: '#2a5aa8', Y: '#ffe46a', P: '#f4f0e0', k: '#1c3a78' },
  },
  // ---- 꾸미기 탭 ----
  'hat-shop': {
    rows: ['....CCCCC....', '...CCCcCCC...', '..CCCWWWCCC..', '..CCCCCCCCC..', '..BBBBBBBBBB.'],
    pal: { C: '#e8383f', c: '#ff7a6a', W: '#ffffff', B: '#a82030' },
  },
  // ---- 매점 간식 ----
  'snack-gimbap': {
    rows: ['....WW....', '...WWWW...', '..WWwWWW..', '..WWWWWW..', '.WWWWWWwW.', '.WNNYYNNW.', 'WNNNYYNNNW', 'NNNNNNNNNN'],
    pal: { W: '#fbfaf4', w: '#d8d4c4', N: '#24352a', Y: '#ff5a4a' },
  },
  'snack-energy': {
    rows: ['.ssssss.', 'sSSSSSSs', 'CCCCCCCC', 'CCCCCYCC', 'CCCCYYCC', 'CCCYYCCC', 'CCYYYYCC', 'CCCYYCCC', 'CCYYCCCC', 'CCYCCCCC', 'CCCCCCCC', 'sSSSSSSs'],
    pal: { s: '#8a90a0', S: '#d8dce8', C: '#3a3a58', Y: '#c8ff3a' },
  },
  'snack-choco': {
    rows: ['.....k...', '....k....', '..bbkbb..', '.bbbbbbb.', 'BBBBBBBBB', 'BWWWWWWWB', 'BWHHWHHWB', 'BWHHHHHWB', 'BWWHHHWWB', 'BWWWHWWWB', 'BWWWWWWWB', 'BBBBBBBBB'],
    pal: { k: '#ff6a8a', b: '#a8704a', B: '#7a4a2a', W: '#f4ead8', H: '#e8384f' },
  },
  'snack-book': {
    rows: ['OOOOOOOOk', 'OYYYYYYOk', 'OOOOOOOOk', 'OWWWWWWOk', 'OWkkkkWOk', 'OWWWWWWOk', 'OOOOOOOOk', 'PPPPPPPPk', 'wwwwwwwwk', '.kkkkkkkk'],
    pal: { O: '#e8742a', Y: '#fff0a0', W: '#fff8e8', k: '#8a3a14', P: '#f4f0e0', w: '#c8c0a8' },
  },
  'snack-charm': {
    rows: ['YYYYYYY', 'YRRRRRY', 'YYYRYYY', 'YRRRRRY', 'YYRYRYY', 'YRYRYRY', 'YYRRRYY', 'YYYRYYY', 'YYYYYYY', '..R.R..'],
    pal: { Y: '#ffe46a', R: '#e8383f' },
  },
};

// 꿀템: 리본 달린 메달
function relic(hi: string, base: string, dark: string) {
  return {
    rows: ['RR....RR', '.RR..RR.', '..RRRR..', '..YYYY..', '.YAAAAY.', 'YAWBBBaY', 'YABBBBaY', 'YaBBBaaY', '.YaaaaY.', '..YYYY..'],
    pal: { R: base, Y: '#ffd36b', A: hi, W: '#ffffff', B: base, a: dark },
  };
}

// 각성한 필기구 아이콘: 색을 바꾸고 왼쪽 위에 반짝이를 단다
const EVO_PAL: Record<string, Palette> = {
  wand: { B: '#e8b020', b: '#a87810', W: '#fff0a0', S: '#fff0c0' },
  aura: { M: '#ff7ab8', m: '#ffd0e8' },
  orbit: { Y: '#ff8a5a', y: '#d8503a', T: '#ffe9b0', P: '#ffd23f' },
  lightning: { Y: '#a8c8ff' },
  whip: { R: '#c8904a', k: '#7a4a1a' },
  fire: { G: '#ff8ad0', B: '#8ae8ff', W: '#ffffff' },
  axe: { R: '#ffcf4a', r: '#c88a1a', Y: '#ffffff' },
  cross: { W: '#fff3c0', l: '#f0c860' },
  frost: { B: '#e8f4ff', b: '#9ac8f0', h: '#ffffff' },
  beam: { R: '#9ad8ff', r: '#e0f4ff', k: '#9ad8ff', S: '#e8eef8', B: '#4a9ae8' },
  spirit: { Y: '#ff8ac0', y: '#d85a98', P: '#ffe35a', k: '#a83a70' },
  bomb: { B: '#f4f4fa', W: '#ffffff', F: '#ffd8e4', f: '#d8a0b0' },
};
for (const [id, over] of Object.entries(EVO_PAL)) {
  const base = ICONS[id];
  const w = Math.max(...base.rows.map((r) => r.length));
  const rows = base.rows.map((r) => r.padEnd(w, '.').split(''));
  for (const [x, y] of [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
  ]) {
    if (rows[y] && rows[y][x] === '.') rows[y][x] = 'Z';
  }
  ICONS[`${id}-evo`] = { rows: rows.map((r) => r.join('')), pal: { ...base.pal, ...over, Z: '#fff8c0' } };
}

// 5콤보 · 전설의 졸업생: 금테를 두른 학사모 (학생 머리에 씌우는 크기)
const GRAD_CAP = [
  '.....hhKKK.....',
  '..hhhhKKKKKKK..',
  'hhhKKKKYYYKKKKK',
  '..GKKKKKKKYYY..',
  '...CCGGGGGCC.Y.',
  '...CCCCCCCCC.Y.',
  '...cCCCCCCCc.YY',
  '.............YY',
];
const GRAD_CAP_PAL: Palette = { h: '#7a7aaa', K: '#3a3a5c', G: '#e8a020', C: '#2a2a40', c: '#1c1c2c', Y: '#ffd23f' };
let gradCapCanvas: HTMLCanvasElement | null = null;
export function gradCap(): HTMLCanvasElement {
  if (!gradCapCanvas) gradCapCanvas = paint(GRAD_CAP, GRAD_CAP_PAL, 3, 'color');
  return gradCapCanvas;
}

// ---------- 꾸미기 모자 ----------
// 학생 머리 격자(13칸)에 맞춰 그린다. extra = 머리 맨 윗줄보다 위로 올라가는 줄 수
const HAT_PX: Record<string, { extra: number; rows: string[]; pal: Palette }> = {
  sprout: {
    extra: 4,
    rows: ['...LL...ll...', '..LLLL.llll..', '...LLLsll....', '......s......', '......s......'],
    pal: { L: '#8ae070', l: '#4ab850', s: '#3a8a3a' },
  },
  ribbon: {
    extra: 1,
    rows: ['.......PP.PP.', '.......PPkPP.', '.......P.k.P.'],
    pal: { P: '#ff5a9a', k: '#c8306a' },
  },
  cap: {
    extra: 2,
    rows: ['....CCCCC....', '...CCCcCCC...', '..CCCWWWCCC..', '..CCCCCCCCC..', '..BBBBBBBBBB.'],
    pal: { C: '#e8383f', c: '#ff7a6a', W: '#ffffff', B: '#a82030' },
  },
  beanie: {
    extra: 3,
    rows: ['.....ooo.....', '.....ooo.....', '....NNNNN....', '...NnNnNnN...', '..NnNnNnNnN..', '..kKkKkKkKk..'],
    pal: { o: '#f4f4f8', N: '#3a8ad8', n: '#2a70c0', k: '#245a98', K: '#5aa0e8' },
  },
  cat: {
    extra: 3,
    rows: ['..K.......K..', '..KK.....KK..', '..KpK...KpK..', '..KKKdddKKK..'],
    pal: { K: '#f0a040', p: '#ff9ab8', d: '#3a2a3a' },
  },
  crown: {
    extra: 3,
    rows: ['...Y..Y..Y...', '...YY.Y.YY...', '...YYYYYYY...', '...YRYBYRY...', '...yyyyyyy...'],
    pal: { Y: '#ffd23f', y: '#d89a20', R: '#e8383f', B: '#3a8ad8' },
  },
};
const hatCanvases = new Map<string, HTMLCanvasElement>();
export function hatCanvas(id: string): HTMLCanvasElement | null {
  const hit = hatCanvases.get(id);
  if (hit) return hit;
  const def = HAT_PX[id];
  if (!def) return null;
  const c = paint(def.rows, def.pal, 3, 'color');
  hatCanvases.set(id, c);
  return c;
}
// 모자 그림의 윗변이 머리 맨 윗줄보다 몇 px 위에 오는지 (음수)
export function hatOffset(id: string): number {
  const def = HAT_PX[id];
  return def ? -(def.extra + 1) * 3 : 0;
}

// 게임 화면(캔버스)에 직접 그리는 아이콘
const iconCanvases = new Map<string, HTMLCanvasElement>();
export function iconCanvas(id: string): HTMLCanvasElement | null {
  const hit = iconCanvases.get(id);
  if (hit) return hit;
  const def = ICONS[id];
  if (!def) return null;
  const w = Math.max(...def.rows.map((r) => r.length));
  const c = paint(
    def.rows.map((r) => r.padEnd(w, '.')),
    def.pal,
    3,
    'color',
  );
  iconCanvases.set(id, c);
  return c;
}

const iconCache = new Map<string, string>();
export function iconUrl(id: string): string {
  let url = iconCache.get(id);
  if (url) return url;
  const def = ICONS[id];
  if (!def) return '';
  const w = Math.max(...def.rows.map((r) => r.length));
  const rows = def.rows.map((r) => r.padEnd(w, '.'));
  url = paint(rows, def.pal, 4, 'color').toDataURL();
  iconCache.set(id, url);
  return url;
}

// 컷씬처럼 게임 밖에서 쓰는 작은 픽셀 그림 (게임 그림과 같은 테두리)
export function pixelArt(rows: string[], pal: Palette, scale: number): HTMLCanvasElement {
  return paint(rows, pal, scale, 'color');
}

// 수능 감독관: 학생주임 그림에 정장 색을 입힌다 (0 정감독관 · 1 부감독관)
const PROCTOR_PALS: Palette[] = [
  { k: '#2a2228', S: '#f2c79b', G: '#3a3a4a', g: '#bfe4ff', T: '#34405e', t: '#232c44', W: '#f4f4f8', P: '#262a38', R: '#c8604e' },
  { k: '#5a3a2a', S: '#f6cfa6', G: '#1a1020', g: '#f6cfa6', T: '#6a6e7a', t: '#4a4e5a', W: '#f4f4f8', P: '#3a3e4a', R: '#c8604e' },
];
const proctors: Sprite[] = [];
export function proctorSprite(i: number): Sprite {
  const k = i % PROCTOR_PALS.length;
  return (proctors[k] ??= sprite(TEACHER_FRAMES, PROCTOR_PALS[k], 3));
}

// 보스 그림: 0~2 시험 · 3~7 시크릿 · 8~13 수능 빌런
export function bossSprite(tier: number): Sprite {
  const s = sprites();
  const all = [s.reaper, s.reaper2, s.reaper3, s.principal, s.coach, s.assess, s.omr, s.nsu, s.shaker, s.cougher, s.aiglass, s.retrycat, s.semucat, s.giftset];
  return all[tier] ?? s.reaper;
}

const bossPortraits = new Map<number, string>();
export function bossPortrait(tier: number): string {
  let url = bossPortraits.get(tier);
  if (url) return url;
  const spr = bossSprite(tier);
  url = spr ? spr.frames[0].toDataURL() : '';
  bossPortraits.set(tier, url);
  return url;
}

// 모자를 쓰면 위쪽에 여백을 두고 모자까지 그린다 (여백은 모자마다 같아서 학생 크기가 바뀌지 않는다)
const PORTRAIT_PAD = 12;
export function heroPortrait(p: HeroPalette, hat?: string | null): string {
  const f = heroSprite(p).frames[0];
  const hc = hat ? hatCanvas(hat) : null;
  if (!hc || !hat) return f.toDataURL();
  const c = document.createElement('canvas');
  c.width = f.width;
  c.height = f.height + PORTRAIT_PAD;
  const x = c.getContext('2d')!;
  x.drawImage(f, 0, PORTRAIT_PAD);
  x.drawImage(hc, Math.round((f.width - hc.width) / 2), PORTRAIT_PAD + 3 + hatOffset(hat));
  return c.toDataURL();
}
