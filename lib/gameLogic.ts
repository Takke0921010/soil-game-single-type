// ===== ゲームロジック: 一種類版 =====

import type {
  GameState,
  Player,
  Region,
  ValueCard,
  AcceptanceCondition,
  RegionalDecision,
  PlayerProposal,
  NationalAdjustment,
  EvaluationResult,
  Satisfaction,
  ProcessingMethod,
  QuantityLevel,
} from './types';
import {
  ALL_REGIONS,
  getMediumQuantity,
  getSmallQuantity,
  getQuantityValue,
  calcRegionCost,
} from './data';

const INITIAL_SOIL = 24;
const STORAGE_KEY = 'soil_game_v1_state';

// ===== 初期化 =====

export function createInitialGameState(): GameState {
  return {
    screen: 'title',
    playerCount: 4,
    players: [],
    regions: [],
    playerRegionMap: {},
    valueCards: {},
    acceptanceConditions: {},
    regionalDecisions: {},
    currentRegionIndex: 0,
    nationalAdjustments: [],
    concernVotes: [],
    reasonText: '',
    evaluationResult: null,
    soilStock: INITIAL_SOIL,
    ui: {
      currentPlayerId: 0,
      phase3Step: 'proposals',
      proposalsDone: 0,
    },
  };
}

// ===== セットアップ =====

export function setPlayerCount(state: GameState, count: number): GameState {
  const players: Player[] = Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `プレイヤー${i + 1}`,
  }));
  return { ...state, playerCount: count, players };
}

export function updatePlayerName(state: GameState, playerId: number, name: string): GameState {
  return {
    ...state,
    players: state.players.map(p => (p.id === playerId ? { ...p, name } : p)),
  };
}

export function assignRegionsToPlayers(state: GameState): GameState {
  const selectedRegions = ALL_REGIONS.slice(0, state.playerCount);
  const map: Record<number, string> = {};
  state.players.forEach((p, i) => {
    map[p.id] = selectedRegions[i].id;
  });

  // 各地域の初期データを作成
  const valueCards: GameState['valueCards'] = {};
  const acceptanceConditions: GameState['acceptanceConditions'] = {};
  const regionalDecisions: GameState['regionalDecisions'] = {};
  const nationalAdjustments: NationalAdjustment[] = [];

  selectedRegions.forEach(region => {
    valueCards[region.id] = { nature_safety: null, fairness: null, cost: null };
    acceptanceConditions[region.id] = {
      regionId: region.id,
      reuseLimit: getMediumQuantity(state.playerCount),
      directLimit: getSmallQuantity(state.playerCount),
      reductionLimit: getMediumQuantity(state.playerCount),
      anxiousMethod: 'none',
    };
    regionalDecisions[region.id] = {
      regionId: region.id,
      playerProposals: [],
      conclusionMethod: null,
      conclusionQuantity: null,
      executionQuantity: 0,
      satisfaction: null,
      proposalNote: '',
    };
    nationalAdjustments.push({
      regionId: region.id,
      status: 'adopted',
      adjustedQuantity: null,
    });
  });

  return {
    ...state,
    regions: selectedRegions,
    playerRegionMap: map,
    valueCards,
    acceptanceConditions,
    regionalDecisions,
    nationalAdjustments,
    ui: { ...state.ui, currentPlayerId: state.players[0].id },
  };
}

// ===== フェーズ1: 価値観カード =====

export function selectValueCard(state: GameState, playerId: number, card: ValueCard): GameState {
  const regionId = state.playerRegionMap[playerId];
  if (!regionId) return state;

  const current = state.valueCards[regionId] ?? {
    nature_safety: null,
    fairness: null,
    cost: null,
  };

  return {
    ...state,
    valueCards: {
      ...state.valueCards,
      [regionId]: { ...current, [card.category]: card },
    },
  };
}

export function isValueCardsComplete(state: GameState, playerId: number): boolean {
  const regionId = state.playerRegionMap[playerId];
  if (!regionId) return false;
  const sel = state.valueCards[regionId];
  return !!(sel?.nature_safety && sel?.fairness && sel?.cost);
}

// ===== フェーズ2: 受入条件 =====

export function setAcceptanceCondition(
  state: GameState,
  condition: AcceptanceCondition
): GameState {
  return {
    ...state,
    acceptanceConditions: {
      ...state.acceptanceConditions,
      [condition.regionId]: condition,
    },
  };
}

// ===== フェーズ3: 地域議論 =====

/** 現在議論中の地域を取得 */
export function getCurrentRegion(state: GameState): Region | null {
  return state.regions[state.currentRegionIndex] ?? null;
}

/** ある地域の住民役プレイヤーIDを取得 */
export function getResidentPlayerId(state: GameState, regionId: string): number | null {
  const entry = Object.entries(state.playerRegionMap).find(([, rid]) => rid === regionId);
  return entry ? parseInt(entry[0]) : null;
}

/** 提案役プレイヤーIDリスト（住民役以外）を取得 */
export function getProposerPlayerIds(state: GameState, regionId: string): number[] {
  const residentId = getResidentPlayerId(state, regionId);
  return state.players.filter(p => p.id !== residentId).map(p => p.id);
}

/** 提案を追加 */
export function addPlayerProposal(
  state: GameState,
  regionId: string,
  proposal: PlayerProposal
): GameState {
  const existing = state.regionalDecisions[regionId];
  if (!existing) return state;

  const filtered = existing.playerProposals.filter(p => p.playerId !== proposal.playerId);
  return {
    ...state,
    regionalDecisions: {
      ...state.regionalDecisions,
      [regionId]: {
        ...existing,
        playerProposals: [...filtered, proposal],
      },
    },
  };
}

/** 実行候補量を計算（結論案と住民受入条件の小さい方）*/
export function calcExecutionQuantity(
  conclusionMethod: ProcessingMethod,
  conclusionQuantity: QuantityLevel | null,
  acceptanceCondition: AcceptanceCondition,
  playerCount: number
): number {
  if (conclusionMethod === 'reject' || conclusionQuantity === null) return 0;

  const conclusionAmt = getQuantityValue(conclusionQuantity, playerCount);

  let limitAmt: number;
  switch (conclusionMethod) {
    case 'reuse':
      limitAmt = acceptanceCondition.reuseLimit;
      break;
    case 'direct':
      limitAmt = acceptanceCondition.directLimit;
      break;
    case 'reduction':
      limitAmt = acceptanceCondition.reductionLimit;
      break;
    default:
      return 0;
  }

  return Math.min(conclusionAmt, limitAmt);
}

/** 地域の結論を設定 */
export function setRegionalConclusion(
  state: GameState,
  regionId: string,
  conclusionMethod: ProcessingMethod,
  conclusionQuantity: QuantityLevel | null,
  satisfaction: Satisfaction,
  note: string
): GameState {
  const condition = state.acceptanceConditions[regionId];
  const execQty = condition
    ? calcExecutionQuantity(conclusionMethod, conclusionQuantity, condition, state.playerCount)
    : 0;

  return {
    ...state,
    regionalDecisions: {
      ...state.regionalDecisions,
      [regionId]: {
        ...state.regionalDecisions[regionId],
        conclusionMethod,
        conclusionQuantity,
        executionQuantity: execQty,
        satisfaction,
        proposalNote: note,
      },
    },
  };
}

/** フェーズ3を次の地域へ進める */
export function advanceToNextRegion(state: GameState): GameState {
  const nextIndex = state.currentRegionIndex + 1;
  if (nextIndex >= state.regions.length) {
    // 全地域完了 → フェーズ4へ
    return {
      ...state,
      screen: 'phase4',
      currentRegionIndex: 0,
      ui: { ...state.ui, phase3Step: 'proposals', proposalsDone: 0 },
    };
  }
  return {
    ...state,
    currentRegionIndex: nextIndex,
    ui: {
      ...state.ui,
      phase3Step: 'proposals',
      proposalsDone: 0,
      currentPlayerId: state.players[0].id,
    },
  };
}

// ===== フェーズ4: 全国調整 =====

export function setNationalAdjustment(
  state: GameState,
  regionId: string,
  status: NationalAdjustment['status'],
  adjustedQuantity: number | null
): GameState {
  return {
    ...state,
    nationalAdjustments: state.nationalAdjustments.map(a =>
      a.regionId === regionId ? { ...a, status, adjustedQuantity } : a
    ),
  };
}

export function addConcernVote(
  state: GameState,
  playerId: number,
  concern: GameState['concernVotes'][0]['concern']
): GameState {
  const filtered = state.concernVotes.filter(v => v.playerId !== playerId);
  return {
    ...state,
    concernVotes: [...filtered, { playerId, concern }],
  };
}

export function setReasonText(state: GameState, text: string): GameState {
  return { ...state, reasonText: text };
}

// ===== 全国集計 =====

export interface NationalStats {
  totalOutput: number;
  soilRemaining: number;
  totalCost: number;
  averageCost: number;
  adoptedRegionIds: string[];
  adoptedRegionCount: number;
  outputByRegion: Record<string, number>;
  costByRegion: Record<string, number>;
}

export function calcNationalStats(state: GameState): NationalStats {
  const outputByRegion: Record<string, number> = {};
  const costByRegion: Record<string, number> = {};
  let totalOutput = 0;
  let totalCost = 0;

  state.nationalAdjustments.forEach(adj => {
    if (adj.status === 'withdrawn') {
      outputByRegion[adj.regionId] = 0;
      costByRegion[adj.regionId] = 0;
      return;
    }

    const decision = state.regionalDecisions[adj.regionId];
    const region = state.regions.find(r => r.id === adj.regionId);
    if (!decision || !region) return;

    let qty: number;
    if (adj.status === 'reduced' && adj.adjustedQuantity !== null) {
      qty = adj.adjustedQuantity;
    } else {
      qty = decision.executionQuantity;
    }

    const method = decision.conclusionMethod;
    if (method && method !== 'reject') {
      const cost = calcRegionCost(method, qty, region.transportCost);
      outputByRegion[adj.regionId] = qty;
      costByRegion[adj.regionId] = cost;
      totalOutput += qty;
      totalCost += cost;
    } else {
      outputByRegion[adj.regionId] = 0;
      costByRegion[adj.regionId] = 0;
    }
  });

  const adoptedRegionIds = state.nationalAdjustments
    .filter(a => {
      if (a.status === 'withdrawn') return false;
      const qty = outputByRegion[a.regionId] ?? 0;
      return qty > 0;
    })
    .map(a => a.regionId);

  const averageCost = totalOutput > 0 ? Math.ceil(totalCost / totalOutput) : 0;

  return {
    totalOutput,
    soilRemaining: INITIAL_SOIL - totalOutput,
    totalCost,
    averageCost,
    adoptedRegionIds,
    adoptedRegionCount: adoptedRegionIds.length,
    outputByRegion,
    costByRegion,
  };
}

// ===== 評価 =====

export function evaluateGame(state: GameState): EvaluationResult {
  const stats = calcNationalStats(state);
  const { totalOutput, soilRemaining, totalCost, averageCost, adoptedRegionIds } = stats;

  // 最低条件チェック
  const adoptedDecisions = state.nationalAdjustments
    .filter(a => a.status !== 'withdrawn' && (stats.outputByRegion[a.regionId] ?? 0) > 0)
    .map(a => state.regionalDecisions[a.regionId])
    .filter(Boolean);

  const negativeCount = adoptedDecisions.filter(d => d?.satisfaction === 'no').length;
  const maybeCount = adoptedDecisions.filter(d => d?.satisfaction === 'maybe').length;

  const halfRegionsThreshold = Math.ceil(state.playerCount / 2);

  const minConditions = {
    outputAtLeast12: totalOutput >= 12,
    noNegativeSatisfaction: negativeCount === 0,
    halfRegionsAccepted: adoptedRegionIds.length >= halfRegionsThreshold,
    canExplainReason: state.reasonText.trim().length > 0,
  };
  const allMinConditionsMet = Object.values(minConditions).every(Boolean);

  // 搬出量スコア
  let outputScore = 0;
  if (totalOutput >= 20) outputScore = 5;
  else if (totalOutput >= 16) outputScore = 4;
  else if (totalOutput >= 12) outputScore = 3;
  else if (totalOutput >= 8) outputScore = 2;
  else if (totalOutput >= 4) outputScore = 1;

  // 納得感スコア
  let satisfactionScore = 0;
  if (negativeCount >= 2) satisfactionScore = 0;
  else if (negativeCount === 1) satisfactionScore = 1;
  else {
    const adoptedCount = adoptedDecisions.length;
    if (adoptedCount === 0) {
      satisfactionScore = 0;
    } else if (maybeCount >= Math.ceil(adoptedCount / 2)) {
      satisfactionScore = 2;
    } else if (maybeCount === 2) {
      satisfactionScore = 3;
    } else if (maybeCount === 1) {
      satisfactionScore = 4;
    } else {
      satisfactionScore = 5;
    }
  }

  // 分担スコア
  const outputs = adoptedRegionIds.map(id => stats.outputByRegion[id] ?? 0);
  const maxOut = outputs.length > 0 ? Math.max(...outputs) : 0;
  const minOut = outputs.length > 0 ? Math.min(...outputs) : 0;
  const receivingCount = adoptedRegionIds.length;
  const halfPlayers = Math.ceil(state.playerCount / 2);
  const hasConcentration = maxOut > 0 && totalOutput > 0 && maxOut >= totalOutput / 2;

  let distributionScore = 0;
  if (receivingCount === 0) distributionScore = 0;
  else if (receivingCount === 1) distributionScore = 1;
  else if (receivingCount >= 2) {
    distributionScore = 2;
    if (receivingCount >= halfPlayers) {
      distributionScore = 3;
      if (!hasConcentration) {
        distributionScore = 4;
        if (maxOut - minOut <= 2) {
          distributionScore = 5;
        }
      }
    }
  }

  // 費用スコア
  let costScore = 0;
  if (averageCost <= 2) costScore = 5;
  else if (averageCost === 3) costScore = 4;
  else if (averageCost === 4) costScore = 3;
  else if (averageCost === 5) costScore = 2;
  else if (averageCost === 6) costScore = 1;

  const totalScore = outputScore + satisfactionScore + distributionScore + costScore;

  let rank: EvaluationResult['rank'];
  if (!allMinConditionsMet) {
    rank = 'condition_failed';
  } else if (totalScore >= 18) {
    rank = 'great_success';
  } else if (totalScore >= 14) {
    rank = 'success';
  } else if (totalScore >= 10) {
    rank = 'progress';
  } else {
    rank = 'needs_adjustment';
  }

  return {
    minConditions,
    allMinConditionsMet,
    outputScore,
    satisfactionScore,
    distributionScore,
    costScore,
    totalScore,
    rank,
    stats: {
      totalOutput,
      soilRemaining,
      totalCost,
      averageCost,
      adoptedRegionCount: adoptedRegionIds.length,
      adoptedRegionIds,
      negativeCount,
      maybeCount,
      maxOutput: maxOut,
      minOutput: minOut,
    },
  };
}

// ===== localStorage 保存・復元 =====

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

export function clearSavedGame(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasSavedGame(): boolean {
  try {
    return !!localStorage.getItem(STORAGE_KEY);
  } catch {
    return false;
  }
}

// ===== ユーティリティ =====

export function getRegionById(state: GameState, id: string): Region | undefined {
  return state.regions.find(r => r.id === id);
}

export function getPlayerById(state: GameState, id: number): Player | undefined {
  return state.players.find(p => p.id === id);
}

export function getRegionForPlayer(state: GameState, playerId: number): Region | undefined {
  const regionId = state.playerRegionMap[playerId];
  return regionId ? getRegionById(state, regionId) : undefined;
}
