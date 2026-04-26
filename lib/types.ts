// ===== 型定義: 一種類版 =====
// 「家族で考える県外最終処分ゲーム 一種類版」デジタル試作版

/** 処理方法 */
export type ProcessingMethod = 'reuse' | 'direct' | 'reduction' | 'reject';
// reuse=再生利用, direct=直接最終処分, reduction=減容化, reject=受け入れない

/** 量レベル */
export type QuantityLevel = 'small' | 'medium';
// small=少なめ, medium=中くらい

/** 住民役の納得度 */
export type Satisfaction = 'ok' | 'maybe' | 'no';
// ok=○納得できる, maybe=△悩ましいが受け入れうる, no=×無理がある

/** 全国調整の採否 */
export type AdjustmentStatus = 'adopted' | 'reduced' | 'withdrawn';
// adopted=採用, reduced=縮小, withdrawn=見送り

/** 気になる点カテゴリ */
export type ConcernCategory = 'output' | 'disparity' | 'cost' | 'satisfaction';
// output=搬出量, disparity=偏り, cost=費用, satisfaction=納得感

/** 価値観カードのカテゴリ */
export type ValueCategory = 'nature_safety' | 'fairness' | 'cost';
// nature_safety=自然と安心, fairness=みんなでどう分けるか, cost=お金の考え方

/** 価値観カードの選択肢 */
export type ValueOption = 'A' | 'B' | 'C';

/** 画面名 */
export type GameScreen =
  | 'title'
  | 'player_setup'
  | 'region_assignment'
  | 'phase1'        // フェーズ1: 住民の考え方をつくる
  | 'phase2'        // フェーズ2: 住民側の受入条件を決める
  | 'phase3'        // フェーズ3: 地域ごとの案を考える
  | 'phase4'        // フェーズ4: 全国全体で見直す
  | 'evaluation'    // 評価ボード
  | 'reflection';   // 振り返り

// ===== プレイヤー =====

export interface Player {
  id: number;
  name: string;
}

// ===== 地域 =====

export interface Region {
  id: string;
  name: string;
  /** 県外最終処分の認知度 1-5 */
  recognitionLevel: number;
  /** 除去土壌への受け止め方 1=慎重〜5=受容的 */
  acceptanceMood: number;
  /** 輸送コスト (1個あたり) */
  transportCost: number;
  /** 地理条件の説明 */
  geographicCondition: string;
  /** 地域補正値 -2〜+2 */
  regionModifier: number;
  /** 短い説明 */
  shortDescription: string;
}

// ===== 価値観カード =====

export interface ValueCard {
  id: string;
  category: ValueCategory;
  option: ValueOption;
  title: string;
  description: string;
  /** ゲーム上の傾向 */
  gameEffect: string;
}

export interface ValueCardSelection {
  nature_safety: ValueCard | null;
  fairness: ValueCard | null;
  cost: ValueCard | null;
}

// ===== フェーズ2: 受入条件 =====

export interface AcceptanceCondition {
  regionId: string;
  /** 再生利用なら何個まで */
  reuseLimit: number;
  /** 直接最終処分なら何個まで */
  directLimit: number;
  /** 減容化なら何個まで */
  reductionLimit: number;
  /** 特に不安が強い処理方法 */
  anxiousMethod: ProcessingMethod | 'none';
}

// ===== フェーズ3: 提案・結論 =====

export interface PlayerProposal {
  playerId: number;
  method: ProcessingMethod;
  /** rejectの場合null */
  quantity: QuantityLevel | null;
}

export interface RegionalDecision {
  regionId: string;
  /** 提案役（非住民プレイヤー）が出した提案 */
  playerProposals: PlayerProposal[];
  /** 地域としての結論案（方法） */
  conclusionMethod: ProcessingMethod | null;
  /** 地域としての結論案（量） */
  conclusionQuantity: QuantityLevel | null;
  /** 実行候補量 = min(結論案の量, 住民側の受入条件) */
  executionQuantity: number;
  /** 住民役の納得度 */
  satisfaction: Satisfaction | null;
  /** メモ */
  proposalNote: string;
}

// ===== フェーズ4: 全国調整 =====

export interface NationalAdjustment {
  regionId: string;
  status: AdjustmentStatus;
  /** 縮小の場合の実行量 */
  adjustedQuantity: number | null;
}

// ===== 評価 =====

export interface EvaluationResult {
  /** 最低条件 */
  minConditions: {
    outputAtLeast12: boolean;
    noNegativeSatisfaction: boolean;
    halfRegionsAccepted: boolean;
    canExplainReason: boolean;
  };
  allMinConditionsMet: boolean;

  /** 4評価軸（各0〜5点）*/
  outputScore: number;
  satisfactionScore: number;
  distributionScore: number;
  costScore: number;
  totalScore: number;

  /** 結果ランク */
  rank: 'great_success' | 'success' | 'progress' | 'needs_adjustment' | 'condition_failed';

  /** 計算に使った数値 */
  stats: {
    totalOutput: number;
    soilRemaining: number;
    totalCost: number;
    averageCost: number;
    adoptedRegionCount: number;
    adoptedRegionIds: string[];
    negativeCount: number;
    maybeCount: number;
    maxOutput: number;
    minOutput: number;
  };
}

// ===== ゲーム全体状態 =====

export interface GameState {
  screen: GameScreen;
  playerCount: number;
  players: Player[];

  /** 使用地域（playerCount個） */
  regions: Region[];
  /** playerId → regionId */
  playerRegionMap: Record<number, string>;

  /** フェーズ1: 価値観カード選択 (regionId → selection) */
  valueCards: Record<string, ValueCardSelection>;

  /** フェーズ2: 受入条件 (regionId → condition) */
  acceptanceConditions: Record<string, AcceptanceCondition>;

  /** フェーズ3: 地域ごとの議論結果 (regionId → decision) */
  regionalDecisions: Record<string, RegionalDecision>;
  /** フェーズ3: 現在議論中の地域インデックス */
  currentRegionIndex: number;

  /** フェーズ4: 全国調整 */
  nationalAdjustments: NationalAdjustment[];
  /** フェーズ4: 気になる点投票 */
  concernVotes: { playerId: number; concern: ConcernCategory }[];
  /** フェーズ4: 計画の理由文 */
  reasonText: string;

  /** 評価結果 */
  evaluationResult: EvaluationResult | null;

  /** 福島ストック（初期24個）*/
  soilStock: number;

  /** UI進行状態 */
  ui: {
    /** 現在操作中のプレイヤーID */
    currentPlayerId: number;
    /** フェーズ3サブステップ */
    phase3Step: 'proposals' | 'reveal' | 'conclusion';
    /** フェーズ3: 何人目まで提案完了か */
    proposalsDone: number;
  };
}
