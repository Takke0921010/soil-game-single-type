// ===== 型定義 =====
// 除去土壌処理ゲーム デジタル試作版

export type SoilType = 'low' | 'high';
export type ProcessingMethod = 'reuse' | 'final_disposal' | 'reduction' | 'direct_final';
export type ValueCategory = 'nature_safety' | 'fairness' | 'cost';
export type ValueOption = 'A' | 'B' | 'C';

export type GameScreen =
  | 'title'
  | 'player_setup'
  | 'rules'
  | 'region_assignment'
  | 'value_cards'          // フェーズ1
  | 'acceptance_limits'    // フェーズ2
  | 'round_start'
  | 'proposal_selection'   // フェーズ3: 提案選択
  | 'proposal_reveal'      // フェーズ3: 同時公開
  | 'region_conclusion'    // フェーズ3: 地域結論
  | 'round_event'          // イベントカード
  | 'global_optimization'  // フェーズ4
  | 'results'
  | 'reflection';

// ===== カード定義 =====

export interface ValueCard {
  id: string;
  category: ValueCategory;
  option: ValueOption;
  title: string;
  description: string;
  /** 受入条件への影響: 小さいほど慎重（係数 0.5〜1.5）*/
  cautionMultiplier: number;
  color: string;
}

export interface ProposalCard {
  id: string;
  name: string;
  description: string;
  /** 提案する土壌種別 */
  soilType: SoilType | null;
  method: ProcessingMethod | 'skip';
  /** 低濃度・再生利用 */
  lowReuse: number;
  /** 低濃度・最終処分 */
  lowFinal: number;
  /** 高濃度・減容化 */
  highReduction: number;
  /** 高濃度・直接最終処分 */
  highDirectFinal: number;
}

export interface EventCard {
  id: string;
  name: string;
  description: string;
  emoji: string;
  effect: EventEffect;
}

export interface EventEffect {
  type: 'receptivity' | 'transport_cost' | 'round_limit' | 'awareness' | 'global';
  /** 対象地域ID（null = 全地域） */
  targetRegionId: string | null;
  delta: number;
  message: string;
}

// ===== 地域定義 =====

export interface Region {
  id: string;
  name: string;
  prefecture: string;
  /** 認知度 1-5 */
  awareness: number;
  /** 受容度 1-5（イベントで変化する） */
  receptivity: number;
  /** 輸送コスト（1単位あたり） */
  transportCost: number;
  /** 地理リスク 1-5 */
  geographicRisk: number;
  /** 1ラウンドあたりの最大受入量（全種類合計） */
  roundLimit: number;
  /** 均等分担からの地域補正（倍率） */
  areaCorrection: number;
  description: string;
}

// ===== 住民プロファイル =====

export interface ResidentProfile {
  regionId: string;
  playerId: number;
  valueCards: {
    nature_safety: ValueCard | null;
    fairness: ValueCard | null;
    cost: ValueCard | null;
  };
  /** フェーズ2で設定する受入上限（ゲーム全体を通じて） */
  acceptanceLimits: AcceptanceLimits;
  /** 住民が設定した上限への納得感（計算値 0-100） */
  satisfactionScore: number;
}

export interface AcceptanceLimits {
  lowReuse: number;
  lowFinal: number;
  highReduction: number;
  /** null = 受け入れ不可 */
  highDirectFinal: number | null;
}

// ===== ラウンド・議論 =====

export interface ProposalSelection {
  playerId: number;
  proposalCardId: string;
}

export interface RegionDiscussion {
  regionId: string;
  /** 各プレイヤーが選んだ提案カード */
  proposalSelections: ProposalSelection[];
  revealed: boolean;
  /** 議論後に決まった結論提案カードID */
  conclusionProposalId: string | null;
  discussionNote: string;
  /** 実際に実行された量 */
  execution: ExecutionResult | null;
}

export interface ExecutionResult {
  regionId: string;
  roundNumber: number;
  lowReuse: number;
  lowFinal: number;
  highReduction: number;
  highDirectFinal: number;
  transportCost: number;
  processingCost: number;
  totalCost: number;
}

export interface RoundState {
  roundNumber: number;
  /** このラウンドで議論する2地域のID */
  targetRegionIds: string[];
  discussions: RegionDiscussion[];
  eventCard: EventCard | null;
  completed: boolean;
}

// ===== ゲーム全体状態 =====

export interface Player {
  id: number;
  name: string;
}

export interface SoilInventory {
  lowRemaining: number;
  highRemaining: number;
  readonly lowInitial: number;
  readonly highInitial: number;
}

export interface GlobalOptimizationEntry {
  regionId: string;
  /** 地域結論をそのまま採用するか、調整するか */
  adopted: boolean;
  adjustedExecution: ExecutionResult | null;
  note: string;
}

export interface GameState {
  screen: GameScreen;
  playerCount: number;
  players: Player[];

  // 地域とプロファイル
  regions: Region[];
  /** playerId → regionId のマッピング */
  playerRegionMap: Record<number, string>;
  residentProfiles: Record<string, ResidentProfile>; // regionId → profile

  // ラウンド進行
  rounds: RoundState[];
  currentRoundIndex: number;

  // 全体最適化フェーズ
  globalOptimizations: GlobalOptimizationEntry[];

  // 土壌在庫
  soil: SoilInventory;

  // UI進行状態
  ui: UIState;
}

export interface UIState {
  /** 現在フォーカス中のプレイヤーID（価値観選択・受入設定時） */
  currentPlayerId: number;
  /** 提案選択フェーズ: 何人目まで選択済みか */
  proposalSelectionsDone: number;
  /** 現在の地域議論インデックス（0 or 1） */
  currentDiscussionIndex: number;
  /** 提案公開済みか */
  proposalsRevealed: boolean;
}

// ===== 計算結果 =====

export interface GameSummary {
  totalLowProcessed: number;
  totalHighProcessed: number;
  lowRemaining: number;
  highRemaining: number;
  totalCost: number;
  regionResults: RegionResult[];
  /** 地域間の負担偏り（最大-最小） */
  disparity: number;
  /** 納得感とのズレが大きい地域 */
  dissatisfiedRegions: string[];
}

export interface RegionResult {
  regionId: string;
  totalLow: number;
  totalHigh: number;
  totalCost: number;
  /** 住民の受入上限との乖離 */
  satisfactionGap: number;
}
