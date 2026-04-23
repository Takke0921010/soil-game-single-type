// ===== ゲームデータ定義 =====
// 除去土壌処理ゲーム デジタル試作版

import type {
  Region,
  ValueCard,
  ProposalCard,
  EventCard,
  Player,
} from './types';

// ===== 地域データ（6地域） =====

export const REGIONS: Region[] = [
  {
    id: 'tohoku',
    name: '東北北部',
    prefecture: '青森・岩手・秋田',
    awareness: 3,
    receptivity: 3,
    transportCost: 2,
    geographicRisk: 2,
    roundLimit: 6,
    areaCorrection: 1.1,
    description: '広大な農地と森林を持つ。再生利用に対して比較的柔軟だが、農業への影響を懸念する声もある。',
  },
  {
    id: 'kanto',
    name: '関東',
    prefecture: '茨城・栃木・群馬',
    awareness: 4,
    receptivity: 2,
    transportCost: 1,
    geographicRisk: 3,
    roundLimit: 5,
    areaCorrection: 0.9,
    description: '都市近郊で情報へのアクセスが高い。安全性への関心が強く、透明な情報公開が重要。',
  },
  {
    id: 'chubu',
    name: '中部',
    prefecture: '長野・新潟・山梨',
    awareness: 2,
    receptivity: 3,
    transportCost: 2,
    geographicRisk: 3,
    roundLimit: 5,
    areaCorrection: 1.0,
    description: '山岳地帯が多く地震リスクに敏感。輸送インフラの整備が課題だが、受容度は中程度。',
  },
  {
    id: 'kinki',
    name: '近畿',
    prefecture: '兵庫・京都・奈良',
    awareness: 3,
    receptivity: 2,
    transportCost: 3,
    geographicRisk: 2,
    roundLimit: 4,
    areaCorrection: 0.8,
    description: '人口密度が高く、住民の声が政策に反映されやすい。輸送コストが高い点が課題。',
  },
  {
    id: 'chugoku',
    name: '中国・四国',
    prefecture: '岡山・広島・愛媛',
    awareness: 2,
    receptivity: 4,
    transportCost: 3,
    geographicRisk: 1,
    roundLimit: 6,
    areaCorrection: 1.2,
    description: '地理リスクが低く受容度が高い。輸送距離が長いためコストは課題だが最終処分候補として有力。',
  },
  {
    id: 'kyushu',
    name: '九州',
    prefecture: '福岡・熊本・鹿児島',
    awareness: 2,
    receptivity: 3,
    transportCost: 4,
    geographicRisk: 3,
    roundLimit: 5,
    areaCorrection: 1.0,
    description: '火山活動による地質リスクがある一方、広い土地と受容度を持つ。輸送コストが最も高い。',
  },
];

// ===== 価値観カード（各カテゴリ3枚 × 3カテゴリ = 9枚） =====

export const VALUE_CARDS: ValueCard[] = [
  // 自然と安心
  {
    id: 'ns_a',
    category: 'nature_safety',
    option: 'A',
    title: 'とにかく慎重に',
    description: '放射線への懸念を最優先に。安全が確認されるまでは極力受け入れを控えたい。',
    cautionMultiplier: 0.6,
    color: 'green',
  },
  {
    id: 'ns_b',
    category: 'nature_safety',
    option: 'B',
    title: '安全なら少しずつ',
    description: '科学的な安全基準を守るなら、段階的に受け入れることは検討できる。',
    cautionMultiplier: 1.0,
    color: 'green',
  },
  {
    id: 'ns_c',
    category: 'nature_safety',
    option: 'C',
    title: '安全なら方法は多様でよい',
    description: '安全基準を満たすなら、再生利用も最終処分も柔軟に組み合わせてよい。',
    cautionMultiplier: 1.4,
    color: 'green',
  },

  // みんなでどう分けるか
  {
    id: 'fa_a',
    category: 'fairness',
    option: 'A',
    title: 'みんなで平等に分けて',
    description: '一地域に集中させず、全国で公平に分担するべきだ。',
    cautionMultiplier: 1.2,
    color: 'blue',
  },
  {
    id: 'fa_b',
    category: 'fairness',
    option: 'B',
    title: '受け入れやすい地域から',
    description: '無理に均等にする必要はない。条件の合う地域から進める方が現実的だ。',
    cautionMultiplier: 1.0,
    color: 'blue',
  },
  {
    id: 'fa_c',
    category: 'fairness',
    option: 'C',
    title: '条件が合えば集中もあり',
    description: '十分な補償と安全対策があれば、受け入れる地域に集中させることも検討できる。',
    cautionMultiplier: 0.8,
    color: 'blue',
  },

  // お金の考え方
  {
    id: 'co_a',
    category: 'cost',
    option: 'A',
    title: 'お金をかけすぎたくない',
    description: '国民の税金なのでコストを抑えることを重視したい。',
    cautionMultiplier: 0.8,
    color: 'amber',
  },
  {
    id: 'co_b',
    category: 'cost',
    option: 'B',
    title: 'ある程度はしかたない',
    description: '安全と公正のためなら、ある程度のコスト増は受け入れられる。',
    cautionMultiplier: 1.0,
    color: 'amber',
  },
  {
    id: 'co_c',
    category: 'cost',
    option: 'C',
    title: 'コストより前進を優先',
    description: 'コストがかかっても、問題を先送りにしないことの方が重要だ。',
    cautionMultiplier: 1.2,
    color: 'amber',
  },
];

// ===== 提案カード =====

export const PROPOSAL_CARDS: ProposalCard[] = [
  {
    id: 'low_reuse_small',
    name: '低濃度：少量再生利用',
    description: '低濃度土壌を少量、道路盛土などとして再生利用する。リスクは低いが進みはゆっくり。',
    soilType: 'low',
    method: 'reuse',
    lowReuse: 2,
    lowFinal: 0,
    highReduction: 0,
    highDirectFinal: 0,
  },
  {
    id: 'low_reuse_medium',
    name: '低濃度：中量再生利用',
    description: '低濃度土壌を中量、農地や公共施設用地として再生利用する。効果的だが地域理解が必要。',
    soilType: 'low',
    method: 'reuse',
    lowReuse: 4,
    lowFinal: 0,
    highReduction: 0,
    highDirectFinal: 0,
  },
  {
    id: 'low_final_small',
    name: '低濃度：少量最終処分',
    description: '低濃度土壌を少量、最終処分場に搬入する。確実だがコストがかかる。',
    soilType: 'low',
    method: 'final_disposal',
    lowReuse: 0,
    lowFinal: 2,
    highReduction: 0,
    highDirectFinal: 0,
  },
  {
    id: 'low_final_medium',
    name: '低濃度：中量最終処分',
    description: '低濃度土壌を中量、最終処分場に搬入する。処理量は多いがコスト増大に注意。',
    soilType: 'low',
    method: 'final_disposal',
    lowReuse: 0,
    lowFinal: 4,
    highReduction: 0,
    highDirectFinal: 0,
  },
  {
    id: 'high_reduction_small',
    name: '高濃度：少量減容化',
    description: '高濃度土壌を少量、洗浄・分別処理で体積を減らす。処理後の土壌は低濃度化できる。',
    soilType: 'high',
    method: 'reduction',
    lowReuse: 0,
    lowFinal: 0,
    highReduction: 1,
    highDirectFinal: 0,
  },
  {
    id: 'high_reduction_medium',
    name: '高濃度：中量減容化',
    description: '高濃度土壌を中量減容化する。施設整備が必要で初期コストがかかるが効果的。',
    soilType: 'high',
    method: 'reduction',
    lowReuse: 0,
    lowFinal: 0,
    highReduction: 2,
    highDirectFinal: 0,
  },
  {
    id: 'high_direct_small',
    name: '高濃度：少量直接最終処分',
    description: '高濃度土壌をそのまま最終処分場に搬入する。コストが最も高く地域理解が最も難しい。',
    soilType: 'high',
    method: 'direct_final',
    lowReuse: 0,
    lowFinal: 0,
    highReduction: 0,
    highDirectFinal: 1,
  },
  {
    id: 'skip',
    name: '今回は見送る',
    description: 'この地域での処理はこのラウンドでは行わない。土壌はそのまま福島に残る。',
    soilType: null,
    method: 'skip',
    lowReuse: 0,
    lowFinal: 0,
    highReduction: 0,
    highDirectFinal: 0,
  },
];

// ===== イベントカード（8枚） =====

export const EVENT_CARDS: EventCard[] = [
  {
    id: 'ev_receptivity_up',
    name: '再生利用の理解が広まる',
    description: '国内で再生利用の成功事例が報道され、中国・四国地域の受容度が上がった。',
    emoji: '📰',
    effect: {
      type: 'receptivity',
      targetRegionId: 'chugoku',
      delta: 1,
      message: '中国・四国地域の受容度が +1 上昇しました。',
    },
  },
  {
    id: 'ev_transport_up',
    name: '輸送コスト増加',
    description: '燃料費の高騰と輸送規制の強化で、九州への輸送コストが増加した。',
    emoji: '🚛',
    effect: {
      type: 'transport_cost',
      targetRegionId: 'kyushu',
      delta: 1,
      message: '九州地域の輸送コストが +1 上昇しました。',
    },
  },
  {
    id: 'ev_earthquake_concern',
    name: '地震リスクへの懸念',
    description: '中部地方で地震が発生し、最終処分地の地質安全性への懸念が高まった。',
    emoji: '🏔️',
    effect: {
      type: 'receptivity',
      targetRegionId: 'chubu',
      delta: -1,
      message: '中部地域の受容度が -1 低下しました。',
    },
  },
  {
    id: 'ev_awareness_up',
    name: '認知度向上キャンペーン',
    description: '環境省の広報活動が功を奏し、関東地域での除去土壌への正確な理解が広まった。',
    emoji: '📢',
    effect: {
      type: 'awareness',
      targetRegionId: 'kanto',
      delta: 1,
      message: '関東地域の認知度が +1 上昇しました。',
    },
  },
  {
    id: 'ev_limit_up',
    name: '処分場整備が進む',
    description: '東北北部での新たな処理施設整備により、受入キャパシティが増加した。',
    emoji: '🏗️',
    effect: {
      type: 'round_limit',
      targetRegionId: 'tohoku',
      delta: 2,
      message: '東北北部のラウンド受入上限が +2 増加しました。',
    },
  },
  {
    id: 'ev_receptivity_kanto_down',
    name: '報道による懸念増加',
    description: '一部メディアで関東の受入計画が批判的に報じられ、住民の懸念が高まった。',
    emoji: '📺',
    effect: {
      type: 'receptivity',
      targetRegionId: 'kanto',
      delta: -1,
      message: '関東地域の受容度が -1 低下しました。',
    },
  },
  {
    id: 'ev_kinki_open',
    name: '近畿で対話集会が開かれる',
    description: '近畿地域で住民対話集会が成功し、受容度が上昇した。',
    emoji: '🤝',
    effect: {
      type: 'receptivity',
      targetRegionId: 'kinki',
      delta: 1,
      message: '近畿地域の受容度が +1 上昇しました。',
    },
  },
  {
    id: 'ev_all_awareness',
    name: '全国的な関心の高まり',
    description: '大きな報道をきっかけに除去土壌問題への全国的な関心が高まった。全地域で議論しやすくなる。',
    emoji: '🌏',
    effect: {
      type: 'global',
      targetRegionId: null,
      delta: 0,
      message: '全地域で認知度と議論のしやすさが高まりました。次のラウンドで追加提案カード1枚を使えます。',
    },
  },
];

// ===== デフォルトプレイヤー =====

export const DEFAULT_PLAYERS: Player[] = [
  { id: 1, name: 'プレイヤー1' },
  { id: 2, name: 'プレイヤー2' },
  { id: 3, name: 'プレイヤー3' },
  { id: 4, name: 'プレイヤー4' },
];

// ===== ゲーム定数 =====

export const GAME_CONSTANTS = {
  INITIAL_LOW_SOIL: 24,
  INITIAL_HIGH_SOIL: 12,
  TOTAL_ROUNDS: 4,
  REGIONS_PER_ROUND: 2,
  MIN_PLAYERS: 3,
  MAX_PLAYERS: 6,
  DEFAULT_PLAYERS: 4,

  // 処理費用（単位あたり）
  COST_LOW_REUSE: 1,
  COST_LOW_FINAL: 2,
  COST_HIGH_REDUCTION: 2,
  COST_HIGH_DIRECT: 3,

  // 均等分担目安（全土壌 / 6地域）
  EQUAL_SHARE_LOW: 4,   // 24 / 6
  EQUAL_SHARE_HIGH: 2,  // 12 / 6
} as const;

// ===== ラウンドの地域割り当て（事前に固定） =====
// 4ラウンド × 2地域 = 6地域すべて2回登場（一部は1回）
// 試作版では固定順序で進行
export const ROUND_REGION_SCHEDULE: string[][] = [
  ['tohoku', 'kanto'],   // ラウンド1
  ['chubu', 'kinki'],    // ラウンド2
  ['chugoku', 'kyushu'], // ラウンド3
  ['tohoku', 'chugoku'], // ラウンド4（2巡目・全体調整前の最終調整）
];

// ===== 価値観カードのカテゴリ情報 =====

export const VALUE_CATEGORY_INFO = {
  nature_safety: {
    label: '自然と安心',
    description: '環境への影響と住民の安心感についての考え方',
    emoji: '🌿',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-300',
    textColor: 'text-green-800',
    badgeColor: 'bg-green-100 text-green-700',
  },
  fairness: {
    label: 'みんなでどう分けるか',
    description: '負担の公平な分配についての考え方',
    emoji: '⚖️',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-300',
    textColor: 'text-blue-800',
    badgeColor: 'bg-blue-100 text-blue-700',
  },
  cost: {
    label: 'お金の考え方',
    description: 'コストと優先順位についての考え方',
    emoji: '💰',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-300',
    textColor: 'text-amber-800',
    badgeColor: 'bg-amber-100 text-amber-700',
  },
} as const;
