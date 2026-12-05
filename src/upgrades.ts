import type { HeroPalette } from './sprites';

export type WeaponId = 'wand' | 'aura' | 'orbit' | 'lightning' | 'whip' | 'fire' | 'axe' | 'cross' | 'frost' | 'beam' | 'spirit' | 'bomb';
export type PassiveId = 'might' | 'haste' | 'speed' | 'vitality' | 'armor' | 'magnet' | 'regen' | 'area' | 'luck' | 'amount' | 'duration' | 'wisdom';
export type RelicId = 'berserk' | 'hourglass' | 'phoenix' | 'gale' | 'compass' | 'eclipse' | 'sage' | 'gambler';

export interface WeaponDef {
  name: string;
  color: string;
  maxLevel: number;
  levels: string[];
  evo: { passive: PassiveId; name: string; desc: string };
}

export interface PassiveDef {
  name: string;
  color: string;
  maxLevel: number;
  desc: string;
}

export const MAX_WEAPONS = 6;
export const MAX_PASSIVES = 6;

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  wand: {
    name: '샤프',
    color: '#7cb0ff',
    maxLevel: 8,
    levels: [
      '가장 가까운 적에게 샤프심을 발사합니다.',
      '피해량 +5, 재사용 대기시간 감소',
      '샤프심 +1',
      '피해량 +5, 재사용 대기시간 감소',
      '관통 +1',
      '샤프심 +1',
      '피해량 +5, 재사용 대기시간 감소',
      '관통 +1, 샤프심 굵기 증가',
    ],
    evo: { passive: 'haste', name: '황금 샤프', desc: '샤프심이 1개 늘고, 적에게 맞으면 가장 가까운 다음 적에게 튕겨 최대 4번까지 연쇄합니다.' },
  },
  aura: {
    name: '헤드폰',
    color: '#6ee8c0',
    maxLevel: 8,
    levels: [
      '음악으로 주변의 방해꾼에게 지속 피해를 주고 밀어냅니다.',
      '범위 +10, 피해량 +3',
      '범위 +10, 피해량 +3',
      '범위 +10, 피해량 +3',
      '범위 +10, 피해량 +3',
      '범위 +10, 피해량 +3',
      '범위 +10, 피해량 +3',
      '범위 +10, 피해량 +3',
    ],
    evo: { passive: 'vitality', name: '몰입의 경지', desc: '범위가 넓어지고 안의 적이 느려지며, 3초마다 음파 폭발로 적을 크게 밀쳐내고 큰 피해를 줍니다.' },
  },
  orbit: {
    name: '회전 연필',
    color: '#ffd23f',
    maxLevel: 8,
    levels: [
      '내 주위를 빙글빙글 도는 연필을 꺼냅니다.',
      '연필 +1',
      '피해량 +4, 회전 속도 증가',
      '연필 +1',
      '피해량 +4, 회전 반경 증가',
      '연필 +1',
      '피해량 +4, 회전 속도 증가',
      '연필 +1',
    ],
    evo: { passive: 'area', name: '연필 토네이도', desc: '3초마다 연필들이 회오리처럼 바깥으로 크게 휘몰아쳤다가 돌아옵니다.' },
  },
  lightning: {
    name: '벼락치기',
    color: '#ffe04a',
    maxLevel: 8,
    levels: [
      '화면 안의 무작위 적에게 벼락을 내리칩니다.',
      '피해량 +10, 재사용 대기시간 감소',
      '벼락 +1',
      '피해량 +10, 재사용 대기시간 감소',
      '벼락 +1',
      '피해량 +10, 폭발 범위 증가',
      '벼락 +1',
      '피해량 +10, 벼락 +1',
    ],
    evo: { passive: 'might', name: '밤샘 벼락치기', desc: '푸른 벼락이 맞은 적에게서 주변 적 3명에게 차례로 튀어 오릅니다.' },
  },
  whip: {
    name: '30cm 자',
    color: '#8ad0ff',
    maxLevel: 8,
    levels: [
      '바라보는 방향으로 자를 휘두릅니다.',
      '피해량 +6, 사거리 증가',
      '피해량 +6, 재사용 대기시간 감소',
      '반대 방향으로도 휘두릅니다.',
      '피해량 +6, 사거리 증가',
      '피해량 +6, 재사용 대기시간 감소',
      '피해량 +6, 사거리 증가',
      '피해량 +6, 폭 증가',
    ],
    evo: { passive: 'regen', name: '1m 지휘봉', desc: '지휘봉을 한 바퀴 크게 돌려 주변의 모든 적을 쳐내고, 적중할 때마다 체력을 회복합니다.' },
  },
  fire: {
    name: '형광펜',
    color: '#e8f04a',
    maxLevel: 8,
    levels: [
      '적 근처를 형광펜으로 칠해 지속 피해를 줍니다.',
      '피해량 증가, 지속시간 증가',
      '범위 증가',
      '형광펜 +1',
      '피해량 증가, 지속시간 증가',
      '범위 증가',
      '피해량 증가, 재사용 대기시간 감소',
      '형광펜 +1',
    ],
    evo: { passive: 'armor', name: '무지개 형광펜', desc: '걸어간 자리에 무지개 형광 자국이 길게 남아 따라오는 적을 태웁니다.' },
  },
  axe: {
    name: '두꺼운 사전',
    color: '#e8785a',
    maxLevel: 8,
    levels: [
      '사전 두 권을 높이 던져 포물선을 그리며 떨어뜨립니다.',
      '피해량 +6',
      '피해량 +10',
      '관통 +2',
      '사전 +1',
      '피해량 +10',
      '관통 +2',
      '피해량 +10, 크기 증가',
    ],
    evo: { passive: 'luck', name: '백과사전 낙하', desc: '적 무리 위로 거대한 백과사전을 떨어뜨려 넓은 범위를 쿵! 내리찍습니다.' },
  },
  cross: {
    name: '종이비행기',
    color: '#d8e4ff',
    maxLevel: 8,
    levels: [
      '가까운 적에게 종이비행기를 날리면 다시 되돌아옵니다.',
      '피해량 +10',
      '종이비행기 +1',
      '사거리 증가, 속도 증가',
      '피해량 +10',
      '종이비행기 +1',
      '피해량 +10',
      '크기 증가',
    ],
    evo: { passive: 'amount', name: '종이비행기 편대', desc: '커다란 종이비행기가 되돌아오는 순간 세 대로 갈라져 흩어집니다.' },
  },
  frost: {
    name: '수정테이프',
    color: '#9ad8ff',
    maxLevel: 8,
    levels: [
      '사방으로 수정테이프를 뿌려 맞은 적을 느리게 만듭니다.',
      '테이프 +2',
      '피해량 +6',
      '둔화 시간 증가',
      '테이프 +2',
      '피해량 +6, 관통 +1',
      '재사용 대기시간 감소',
      '테이프 +2, 피해량 +6',
    ],
    evo: { passive: 'speed', name: '화이트아웃', desc: '맞은 적을 굳히고, 굳은 적은 받는 피해가 2배가 되며 쓰러지면 테이프 조각이 사방으로 튑니다.' },
  },
  beam: {
    name: '레이저 포인터',
    color: '#ff6a78',
    maxLevel: 8,
    levels: [
      '가장 가까운 적을 향해 모든 것을 꿰뚫는 레이저를 쏩니다.',
      '피해량 +8',
      '레이저 길이 증가',
      '레이저 +1',
      '피해량 +8',
      '레이저 굵기 증가',
      '레이저 +1',
      '피해량 +8, 재사용 대기시간 감소',
    ],
    evo: { passive: 'duration', name: '빔 프로젝터', desc: '머리 위에 뜬 프로젝터가 목표를 따라 빛을 비추고, 빛 끝에 펼쳐진 수업 자료 스크린이 적을 더 세게 태웁니다.' },
  },
  spirit: {
    name: '포스트잇',
    color: '#ffe35a',
    maxLevel: 8,
    levels: [
      '적을 쫓아가 달라붙는 포스트잇을 날려 보냅니다.',
      '포스트잇 +1',
      '피해량 +5',
      '포스트잇 +1',
      '관통 +1',
      '포스트잇 +1',
      '피해량 +5, 속도 증가',
      '포스트잇 +2',
    ],
    evo: { passive: 'magnet', name: '포스트잇 폭풍', desc: '포스트잇이 적에게 달라붙고, 1초 뒤 펑 터져 주변에 큰 피해를 줍니다.' },
  },
  bomb: {
    name: '칠판지우개',
    color: '#8a9ae8',
    maxLevel: 8,
    levels: [
      '적 무리에 칠판지우개를 던져 분필 가루로 넓은 범위를 터뜨립니다.',
      '피해량 +12',
      '폭발 범위 증가',
      '지우개 +1',
      '피해량 +12',
      '재사용 대기시간 감소',
      '지우개 +1',
      '피해량 +12, 폭발 범위 증가',
    ],
    evo: { passive: 'wisdom', name: '분필 가루 폭풍', desc: '폭발이 사방으로 연쇄되고, 자리에 분필 가루 구름이 남아 적을 느리게 하며 피해를 줍니다.' },
  },
};

export const PASSIVES: Record<PassiveId, PassiveDef> = {
  might: { name: '필승 머리띠', color: '#ff5d6c', maxLevel: 5, desc: '모든 피해량 +10%' },
  haste: { name: '아이스 아메리카노', color: '#c8905a', maxLevel: 5, desc: '무기 재사용 대기시간 -8%' },
  speed: { name: '운동화', color: '#ff7a6a', maxLevel: 5, desc: '이동 속도 +10%' },
  vitality: { name: '든든한 급식', color: '#ffb04a', maxLevel: 5, desc: '최대 체력 +20' },
  armor: { name: '책가방', color: '#6a8ae8', maxLevel: 5, desc: '받는 피해 -1' },
  magnet: { name: '자석', color: '#ff6b6b', maxLevel: 5, desc: '아이템 획득 범위 +30%' },
  regen: { name: '비타민', color: '#ff9a3a', maxLevel: 5, desc: '초당 체력 회복 +0.4' },
  area: { name: '돋보기', color: '#7ac8f0', maxLevel: 5, desc: '공격 범위 +10%' },
  luck: { name: '네잎클로버', color: '#6adf6a', maxLevel: 5, desc: '치명타 확률 +4%' },
  amount: { name: '복사기', color: '#b8c4e8', maxLevel: 2, desc: '모든 발사체 수 +1' },
  duration: { name: '모래시계', color: '#e8c87a', maxLevel: 5, desc: '효과 지속시간 +12%' },
  wisdom: { name: '오답노트', color: '#4ab87a', maxLevel: 5, desc: '경험치 획득 +8%' },
};

export interface SynergyDef {
  id: string;
  parts: WeaponId[];
  name: string;
  lore: string;
  desc: string;
  // 트리플 콤보 전용: 능력치와 별개로 생기는 새 능력
  ability?: { name: string; desc: string };
}

// 콤보: 재료 무기가 모두 최대 레벨이면 자동으로 발동
export const SYNERGIES: SynergyDef[] = [
  { id: 'sanctuary', parts: ['aura', 'cross'], name: '나만의 공간', lore: '음악을 실은 종이비행기가 방해꾼을 막아준다', desc: '헤드폰 범위 +20%, 범위 안의 적이 받는 모든 피해 +25%' },
  { id: 'purgatory', parts: ['aura', 'fire'], name: '형광 집중', lore: '형광펜을 쥐면 잡음이 사라진다', desc: '헤드폰 피해량 +50%' },
  { id: 'crusade', parts: ['axe', 'cross'], name: '사전 비행기', lore: '사전을 찢어 접은 묵직한 종이비행기', desc: '사전·종이비행기 피해량 +40%, 크기 +25%' },
  { id: 'storm', parts: ['wand', 'lightning'], name: '번개 필기', lore: '벼락치기 중인 샤프에 전기가 흐른다', desc: '샤프심이 적중한 적에게 벼락이 떨어집니다.' },
  { id: 'superconduct', parts: ['frost', 'lightning'], name: '정전기', lore: '수정테이프를 당기면 찌릿한 정전기가 인다', desc: '벼락이 적을 굳히고, 둔화된 적에게 피해 +50%' },
  { id: 'prism', parts: ['beam', 'wand'], name: '광속 필기', lore: '샤프심 끝에서 레이저가 갈라진다', desc: '레이저 +2, 샤프심 피해 +25%' },
  { id: 'napalm', parts: ['bomb', 'fire'], name: '형광 분필', lore: '분필 가루에 형광 잉크가 섞인다', desc: '폭발한 자리에 형광 자국이 남습니다.' },
  { id: 'ghostfire', parts: ['spirit', 'fire'], name: '형광 포스트잇', lore: '포스트잇마다 형광펜으로 별표를 친다', desc: '포스트잇 피해량 +40%, 맞힌 자리에 형광 자국이 남습니다.' },
  { id: 'bladestorm', parts: ['orbit', 'whip'], name: '제도 세트', lore: '자와 연필을 함께 쥐면 선이 반듯해진다', desc: '연필 +4, 자 피해량 +30%' },
  {
    id: 'heaven',
    parts: ['aura', 'cross', 'beam'],
    name: '점심시간',
    lore: '음악·종이비행기·레이저 포인터, 종이 울리면 모두 뛰쳐나간다',
    desc: '세 무기 피해량 +30%',
    ability: { name: '점심시간 종', desc: '6초마다 머리 위에서 종이 울려 주변의 모든 적에게 큰 피해를 주고 체력을 20 회복합니다.' },
  },
  {
    id: 'elements',
    parts: ['fire', 'frost', 'lightning'],
    name: '시험 전날 밤',
    lore: '형광펜·수정테이프·벼락치기, 밤샘의 삼위일체',
    desc: '세 무기 피해량 +40%, 벼락이 떨어진 자리에 형광 자국과 수정액이 퍼집니다.',
    ability: { name: '밤샘 폭풍', desc: '10초마다 초승달이 뜨며 주변 적들에게 푸른 벼락 8줄기가 쏟아지고, 맞은 적은 잠깐 굳습니다.' },
  },
  {
    id: 'armory',
    parts: ['orbit', 'axe', 'whip'],
    name: '필통 대폭발',
    lore: '연필·사전·자를 한 몸처럼 다루는 필기의 달인',
    desc: '세 무기 피해량 +35%, 사전·자 재사용 대기시간 -20%, 연필 회전 속도 +50%',
    ability: { name: '필통 터뜨리기', desc: '8초마다 머리 위의 필통이 터지며 연필 12자루와 사전 4권이 사방으로 날아갑니다.' },
  },
];

export function synergyReady(s: SynergyDef, weapons: Map<WeaponId, number>) {
  return s.parts.every((w) => weapons.get(w) === WEAPONS[w].maxLevel);
}

export interface RelicDef {
  a: PassiveId;
  b: PassiveId;
  name: string;
  desc: string;
  color: string;
}

// 꿀템: 두 패시브가 모두 최대 레벨이면 합성 가능
export const RELICS: Record<RelicId, RelicDef> = {
  berserk: { a: 'might', b: 'luck', name: '합격 엿', desc: '치명타 확률 +10%, 치명타 피해 3배', color: '#ff8a4a' },
  hourglass: { a: 'haste', b: 'amount', name: '시간 관리 플래너', desc: '재사용 대기시간 -15%, 발사체 +1', color: '#6ac8f0' },
  phoenix: { a: 'vitality', b: 'regen', name: '엄마표 홍삼', desc: '초당 체력 회복 +2, 재시험 +1회', color: '#e8504a' },
  gale: { a: 'armor', b: 'speed', name: '체육복', desc: '방어 +2, 이동 속도 +15%', color: '#4a7ae8' },
  compass: { a: 'magnet', b: 'area', name: '마인드맵', desc: '공격 범위 +20%, 획득 범위 2배', color: '#b89aff' },
  eclipse: { a: 'duration', b: 'area', name: '독서실 칸막이', desc: '지속시간 +30%, 공격 범위 +10%', color: '#d8a860' },
  sage: { a: 'wisdom', b: 'magnet', name: '전교 1등의 노트', desc: '경험치 획득 +25%, 용돈 획득 +25%', color: '#4ab87a' },
  gambler: { a: 'luck', b: 'speed', name: '찍기 연필', desc: '치명타 확률 +8%, 이동 속도 +10%', color: '#ffd23f' },
};

export function fusableRelics(passives: Map<PassiveId, number>, relics: Set<RelicId>): RelicId[] {
  return (Object.keys(RELICS) as RelicId[]).filter((id) => {
    const r = RELICS[id];
    return !relics.has(id) && passives.get(r.a) === PASSIVES[r.a].maxLevel && passives.get(r.b) === PASSIVES[r.b].maxLevel;
  });
}

export const LIMIT_MAX = 5;
export const LIMIT_BONUS = 0.06;
export const LIMIT_DESC = `피해량 +${Math.round(LIMIT_BONUS * 100)}% (최대 ${LIMIT_MAX}회)`;

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  desc: string;
  weapon: WeaponId;
  palette: HeroPalette;
  maxHp: number;
  might: number;
  cd: number;
  speed: number;
  armor: number;
  // 학생마다 하나씩 있는 고유 특성 (게임 로직은 id로 분기)
  trait: { name: string; desc: string };
}

// palette: H/h 머리카락, R/r 교복 상의, B 넥타이·리본, b 바지·치마
export const CHARACTERS: CharacterDef[] = [
  {
    id: 'knight',
    trait: { name: '투혼', desc: '체력이 50% 이하일 때 받는 피해 -30%' },
    name: '강민',
    title: '체육부장',
    desc: '튼튼한 몸으로 버티는 근접형. 최대 체력 +30, 방어 +1',
    weapon: 'whip',
    palette: { H: '#2a2228', h: '#4a3a44', R: '#2f6ad0', r: '#1f4a98', B: '#f4f4f8', b: '#1f4a98' },
    maxHp: 30,
    might: 1,
    cd: 1,
    speed: 1,
    armor: 1,
  },
  {
    id: 'mage',
    trait: { name: '선행 학습', desc: '레벨업 선택지가 4개로 늘어납니다' },
    name: '서연',
    title: '전교 1등',
    desc: '빠른 필기의 원거리형. 재사용 대기시간 -10%, 피해량 +10%',
    weapon: 'wand',
    palette: { H: '#1e1820', h: '#3e3448', R: '#2a3a6a', r: '#1c284c', B: '#d83a4a', b: '#3a4a7a', long: true },
    maxHp: -10,
    might: 1.1,
    cd: 0.9,
    speed: 1,
    armor: 0,
  },
  {
    id: 'hunter',
    trait: { name: '지각 회피술', desc: '15% 확률로 공격을 피합니다' },
    name: '준호',
    title: '지각 대장',
    desc: '매일 아침 전력 질주로 단련된 유격형. 이동 속도 +15%',
    weapon: 'orbit',
    palette: { H: '#7a4a2a', h: '#a8703a', R: '#5a6878', r: '#3e4a58', B: '#3a9a5a', b: '#34343e' },
    maxHp: 0,
    might: 1,
    cd: 1,
    speed: 1.15,
    armor: 0,
  },
  {
    id: 'berserker',
    trait: { name: '업어치기', desc: '넉백 +60%, 엘리트·보스에게 주는 피해 +15%' },
    name: '태식',
    title: '유도부 주장',
    desc: '묵직한 한 방의 투척형. 피해량 +15%, 최대 체력 +10, 이동 속도 -5%',
    weapon: 'axe',
    palette: { H: '#262222', h: '#3e3838', R: '#f2eee2', r: '#c8c0ae', B: '#1a1a1e', b: '#e4ddcc' },
    maxHp: 10,
    might: 1.15,
    cd: 1,
    speed: 0.95,
    armor: 0,
  },
  {
    id: 'frostmage',
    trait: { name: '출석 체크', desc: '둔화되거나 굳은 적에게 주는 피해 +25%' },
    name: '하린',
    title: '꼼꼼한 반장',
    desc: '적의 발을 묶는 통제형. 재사용 대기시간 -5%, 최대 체력 -5',
    weapon: 'frost',
    palette: { H: '#4a2e20', h: '#6e4a34', R: '#8a2a3a', r: '#5e1a28', B: '#ffd36b', b: '#4a2a3a', long: true },
    maxHp: -5,
    might: 1,
    cd: 0.95,
    speed: 1,
    armor: 0,
  },
  {
    id: 'lampkeeper',
    trait: { name: '꼼꼼한 필기', desc: '경험치 획득 +15%, 아이템 획득 범위 +20%' },
    name: '지우',
    title: '다꾸 장인',
    desc: '포스트잇을 부리는 추적형. 피해량 +5%, 이동 속도 +5%',
    weapon: 'spirit',
    palette: { H: '#e88ab0', h: '#ffb8d0', R: '#f8d8e4', r: '#d8a8bc', B: '#ff6aa8', b: '#6a6a8a', long: true },
    maxHp: 0,
    might: 1.05,
    cd: 1,
    speed: 1.05,
    armor: 0,
  },
  {
    id: 'bomber',
    trait: { name: '청소 당번', desc: '공격 범위 +10%, 바나나우유 회복량 2배' },
    name: '동현',
    title: '이번 주 주번',
    desc: '칠판지우개를 터는 광역형. 최대 체력 +20, 이동 속도 -5%',
    weapon: 'bomb',
    palette: { H: '#3a2a1e', h: '#5a4230', R: '#4a7a3a', r: '#32562a', B: '#f4f4f8', b: '#34343e' },
    maxHp: 20,
    might: 1,
    cd: 1,
    speed: 0.95,
    armor: 0,
  },
];

export type MetaId =
  | 'might'
  | 'hp'
  | 'armor'
  | 'regen'
  | 'haste'
  | 'area'
  | 'duration'
  | 'crit'
  | 'exam'
  | 'speed'
  | 'magnet'
  | 'growth'
  | 'gold'
  | 'revive'
  | 'reroll'
  | 'prestudy';

export interface MetaDef {
  name: string;
  icon: string;
  desc: string;
  max: number;
  base: number;
}

export const META: Record<MetaId, MetaDef> = {
  might: { name: '집중력 특강', icon: 'might', desc: '피해량 +5%', max: 6, base: 180 },
  hp: { name: '체력 단련반', icon: 'vitality', desc: '최대 체력 +10', max: 6, base: 150 },
  armor: { name: '호신술 교실', icon: 'armor', desc: '받는 피해 -1', max: 3, base: 240 },
  regen: { name: '우유 급식 신청', icon: 'regen', desc: '초당 체력 회복 +0.2', max: 3, base: 200 },
  haste: { name: '시간 관리 특강', icon: 'haste', desc: '재사용 대기시간 -3%', max: 3, base: 270 },
  area: { name: '마인드맵 특강', icon: 'area', desc: '공격 범위 +4%', max: 3, base: 240 },
  duration: { name: '복습 노트 특강', icon: 'duration', desc: '지속시간 +5%', max: 3, base: 210 },
  crit: { name: '눈치 특강', icon: 'luck', desc: '치명타 확률 +2%', max: 3, base: 260 },
  exam: { name: '기출 분석반', icon: 'meta-exam', desc: '시험(보스)에게 주는 피해 +5%', max: 3, base: 250 },
  speed: { name: '줄넘기 교실', icon: 'speed', desc: '이동 속도 +4%', max: 4, base: 230 },
  magnet: { name: '이해력 특강', icon: 'magnet', desc: '획득 범위 +15%', max: 4, base: 150 },
  growth: { name: '암기법 특강', icon: 'growth', desc: '경험치 획득 +8%', max: 6, base: 210 },
  gold: { name: '용돈 협상술', icon: 'gold', desc: '용돈 획득 +15%', max: 5, base: 170 },
  reroll: { name: '찍기 비법', icon: 'reroll', desc: '선택지 다시 고르기 +1회', max: 3, base: 300 },
  prestudy: { name: '선행 학습반', icon: 'meta-prestudy', desc: '주무기를 레벨 2로 시작', max: 1, base: 600 },
  revive: { name: '재시험 신청', icon: 'revive', desc: '쓰러지면 한 번 다시 일어납니다', max: 1, base: 1400 },
};

// 레벨마다 기본값의 80%씩 비싸지고, 10원 단위로 맞춘다
export function metaCost(id: MetaId, level: number) {
  return Math.round((META[id].base * (1 + level * 0.8)) / 10) * 10;
}

// ---------- 매점: 한 판에만 쓰는 간식. 사 두면 등교할 때 종류마다 하나씩 자동으로 챙겨 먹는다 ----------
export type SnackId = 'gimbap' | 'energy' | 'choco' | 'book' | 'charm';
export const SNACK_STOCK = 3;
export const SNACKS: Record<SnackId, { name: string; icon: string; desc: string; cost: number }> = {
  gimbap: { name: '삼각김밥', icon: 'snack-gimbap', desc: '이번 판 최대 체력 +25', cost: 90 },
  energy: { name: '에너지 드링크', icon: 'snack-energy', desc: '이번 판 이동 속도 +8%', cost: 120 },
  choco: { name: '초코우유', icon: 'snack-choco', desc: '이번 판 피해량 +8%', cost: 150 },
  book: { name: '얇은 참고서', icon: 'snack-book', desc: '레벨 2로 시작 · 바로 레벨업 1번', cost: 180 },
  charm: { name: '합격 부적', icon: 'snack-charm', desc: '이번 판 재시험(부활) +1회', cost: 400 },
};

// ---------- 꾸미기: 한 번 사면 계속 쓰는 모자 (능력치 없음) ----------
export type HatId = 'sprout' | 'ribbon' | 'cap' | 'beanie' | 'cat' | 'crown';
export const HATS: Record<HatId, { name: string; desc: string; cost: number }> = {
  sprout: { name: '새싹 머리핀', desc: '공부하면 쑥쑥 자란다', cost: 250 },
  ribbon: { name: '리본 핀', desc: '교칙 위반은 아니다', cost: 400 },
  cap: { name: '야구모자', desc: '체육 시간의 상징', cost: 600 },
  beanie: { name: '방울 비니', desc: '겨울방학 감성', cost: 600 },
  cat: { name: '고양이 머리띠', desc: '축제 때 산 바로 그것', cost: 900 },
  crown: { name: '전교 1등 왕관', desc: '용돈으로 산 명예', cost: 2500 },
};

export type Choice =
  | { kind: 'weapon'; id: WeaponId; nextLevel: number }
  | { kind: 'passive'; id: PassiveId; nextLevel: number }
  | { kind: 'fuse'; id: RelicId }
  | { kind: 'limit'; id: WeaponId; nextLevel: number }
  | { kind: 'heal' }
  | { kind: 'gold' };

export interface ChoiceView {
  name: string;
  icon: string;
  color: string;
  desc: string;
  tag: string;
  level: number;
  max: number;
  hint?: string;
}

export function describeChoice(c: Choice, weapons: Map<WeaponId, number>, passives: Map<PassiveId, number>): ChoiceView {
  if (c.kind === 'heal') {
    return { name: '바나나우유', icon: 'heal', color: '#ffd84a', desc: '체력을 40 회복합니다.', tag: '회복', level: 0, max: 0 };
  }
  if (c.kind === 'gold') {
    return { name: '비상금', icon: 'gold', color: '#ffd04a', desc: '용돈 25원을 받습니다.', tag: '용돈', level: 0, max: 0 };
  }
  if (c.kind === 'fuse') {
    const r = RELICS[c.id];
    return {
      name: r.name,
      icon: `relic-${c.id}`,
      color: r.color,
      desc: r.desc,
      tag: '꿀템 합성',
      level: 0,
      max: 0,
      hint: `${PASSIVES[r.a].name} + ${PASSIVES[r.b].name}`,
    };
  }
  if (c.kind === 'limit') {
    return {
      name: `${WEAPONS[c.id].name} 심화 학습`,
      icon: c.id,
      color: '#ffd36b',
      desc: LIMIT_DESC,
      tag: `★${c.nextLevel}`,
      level: 0,
      max: 0,
    };
  }
  if (c.kind === 'weapon') {
    const def = WEAPONS[c.id];
    let hint: string | undefined;
    if (c.nextLevel === def.maxLevel) {
      hint = passives.has(def.evo.passive)
        ? `각성 준비 완료 · 족보를 얻으면 「${def.evo.name}」`
        : `각성 조건: ${PASSIVES[def.evo.passive].name}`;
      const next = new Map(weapons).set(c.id, def.maxLevel);
      const syns = SYNERGIES.filter((s) => s.parts.includes(c.id) && synergyReady(s, next));
      if (syns.length) hint += ` · 콤보 ${syns.map((s) => `「${s.name}」`).join(' ')} 발동`;
    } else if (c.nextLevel === 1) {
      const owned = SYNERGIES.filter((s) => s.parts.includes(c.id) && s.parts.some((w) => w !== c.id && weapons.has(w)));
      if (owned.length) hint = `콤보 재료 · ${owned.map((s) => `「${s.name}」`).join(' ')}`;
    }
    return {
      name: def.name,
      icon: c.id,
      color: def.color,
      desc: def.levels[c.nextLevel - 1],
      tag: c.nextLevel === 1 ? 'NEW' : `LV ${c.nextLevel}`,
      level: c.nextLevel,
      max: def.maxLevel,
      hint,
    };
  }
  const def = PASSIVES[c.id];
  const evoFor = (Object.keys(WEAPONS) as WeaponId[]).find((w) => WEAPONS[w].evo.passive === c.id && weapons.has(w));
  const relic = (Object.values(RELICS) as RelicDef[]).find((r) => r.a === c.id || r.b === c.id);
  let hint = evoFor && c.nextLevel === 1 ? `「${WEAPONS[evoFor].name}」 각성 재료` : undefined;
  if (!hint && relic && c.nextLevel === def.maxLevel) hint = `꿀템 「${relic.name}」 합성 재료`;
  return {
    name: def.name,
    icon: c.id,
    color: def.color,
    desc: def.desc,
    tag: c.nextLevel === 1 ? 'NEW' : `LV ${c.nextLevel}`,
    level: c.nextLevel,
    max: def.maxLevel,
    hint,
  };
}

// 레벨업에 필요한 경험치 (예전보다 15% 많이 든다: 빌드가 너무 빨리 완성되지 않게)
export function xpForLevel(level: number): number {
  const base = level < 20 ? 5 + (level - 1) * 5 : level < 40 ? 100 + (level - 20) * 11 : 320 + (level - 40) * 15;
  return Math.round(base * 1.15);
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function rollChoices(
  weapons: Map<WeaponId, number>,
  passives: Map<PassiveId, number>,
  relics: Set<RelicId> = new Set(),
  limits: Map<WeaponId, number> = new Map(),
  count = 3,
): Choice[] {
  const pool: Choice[] = [];
  for (const id of Object.keys(WEAPONS) as WeaponId[]) {
    const lv = weapons.get(id) ?? 0;
    if (lv >= WEAPONS[id].maxLevel) continue;
    if (lv === 0 && weapons.size >= MAX_WEAPONS) continue;
    pool.push({ kind: 'weapon', id, nextLevel: lv + 1 });
    // owned weapons appear more often so builds can actually grow
    if (lv > 0) pool.push({ kind: 'weapon', id, nextLevel: lv + 1 });
  }
  for (const id of Object.keys(PASSIVES) as PassiveId[]) {
    const lv = passives.get(id) ?? 0;
    if (lv >= PASSIVES[id].maxLevel) continue;
    if (lv === 0 && passives.size >= MAX_PASSIVES) continue;
    pool.push({ kind: 'passive', id, nextLevel: lv + 1 });
  }

  const picked: Choice[] = [];
  const fusable = fusableRelics(passives, relics);
  if (fusable.length) picked.push({ kind: 'fuse', id: fusable[Math.floor(Math.random() * fusable.length)] });
  const seen = new Set<string>();
  for (const c of shuffle(pool)) {
    const key = c.kind === 'weapon' || c.kind === 'passive' ? `${c.kind}:${c.id}` : c.kind;
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(c);
    if (picked.length >= count) break;
  }
  const maxed = shuffle([...weapons.entries()].filter(([id, lv]) => lv >= WEAPONS[id].maxLevel));
  for (const [id] of maxed) {
    if (picked.length >= count) break;
    if ((limits.get(id) ?? 0) >= LIMIT_MAX) continue;
    picked.push({ kind: 'limit', id, nextLevel: (limits.get(id) ?? 0) + 1 });
  }
  if (picked.length === 0) picked.push({ kind: 'heal' }, { kind: 'gold' });
  return picked;
}

// ---------- 시크릿 보스 전리품: 그 판 동안만 유지되는 스킬·패시브 ----------
// watch · tea · money1 · money2 · ticket: 스토리 모드의 수능 빌런이 교시마다 하나씩 떨어뜨린다
// (다리떨기 · 기침 · AI 안경 · 세무냥이와 리트라이 고양이 듀오 · 종합 선물 세트). 다섯 개가 모이면 「해방 선언」
export type TrophyId = 'mic' | 'whistle' | 'remote' | 'omr' | 'grit' | 'watch' | 'tea' | 'money1' | 'money2' | 'ticket';
export const TROPHY_MAX = 3;

export interface TrophyDef {
  boss: number;
  name: string;
  kind: '스킬' | '패시브';
  color: string;
  lore?: string; // 한 줄 설명 (빌런 전리품)
}

// boss: 이 전리품을 떨어뜨리는 시크릿 보스의 tier
export const TROPHIES: Record<TrophyId, TrophyDef> = {
  mic: { boss: 3, name: '교장 선생님의 마이크', kind: '스킬', color: '#b8c0d0' },
  whistle: { boss: 4, name: '체육 선생님의 호루라기', kind: '스킬', color: '#ffd23f' },
  remote: { boss: 5, name: '마감 폭탄 스위치', kind: '스킬', color: '#ff7a3a' },
  omr: { boss: 6, name: '만점 OMR 카드', kind: '패시브', color: '#f07a8a' },
  grit: { boss: 7, name: 'N수생의 집념', kind: '패시브', color: '#a86aff' },
  watch: { boss: 8, name: '아날로그 시계', kind: '스킬', color: '#e8c070', lore: '스마트워치는 압수, 바늘 시계는 무죄. 책상이 흔들려도 초침은 안 흔들린다' },
  tea: { boss: 9, name: '보리차 보온병', kind: '스킬', color: '#e89a50', lore: '기침엔 따끈한 보리차. 생성형 AI도 못 끓여 주는 엄마표' },
  money1: { boss: 10, name: '1억원', kind: '스킬', color: '#ffb020', lore: '부정행위 신고 포상금 1억. AI 안경 빌런 한 명 몫' },
  money2: { boss: 11, name: '2억원', kind: '스킬', color: '#ffd23f', lore: '신고 포상금 1억 × 냥이 2명. 둘 다 잡아야 받는다' },
  ticket: { boss: 13, name: '수험표', kind: '패시브', color: '#5a8ae8', lore: '본인 확인 완료 · 사람 맞음. 시험이 끝나면 할인 쿠폰이 된다' },
};

// 스토리 모드 교시 순서대로 모으는 빌런 전리품: 다섯 개가 합쳐져 「해방 선언」이 된다
export const STORY_LOOT: TrophyId[] = ['watch', 'tea', 'money1', 'money2', 'ticket'];

export const trophyForBoss = (tier: number) => (Object.keys(TROPHIES) as TrophyId[]).find((id) => TROPHIES[id].boss === tier);

export const micStats = (lv: number) => ({ cd: Math.max(2.5, 5 - lv * 0.7), n: 12 + lv * 6, dmg: 45 + 15 * (lv - 1) });
export const whistleStats = (lv: number) => ({ cd: Math.max(3, 7 - lv), r: 240 + 40 * lv, dmg: 60 + 30 * lv, freeze: 1 + 0.3 * lv });
export const remoteStats = (lv: number) => ({ cd: Math.max(2.2, 4.5 - 0.7 * lv), n: 3 + lv, dmg: 70 + 25 * (lv - 1) });
export const omrStats = (lv: number) => ({ crit: 0.12 * lv, critDmg: 0.5 * lv });
export const gritStats = (lv: number) => ({ might: 0.15 * lv });
// 아날로그 시계: 초침이 한 바퀴 돌며 둘레의 적을 베고 느리게 만든다
export const watchStats = (lv: number) => ({ cd: Math.max(3.5, 6.5 - lv), r: 150 + 25 * lv, dmg: 70 + 30 * (lv - 1), slow: 1 + 0.5 * lv });
// 보리차 보온병: 한 모금 마시면 체력 회복, 따끈한 김이 적을 밀어내고 기침 구름을 걷어 낸다
export const teaStats = (lv: number) => ({ cd: Math.max(5.5, 10 - 1.5 * lv), heal: 0.05 + 0.02 * lv, r: 130 + 20 * lv, dmg: 40 + 20 * (lv - 1) });
// 수험표: 수험생 할인 (용돈 · 경험치)
export const ticketStats = (lv: number) => ({ gold: 0.25 * lv, xp: 0.1 * lv });
// 1억원: 오만원권 다발 투척 (용돈 획득도 늘어난다)
export const cashStats = (lv: number) => ({ cd: Math.max(1.8, 3.6 - 0.5 * lv), n: 3 + lv, dmg: 55 + 20 * (lv - 1), gold: 0.15 * lv });
// 2억원: 화면 안의 적에게 돈벼락 (보스부터 노린다)
export const boltStats = (lv: number) => ({ cd: Math.max(2.6, 5.2 - 0.7 * lv), n: 2 + lv, dmg: 110 + 40 * (lv - 1), r: 70 });
// 건물주(1억원 + 2억원): 돈 스킬 피해 배율, 용돈 100원마다 모든 피해량 +1% (최대 +30%)
export const TYCOON_SKILL = 1.5;
export const tycoonMight = (gold: number) => Math.min(0.3, Math.floor(gold / 100) * 0.01);

export function describeTrophy(id: TrophyId, lv: number): string {
  if (id === 'mic') {
    const s = micStats(lv);
    return `${s.cd.toFixed(1)}초마다 훈화 말씀: 말풍선 ${s.n}발을 사방으로 쏘아 적을 꿰뚫습니다.`;
  }
  if (id === 'whistle') {
    const s = whistleStats(lv);
    return `${s.cd}초마다 호루라기: 주변 적을 크게 밀쳐내고 ${s.freeze.toFixed(1)}초 동안 얼어붙게 합니다.`;
  }
  if (id === 'remote') {
    const s = remoteStats(lv);
    return `${s.cd.toFixed(1)}초마다 적 무리에 마감 폭탄 ${s.n}개를 떨어뜨립니다.`;
  }
  if (id === 'omr') {
    const s = omrStats(lv);
    return `치명타 확률 +${Math.round(s.crit * 100)}%, 치명타 피해 +${s.critDmg}배`;
  }
  if (id === 'watch') {
    const s = watchStats(lv);
    return `${s.cd.toFixed(1)}초마다 초침이 한 바퀴 돌며 둘레의 적을 베고 ${s.slow.toFixed(1)}초 동안 느리게 만듭니다.`;
  }
  if (id === 'tea') {
    const s = teaStats(lv);
    return `${s.cd.toFixed(1)}초마다 보리차 한 모금: 체력 ${Math.round(s.heal * 100)}% 회복, 따끈한 김이 주변 적을 밀어내고 기침 구름을 걷어 냅니다.`;
  }
  if (id === 'ticket') {
    const s = ticketStats(lv);
    return `수험생 할인: 용돈 획득 +${Math.round(s.gold * 100)}%, 경험치 +${Math.round(s.xp * 100)}%`;
  }
  if (id === 'money1') {
    const s = cashStats(lv);
    return `${s.cd.toFixed(1)}초마다 오만원권 다발 ${s.n}개를 던져 적을 꿰뚫습니다. 용돈 획득 +${Math.round(s.gold * 100)}%`;
  }
  if (id === 'money2') {
    const s = boltStats(lv);
    return `${s.cd.toFixed(1)}초마다 화면 안의 적 ${s.n}곳에 돈벼락을 내립니다 (보스 우선).`;
  }
  return `모든 피해량 +${Math.round(gritStats(lv).might * 100)}%, 얻을 때마다 재시험 +1회`;
}

// 전리품 조합: 재료 전리품을 모두 가지고 있으면(레벨 무관) 자동 발동
export interface TrophyComboDef {
  id: string;
  parts: TrophyId[];
  name: string;
  lore: string;
  desc: string;
  // 5콤보 전용 특수 스킬
  ability?: { name: string; desc: string };
}

// 5콤보(전설의 졸업생): 전리품 레벨 보너스와 전리품 스킬 피해 배율
export const GRAD_LV_BONUS = 1;
export const GRAD_SKILL_DMG = 1.5;

export const TROPHY_COMBOS: TrophyComboDef[] = [
  { id: 'assembly', parts: ['mic', 'whistle'], name: '아침 조회', lore: '호루라기로 줄 세우고 훈화 말씀으로 마무리', desc: '호루라기가 울릴 때마다 훈화 말씀 말풍선이 함께 터져 나오고, 호루라기 범위 +40%' },
  { id: 'broadcast', parts: ['mic', 'omr'], name: '정답 방송', lore: '"지금부터 정답을 불러 드리겠습니다"', desc: '말풍선 피해량 +60%, 말풍선이 끝까지 관통합니다.' },
  { id: 'drill', parts: ['whistle', 'remote'], name: '비상 대피 훈련', lore: '호루라기가 울리면 폭탄이 터진다, 실제 상황이다', desc: '마감 폭탄 +2, 폭탄에 맞은 적은 1초 동안 얼어붙습니다.' },
  { id: 'perfect', parts: ['omr', 'grit'], name: 'N수 끝에 만점', lore: '드디어 받아 든 만점 성적표', desc: '치명타 확률 +10%, 치명타로 적을 맞힐 때마다 체력을 회복합니다.' },
  { id: 'cliff', parts: ['remote', 'grit'], name: '벼랑 끝 전술', lore: '마감 직전에야 비로소 진짜 실력이 나온다', desc: '체력이 40% 이하일 때 모든 피해량 +50%, 마감 폭탄 범위 +30%' },
  {
    id: 'tycoon',
    parts: ['money1', 'money2'],
    name: '건물주',
    lore: '조물주 위에 건물주',
    desc: `돈다발 · 돈벼락 피해량 +${Math.round((TYCOON_SKILL - 1) * 100)}%, 가진 용돈 100원마다 모든 피해량 +1% (최대 +30%)`,
  },
  {
    id: 'graduate',
    parts: ['mic', 'whistle', 'remote', 'omr', 'grit'],
    name: '전설의 졸업생',
    lore: '시크릿 보스를 모두 졸업시킨 자',
    desc: `전리품 5개 모두 LV +${GRAD_LV_BONUS}(최대 레벨 돌파), 전리품 스킬 피해량 +${Math.round((GRAD_SKILL_DMG - 1) * 100)}% · 재사용 대기시간 -30%, 모든 피해량 +25%`,
    ability: {
      name: '졸업 선언',
      desc: '15초마다 시간이 멈추고 컷인과 함께 교표 마법진이 펼쳐집니다. 마법진 안의 적은 묶이고 적마다 황금 빛기둥이 솟아오른 뒤, 「졸업」 도장이 쾅 찍히며 한 번 더 피해를 줍니다.',
    },
  },
];

export function trophyComboText(c: TrophyComboDef) {
  return c.ability ? `${c.desc} · 특수 스킬 「${c.ability.name}」 ${c.ability.desc}` : c.desc;
}

export function trophyComboReady(c: TrophyComboDef, trophies: Map<TrophyId, number>) {
  return c.parts.every((id) => (trophies.get(id) ?? 0) > 0);
}

// ---------- 생활기록부 (업적) ----------
export interface RecordStats {
  mode: 'normal' | 'story';
  storyDone: boolean; // 스토리 모드: 5교시 빌런까지 격파
  freeTime: number; // 스토리 모드: 수능이 끝난 뒤 버틴 시간(초)
  victory: boolean;
  time: number;
  kills: number;
  level: number;
  bosses: number[];
  evolved: number;
  secretsSeen: number;
  combosSeen: number;
  studentsPlayed: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  reward: number;
  check: (r: RecordStats) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'mid', name: '첫 시험 통과', desc: '중간고사를 격파한다', reward: 100, check: (r) => r.bosses.includes(0) },
  { id: 'final', name: '기말 끝!', desc: '기말고사를 격파한다', reward: 150, check: (r) => r.bosses.includes(1) },
  { id: 'csat', name: '수능 만점', desc: '수능을 격파한다', reward: 250, check: (r) => r.bosses.includes(2) },
  // 10분을 넘기면 보충수업에서 쓰러져도 달성 (예전에는 보충수업 중에 직접 하교해야만 달성됐다)
  { id: 'vacation', name: '보충수업 입성', desc: '10분을 버텨 보충수업에 들어간다', reward: 300, check: (r) => r.mode === 'normal' && r.time >= 600 },
  { id: 'overtime5', name: '보충수업 개근', desc: '15분까지 버틴다', reward: 400, check: (r) => r.mode === 'normal' && r.time >= 900 },
  { id: 'overtime10', name: '전설의 N수생', desc: '20분까지 버틴다', reward: 800, check: (r) => r.mode === 'normal' && r.time >= 1200 },
  { id: 'kills', name: '문제 은행 털기', desc: '한 판에 1,000개를 격파한다', reward: 150, check: (r) => r.kills >= 1000 },
  { id: 'level', name: '공부의 신', desc: '한 판에 레벨 50을 달성한다', reward: 200, check: (r) => r.level >= 50 },
  { id: 'evolve', name: '각성의 순간', desc: '한 판에 필기구 3개를 각성시킨다', reward: 200, check: (r) => r.evolved >= 3 },
  { id: 'secrets', name: '10분 뒤의 진실', desc: '시크릿 보스 5종을 모두 만난다', reward: 500, check: (r) => r.secretsSeen >= 5 },
  { id: 'combos', name: '전리품 수집가', desc: '전리품 조합 6종을 모두 발동한다', reward: 500, check: (r) => r.combosSeen >= 6 },
  { id: 'students', name: '전교생과 친구', desc: '학생 7명으로 모두 플레이한다', reward: 300, check: (r) => r.studentsPlayed >= 7 },
  { id: 'story', name: '수능 완주', desc: '스토리 모드에서 5교시까지 모든 빌런을 격파한다', reward: 500, check: (r) => r.mode === 'story' && r.storyDone },
  { id: 'freedom', name: '자유의 몸', desc: '수능이 끝난 뒤 자유 시간을 5분 버틴다', reward: 600, check: (r) => r.mode === 'story' && r.freeTime >= 300 },
];
