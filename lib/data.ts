// ===== ゲームデータ: 一種類版 =====

import type { Region, ValueCard } from './types';

// ===== 地域データ（試作用仮データ・6地域）=====

export const ALL_REGIONS: Region[] = [
  {
    id: 'hokkaido',
    name: '北海道・道北',
    recognitionLevel: 2,
    acceptanceMood: 2,
    transportCost: 4,
    geographicCondition: '広大な農地・低地震リスクだが遠距離',
    regionModifier: -1,
    shortDescription: '距離が遠く輸送費が高い。認知度が低いため理解醸成が必要。',
  },
  {
    id: 'tohoku',
    name: '東北・岩手',
    recognitionLevel: 4,
    acceptanceMood: 3,
    transportCost: 1,
    geographicCondition: '福島近隣・山間部に候補地あり',
    regionModifier: 1,
    shortDescription: '福島に近く輸送費が低い。認知度は高く受容度もやや高め。',
  },
  {
    id: 'kanto',
    name: '関東・茨城',
    recognitionLevel: 4,
    acceptanceMood: 2,
    transportCost: 2,
    geographicCondition: '福島に近いが人口密度が高い',
    regionModifier: 0,
    shortDescription: '福島に近く輸送費は低め。人口密度が高く住民合意が難しい。',
  },
  {
    id: 'chubu',
    name: '中部・長野',
    recognitionLevel: 3,
    acceptanceMood: 3,
    transportCost: 2,
    geographicCondition: '山岳地帯・候補地あり・中距離',
    regionModifier: 1,
    shortDescription: '山間部に候補地があり条件は比較的良い。中距離で費用も中程度。',
  },
  {
    id: 'kansai',
    name: '関西',
    recognitionLevel: 3,
    acceptanceMood: 2,
    transportCost: 3,
    geographicCondition: '都市部近接・地価高め・政治的感度高い',
    regionModifier: -1,
    shortDescription: '都市部が近く住民合意が難しい。政治的感度が高い地域。',
  },
  {
    id: 'kyushu',
    name: '九州・熊本',
    recognitionLevel: 2,
    acceptanceMood: 3,
    transportCost: 4,
    geographicCondition: '遠距離・候補地はあるが地震リスクあり',
    regionModifier: 0,
    shortDescription: '遠距離で輸送費が高い。候補地はあるが地震リスクも考慮が必要。',
  },
];

// ===== 価値観カード（3カテゴリ × 3枚 = 9枚）=====

export const VALUE_CARDS: ValueCard[] = [
  // 自然と安心
  {
    id: 'nature_A',
    category: 'nature_safety',
    option: 'A',
    title: '慎重に進めてほしい',
    description: '少しでも不安が残るなら、土はなるべく他の場所で使わず、慎重に扱ってほしい。',
    gameEffect: '受入条件は少なめになりやすい',
  },
  {
    id: 'nature_B',
    category: 'nature_safety',
    option: 'B',
    title: '安全が確かなら少しずつ',
    description: '安全がきちんと確認されるなら、量を限って少しずつ進めるなら受け入れられる。',
    gameEffect: '受入条件は標準的',
  },
  {
    id: 'nature_C',
    category: 'nature_safety',
    option: 'C',
    title: '安全が確かなら方法を問わない',
    description: '安全が十分に確かめられるなら、使う・埋めるなど、方法を一つに限らなくてもよい。',
    gameEffect: '受入条件は多めにしやすい',
  },

  // みんなでどう分けるか
  {
    id: 'fairness_A',
    category: 'fairness',
    option: 'A',
    title: '全国でできるだけ分けてほしい',
    description: '一つの地域だけが大きな負担を負うのではなく、全国でできるだけ分け合う形にしてほしい。',
    gameEffect: '均等分担の目安に寄せる',
  },
  {
    id: 'fairness_B',
    category: 'fairness',
    option: 'B',
    title: '無理のない地域から少しずつ',
    description: '最初から全国一律に進めるよりも、受け入れやすい条件の地域から少しずつ始めるなら理解できる。',
    gameEffect: '地域補正をそのまま使う',
  },
  {
    id: 'fairness_C',
    category: 'fairness',
    option: 'C',
    title: '条件のよい地域が多めに担うのもやむをえない',
    description: '安全や立地条件、費用面で無理が少ないなら、条件のよい地域がやや多めに担うのもやむをえない。',
    gameEffect: '地域補正+1段階も可',
  },

  // お金の考え方
  {
    id: 'cost_A',
    category: 'cost',
    option: 'A',
    title: '費用はできるだけ抑えてほしい',
    description: '大事な問題だとしても、税金や費用はできるだけかけすぎないで進めてほしい。',
    gameEffect: '高コストの処理は少なめになりやすい',
  },
  {
    id: 'cost_B',
    category: 'cost',
    option: 'B',
    title: '納得できるならある程度の費用はしかたない',
    description: 'きちんと説明があり、やり方にも納得できるなら、ある程度お金がかかるのはしかたない。',
    gameEffect: '費用への感度は標準的',
  },
  {
    id: 'cost_C',
    category: 'cost',
    option: 'C',
    title: '早く確実に進むなら高い費用もやむをえない',
    description: '長く止まるよりも、安全に前へ進めるために必要なら高い費用がかかってもやむをえない。',
    gameEffect: '高コストでも必要なら認めやすい',
  },
];

// ===== 処理方法の定数 =====

export const PROCESSING_METHODS = {
  reuse: {
    id: 'reuse' as const,
    label: '再生利用',
    cost: 1,
    color: '#3C7A57',
    bgColor: '#E8F2EC',
    description: '土を道路材などに再利用する方法',
    costLabel: '費用1',
  },
  direct: {
    id: 'direct' as const,
    label: '直接最終処分',
    cost: 2,
    color: '#2D2D2D',
    bgColor: '#E8E8E8',
    description: '専用施設に直接埋設・処分する方法',
    costLabel: '費用2',
  },
  reduction: {
    id: 'reduction' as const,
    label: '減容化',
    cost: 3,
    color: '#C79A2B',
    bgColor: '#FBF3E0',
    description: '焼却・選別で体積を減らしてから処分する方法',
    costLabel: '費用3',
  },
  reject: {
    id: 'reject' as const,
    label: '受け入れない',
    cost: 0,
    color: '#8B8B8B',
    bgColor: '#F0F0F0',
    description: 'この地域では受け入れない',
    costLabel: '―',
  },
} as const;

// ===== 量の目安 =====

/** 人数ごとの「中くらい」個数 */
export function getMediumQuantity(playerCount: number): number {
  const map: Record<number, number> = { 3: 8, 4: 6, 5: 5, 6: 4 };
  return map[playerCount] ?? 6;
}

/** 人数ごとの「少なめ」個数 */
export function getSmallQuantity(playerCount: number): number {
  return Math.max(1, getMediumQuantity(playerCount) - 2);
}

/** 量レベルから個数を取得 */
export function getQuantityValue(
  level: 'small' | 'medium',
  playerCount: number
): number {
  return level === 'medium' ? getMediumQuantity(playerCount) : getSmallQuantity(playerCount);
}

// ===== 提案リスト =====

export type ProposalOption = {
  id: string;
  method: 'reuse' | 'direct' | 'reduction' | 'reject';
  quantity: 'small' | 'medium' | null;
  label: string;
  shortLabel: string;
};

export const PROPOSAL_OPTIONS: ProposalOption[] = [
  { id: 'A', method: 'reuse', quantity: 'small', label: '少なめの再生利用なら受け入れる', shortLabel: '再生利用・少' },
  { id: 'B', method: 'reuse', quantity: 'medium', label: '中くらいの再生利用なら受け入れる', shortLabel: '再生利用・中' },
  { id: 'C', method: 'direct', quantity: 'small', label: '少なめの直接最終処分なら受け入れる', shortLabel: '直接処分・少' },
  { id: 'D', method: 'direct', quantity: 'medium', label: '中くらいの直接最終処分なら受け入れる', shortLabel: '直接処分・中' },
  { id: 'E', method: 'reduction', quantity: 'medium', label: '減容化して少量だけ最終処分するなら受け入れる', shortLabel: '減容化' },
  { id: 'F', method: 'reject', quantity: null, label: 'この地域では受け入れない', shortLabel: '受け入れない' },
];

// ===== 費用計算 =====

/** 1地域の総費用を計算 */
export function calcRegionCost(
  method: 'reuse' | 'direct' | 'reduction' | 'reject',
  quantity: number,
  transportCost: number
): number {
  if (method === 'reject') return 0;
  const processingCost = PROCESSING_METHODS[method].cost;
  return quantity * (transportCost + processingCost);
}
