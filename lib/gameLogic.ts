// ===== ゲームロジック =====
// 除去土壌処理ゲーム デジタル試作版

import type {
  GameState,
  Region,
  ResidentProfile,
  AcceptanceLimits,
  ValueCard,
  ProposalCard,
  ExecutionResult,
  RoundState,
  RegionDiscussion,
  GameSummary,
  RegionResult,
  Player,
  EventCard,
} from './types';
import {
  REGIONS,
  GAME_CONSTANTS,
  ROUND_REGION_SCHEDULE,
  EVENT_CARDS,
  DEFAULT_PLAYERS,
} from './data';

// ===== 初期状態 =====

export function createInitialGameState(): GameState {
  const regions = REGIONS.map(r => ({ ...r }));

  return {
    screen: 'title',
    playerCount: GAME_CONSTANTS.DEFAULT_PLAYERS,
    players: DEFAULT_PLAYERS.slice(0, GAME_CONSTANTS.DEFAULT_PLAYERS).map(p => ({ ...p })),
    regions,
    playerRegionMap: {},
    residentProfiles: {},
    rounds: createInitialRounds(),
    currentRoundIndex: 0,
    globalOptimizations: [],
    soil: {
      lowRemaining: GAME_CONSTANTS.INITIAL_LOW_SOIL,
      highRemaining: GAME_CONSTANTS.INITIAL_HIGH_SOIL,
      lowInitial: GAME_CONSTANTS.INITIAL_LOW_SOIL,
      highInitial: GAME_CONSTANTS.INITIAL_HIGH_SOIL,
    },
    ui: {
      currentPlayerId: 1,
      proposalSelectionsDone: 0,
      currentDiscussionIndex: 0,
      proposalsRevealed: false,
    },
  };
}

function createInitialRounds(): RoundState[] {
  return ROUND_REGION_SCHEDULE.map((regionIds, i) => ({
    roundNumber: i + 1,
    targetRegionIds: regionIds,
    discussions: regionIds.map(regionId => ({
      regionId,
      proposalSelections: [],
      revealed: false,
      conclusionProposalId: null,
      discussionNote: '',
      execution: null,
    })),
    eventCard: null,
    completed: false,
  }));
}

// ===== プレイヤー設定 =====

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
    players: state.players.map(p => p.id === playerId ? { ...p, name } : p),
  };
}

// ===== 地域割り当て =====

export function assignRegionsToPlayers(state: GameState): GameState {
  const playerRegionMap: Record<number, string> = {};
  const regions = [...state.regions];

  // プレイヤー数に応じて地域を割り当て
  // 3-6人: 最初のN地域を割り当て
  state.players.forEach((player, i) => {
    if (i < regions.length) {
      playerRegionMap[player.id] = regions[i].id;
    }
  });

  return { ...state, playerRegionMap };
}

export function getPlayerRegion(state: GameState, playerId: number): Region | undefined {
  const regionId = state.playerRegionMap[playerId];
  return state.regions.find(r => r.id === regionId);
}

// ===== 均等分担目安計算 =====

export function calcEqualShareHint(
  playerCount: number,
  soilType: 'low' | 'high'
): number {
  const total = soilType === 'low'
    ? GAME_CONSTANTS.INITIAL_LOW_SOIL
    : GAME_CONSTANTS.INITIAL_HIGH_SOIL;
  return Math.round(total / playerCount);
}

export function calcRegionCorrectedHint(
  region: Region,
  equalShare: number
): number {
  return Math.round(equalShare * region.areaCorrection);
}

// ===== 価値観カード選択 =====

export function selectValueCard(
  state: GameState,
  playerId: number,
  card: ValueCard
): GameState {
  const regionId = state.playerRegionMap[playerId];
  if (!regionId) return state;

  const existing = state.residentProfiles[regionId] ?? createEmptyProfile(regionId, playerId);
  const updated: ResidentProfile = {
    ...existing,
    valueCards: {
      ...existing.valueCards,
      [card.category]: card,
    },
  };

  return {
    ...state,
    residentProfiles: {
      ...state.residentProfiles,
      [regionId]: updated,
    },
  };
}

function createEmptyProfile(regionId: string, playerId: number): ResidentProfile {
  return {
    regionId,
    playerId,
    valueCards: {
      nature_safety: null,
      fairness: null,
      cost: null,
    },
    acceptanceLimits: {
      lowReuse: 0,
      lowFinal: 0,
      highReduction: 0,
      highDirectFinal: null,
    },
    satisfactionScore: 100,
  };
}

export function isValueCardSelectionComplete(
  state: GameState,
  playerId: number
): boolean {
  const regionId = state.playerRegionMap[playerId];
  if (!regionId) return false;
  const profile = state.residentProfiles[regionId];
  if (!profile) return false;
  return (
    profile.valueCards.nature_safety !== null &&
    profile.valueCards.fairness !== null &&
    profile.valueCards.cost !== null
  );
}

// ===== 受入上限の推奨値計算 =====

export function calcRecommendedLimits(
  region: Region,
  profile: ResidentProfile
): AcceptanceLimits {
  const cards = profile.valueCards;
  const nsMult = cards.nature_safety?.cautionMultiplier ?? 1.0;
  const faMult = cards.fairness?.cautionMultiplier ?? 1.0;
  const coMult = cards.cost?.cautionMultiplier ?? 1.0;
  const combined = (nsMult + faMult + coMult) / 3;

  const lowBase = Math.round(GAME_CONSTANTS.EQUAL_SHARE_LOW * region.areaCorrection * combined);
  const highBase = Math.round(GAME_CONSTANTS.EQUAL_SHARE_HIGH * region.areaCorrection * combined);

  // 自然と安心がCならhighDirectFinalも許容、Aなら拒否
  const allowHighDirect = cards.nature_safety?.option !== 'A';

  return {
    lowReuse: Math.min(Math.max(lowBase, 1), region.roundLimit * 2),
    lowFinal: Math.min(Math.max(Math.round(lowBase * 0.6), 0), region.roundLimit * 2),
    highReduction: Math.min(Math.max(highBase, 0), region.roundLimit),
    highDirectFinal: allowHighDirect
      ? Math.min(Math.max(Math.round(highBase * 0.4), 0), region.roundLimit)
      : null,
  };
}

// ===== 受入上限設定 =====

export function setAcceptanceLimits(
  state: GameState,
  playerId: number,
  limits: AcceptanceLimits
): GameState {
  const regionId = state.playerRegionMap[playerId];
  if (!regionId) return state;

  const existing = state.residentProfiles[regionId] ?? createEmptyProfile(regionId, playerId);
  const updated: ResidentProfile = {
    ...existing,
    acceptanceLimits: limits,
  };

  return {
    ...state,
    residentProfiles: {
      ...state.residentProfiles,
      [regionId]: updated,
    },
  };
}

// ===== 提案カード選択 =====

export function selectProposalCard(
  state: GameState,
  playerId: number,
  proposalCardId: string
): GameState {
  const roundIdx = state.currentRoundIndex;
  const discIdx = state.ui.currentDiscussionIndex;
  const round = state.rounds[roundIdx];
  if (!round) return state;

  const discussions = round.discussions.map((disc, i) => {
    if (i !== discIdx) return disc;
    // すでに選択済みの場合は上書き
    const filtered = disc.proposalSelections.filter(s => s.playerId !== playerId);
    return {
      ...disc,
      proposalSelections: [...filtered, { playerId, proposalCardId }],
    };
  });

  const newRounds = state.rounds.map((r, i) =>
    i === roundIdx ? { ...r, discussions } : r
  );

  return { ...state, rounds: newRounds };
}

export function hasPlayerSelectedProposal(
  state: GameState,
  playerId: number
): boolean {
  const roundIdx = state.currentRoundIndex;
  const discIdx = state.ui.currentDiscussionIndex;
  const round = state.rounds[roundIdx];
  if (!round) return false;
  const disc = round.discussions[discIdx];
  if (!disc) return false;
  return disc.proposalSelections.some(s => s.playerId === playerId);
}

// ===== 提案公開 =====

export function revealProposals(state: GameState): GameState {
  const roundIdx = state.currentRoundIndex;
  const discIdx = state.ui.currentDiscussionIndex;

  const newRounds = state.rounds.map((r, i) => {
    if (i !== roundIdx) return r;
    const discussions = r.discussions.map((disc, j) => {
      if (j !== discIdx) return disc;
      return { ...disc, revealed: true };
    });
    return { ...r, discussions };
  });

  return {
    ...state,
    rounds: newRounds,
    ui: { ...state.ui, proposalsRevealed: true },
  };
}

// ===== 地域結論設定 =====

export function setConclusionProposal(
  state: GameState,
  proposalCardId: string,
  note: string
): GameState {
  const roundIdx = state.currentRoundIndex;
  const discIdx = state.ui.currentDiscussionIndex;

  const newRounds = state.rounds.map((r, i) => {
    if (i !== roundIdx) return r;
    const discussions = r.discussions.map((disc, j) => {
      if (j !== discIdx) return disc;
      return { ...disc, conclusionProposalId: proposalCardId, discussionNote: note };
    });
    return { ...r, discussions };
  });

  return { ...state, rounds: newRounds };
}

// ===== 実行量計算 =====

export function calcExecution(
  proposal: ProposalCard,
  profile: ResidentProfile,
  region: Region,
  soilRemaining: { low: number; high: number },
  roundNumber: number
): ExecutionResult {
  const limits = profile.acceptanceLimits;

  // すでに実行した量を取得（試作版では簡易的に0で扱う）
  // 実際は累積実行量と上限を比較する必要がある

  const lowReuse = proposal.method === 'skip' ? 0 : Math.min(
    proposal.lowReuse,
    limits.lowReuse,
    region.roundLimit,
    soilRemaining.low
  );

  const lowFinal = proposal.method === 'skip' ? 0 : Math.min(
    proposal.lowFinal,
    limits.lowFinal,
    Math.max(0, region.roundLimit - lowReuse),
    soilRemaining.low - lowReuse
  );

  const highReduction = proposal.method === 'skip' ? 0 : Math.min(
    proposal.highReduction,
    limits.highReduction,
    Math.max(0, region.roundLimit - lowReuse - lowFinal),
    soilRemaining.high
  );

  const highDirectFinalLimit = limits.highDirectFinal ?? 0;
  const highDirectFinal = proposal.method === 'skip' ? 0 : Math.min(
    proposal.highDirectFinal,
    highDirectFinalLimit,
    Math.max(0, region.roundLimit - lowReuse - lowFinal - highReduction),
    Math.max(0, soilRemaining.high - highReduction)
  );

  const transportCost = region.transportCost * (lowReuse + lowFinal + highReduction + highDirectFinal);
  const processingCost =
    lowReuse * GAME_CONSTANTS.COST_LOW_REUSE +
    lowFinal * GAME_CONSTANTS.COST_LOW_FINAL +
    highReduction * GAME_CONSTANTS.COST_HIGH_REDUCTION +
    highDirectFinal * GAME_CONSTANTS.COST_HIGH_DIRECT;

  return {
    regionId: region.id,
    roundNumber,
    lowReuse,
    lowFinal,
    highReduction,
    highDirectFinal,
    transportCost,
    processingCost,
    totalCost: transportCost + processingCost,
  };
}

// ===== 実行結果を適用 =====

export function applyExecution(
  state: GameState,
  execution: ExecutionResult
): GameState {
  const roundIdx = state.currentRoundIndex;
  const discIdx = state.ui.currentDiscussionIndex;

  const newRounds = state.rounds.map((r, i) => {
    if (i !== roundIdx) return r;
    const discussions = r.discussions.map((disc, j) => {
      if (j !== discIdx) return disc;
      return { ...disc, execution };
    });
    return { ...r, discussions };
  });

  const lowUsed = execution.lowReuse + execution.lowFinal;
  const highUsed = execution.highReduction + execution.highDirectFinal;

  return {
    ...state,
    rounds: newRounds,
    soil: {
      ...state.soil,
      lowRemaining: Math.max(0, state.soil.lowRemaining - lowUsed),
      highRemaining: Math.max(0, state.soil.highRemaining - highUsed),
    },
  };
}

// ===== イベントカード適用 =====

export function applyEventCard(state: GameState, event: EventCard): GameState {
  const roundIdx = state.currentRoundIndex;
  const { effect } = event;

  let newRegions = state.regions.map(r => {
    if (effect.targetRegionId !== null && r.id !== effect.targetRegionId) return r;
    switch (effect.type) {
      case 'receptivity':
        return { ...r, receptivity: Math.max(1, Math.min(5, r.receptivity + effect.delta)) };
      case 'transport_cost':
        return { ...r, transportCost: Math.max(1, r.transportCost + effect.delta) };
      case 'round_limit':
        return { ...r, roundLimit: Math.max(1, r.roundLimit + effect.delta) };
      case 'awareness':
        return { ...r, awareness: Math.max(1, Math.min(5, r.awareness + effect.delta)) };
      default:
        return r;
    }
  });

  const newRounds = state.rounds.map((r, i) => {
    if (i !== roundIdx) return r;
    return { ...r, eventCard: event };
  });

  return { ...state, regions: newRegions, rounds: newRounds };
}

export function drawRandomEventCard(): EventCard {
  const idx = Math.floor(Math.random() * EVENT_CARDS.length);
  return EVENT_CARDS[idx];
}

// ===== ラウンド進行 =====

export function advanceDiscussion(state: GameState): GameState {
  const roundIdx = state.currentRoundIndex;
  const discIdx = state.ui.currentDiscussionIndex;
  const round = state.rounds[roundIdx];

  if (!round) return state;

  // 次の地域へ
  if (discIdx < round.discussions.length - 1) {
    return {
      ...state,
      ui: {
        ...state.ui,
        currentDiscussionIndex: discIdx + 1,
        proposalSelectionsDone: 0,
        proposalsRevealed: false,
      },
      screen: 'proposal_selection',
    };
  }

  // ラウンド完了 → イベントカードへ
  const completedRounds = state.rounds.map((r, i) =>
    i === roundIdx ? { ...r, completed: true } : r
  );

  return {
    ...state,
    rounds: completedRounds,
    screen: 'round_event',
  };
}

export function startNextRound(state: GameState): GameState {
  const nextIdx = state.currentRoundIndex + 1;

  if (nextIdx >= state.rounds.length) {
    // 全ラウンド終了 → 全体最適化へ
    return { ...state, screen: 'global_optimization' };
  }

  return {
    ...state,
    currentRoundIndex: nextIdx,
    screen: 'proposal_selection',
    ui: {
      ...state.ui,
      currentDiscussionIndex: 0,
      proposalSelectionsDone: 0,
      proposalsRevealed: false,
    },
  };
}

// ===== 全体最適化 =====

export function initGlobalOptimizations(state: GameState): GameState {
  // 全ラウンドの実行結果を集計して初期化
  const opts = state.regions.map(region => ({
    regionId: region.id,
    adopted: true,
    adjustedExecution: null as ExecutionResult | null,
    note: '',
  }));

  return { ...state, globalOptimizations: opts };
}

// ===== 結果集計 =====

export function calcGameSummary(state: GameState): GameSummary {
  const regionResults: RegionResult[] = state.regions.map(region => {
    // 全ラウンドのこの地域の実行結果を集計
    let totalLow = 0;
    let totalHigh = 0;
    let totalCost = 0;

    state.rounds.forEach(round => {
      round.discussions.forEach(disc => {
        if (disc.regionId === region.id && disc.execution) {
          totalLow += disc.execution.lowReuse + disc.execution.lowFinal;
          totalHigh += disc.execution.highReduction + disc.execution.highDirectFinal;
          totalCost += disc.execution.totalCost;
        }
      });
    });

    // 全体最適化での調整
    const opt = state.globalOptimizations.find(o => o.regionId === region.id);
    if (opt?.adjustedExecution) {
      const adj = opt.adjustedExecution;
      totalLow += adj.lowReuse + adj.lowFinal;
      totalHigh += adj.highReduction + adj.highDirectFinal;
      totalCost += adj.totalCost;
    }

    // 納得感のズレ計算
    const profile = state.residentProfiles[region.id];
    let satisfactionGap = 0;
    if (profile) {
      const limits = profile.acceptanceLimits;
      const lowLimit = limits.lowReuse + limits.lowFinal;
      const highLimit = (limits.highReduction) + (limits.highDirectFinal ?? 0);
      satisfactionGap = Math.max(
        totalLow - lowLimit,
        totalHigh - highLimit,
        0
      );
    }

    return { regionId: region.id, totalLow, totalHigh, totalCost, satisfactionGap };
  });

  const totalLowProcessed = regionResults.reduce((s, r) => s + r.totalLow, 0);
  const totalHighProcessed = regionResults.reduce((s, r) => s + r.totalHigh, 0);
  const totalCost = regionResults.reduce((s, r) => s + r.totalCost, 0);

  const loads = regionResults.map(r => r.totalLow + r.totalHigh);
  const maxLoad = Math.max(...loads);
  const minLoad = Math.min(...loads);
  const disparity = maxLoad - minLoad;

  const dissatisfiedRegions = regionResults
    .filter(r => r.satisfactionGap > 1)
    .map(r => r.regionId);

  return {
    totalLowProcessed,
    totalHighProcessed,
    lowRemaining: state.soil.lowRemaining,
    highRemaining: state.soil.highRemaining,
    totalCost,
    regionResults,
    disparity,
    dissatisfiedRegions,
  };
}

// ===== ユーティリティ =====

export function getCurrentRound(state: GameState): RoundState | undefined {
  return state.rounds[state.currentRoundIndex];
}

export function getCurrentDiscussion(state: GameState): RegionDiscussion | undefined {
  const round = getCurrentRound(state);
  if (!round) return undefined;
  return round.discussions[state.ui.currentDiscussionIndex];
}

export function getRegionById(state: GameState, regionId: string): Region | undefined {
  return state.regions.find(r => r.id === regionId);
}

export function getProfileByRegionId(state: GameState, regionId: string): ResidentProfile | undefined {
  return state.residentProfiles[regionId];
}

export function calcTotalCost(state: GameState): number {
  let total = 0;
  state.rounds.forEach(round => {
    round.discussions.forEach(disc => {
      if (disc.execution) total += disc.execution.totalCost;
    });
  });
  return total;
}

export function formatCost(cost: number): string {
  return `${cost}億円`;
}

export function calcSatisfactionGapLabel(gap: number): { label: string; color: string } {
  if (gap === 0) return { label: '問題なし', color: 'text-green-600' };
  if (gap <= 1) return { label: 'わずかなズレ', color: 'text-yellow-600' };
  if (gap <= 3) return { label: '大きなズレ', color: 'text-orange-600' };
  return { label: '深刻なズレ', color: 'text-red-600' };
}
