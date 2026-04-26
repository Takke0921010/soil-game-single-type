# rules_mapping.md
# 簡易ルール版 → 画面・機能の対応表

---

## ゲーム全体の流れ

| ルール項目 | 対応画面/機能 |
|-----------|-------------|
| ゲームの目的（協力ゲーム） | タイトル画面の説明文 |
| 3〜6人プレイ・地域数=人数 | player_setup 画面：人数選択 |
| 土壌24個を福島ストックに | lib/gameLogic.ts の INITIAL_SOIL = 24 |
| 地域カードを並べる | region_assignment 画面 |
| 均等分担の目安 | getMediumQuantity()・getSmallQuantity() |
| 「少なめ」「中くらい」の量 | getQuantityValue() / フェーズ3の量ボタン |
| 処理費：再生利用1/直接処分2/減容化3 | PROCESSING_METHODS.cost |

---

## フェーズ1: 住民の考え方をつくる（ルール §8, §9）

| ルール項目 | 対応画面/機能 |
|-----------|-------------|
| 担当地域の住民として選ぶ | Phase1Screen ヘッダーの「{地域名}の住民として」ガイド文 |
| 3カテゴリから1枚ずつ | VALUE_CARDS (3カテゴリ×3枚) / Phase1Screen のカード選択UI |
| 自然と安心 A/B/C | nature_A, nature_B, nature_C カード |
| みんなでどう分けるか A/B/C | fairness_A, fairness_B, fairness_C カード |
| お金の考え方 A/B/C | cost_A, cost_B, cost_C カード |
| 住民カードに書く内容 | GameState.valueCards[regionId] に保存 |
| 価値観カードの調整目安 | Phase2 のガイドテキストに反映 |

---

## フェーズ2: 住民側の受入条件を決める（ルール §10）

| ルール項目 | 対応画面/機能 |
|-----------|-------------|
| 均等分担の目安を確認 | Phase2Screen のガイドテキスト（medium 個と表示）|
| 地域補正値を見る | Region.regionModifier の表示 |
| 再生利用なら何個まで | reuseLimit スライダー |
| 直接最終処分なら何個まで | directLimit スライダー |
| 減容化なら何個まで | reductionLimit スライダー |
| 特に不安が強い処理方法 | anxiousMethod セレクター |
| 受入条件の公開 | Phase3 の地域カード内「受入条件サマリー」 |

---

## フェーズ3: 地域ごとの案を考える（ルール §11）

| ルール項目 | 対応画面/機能 |
|-----------|-------------|
| 住民役（担当地域の担当者） | getResidentPlayerId() / Phase3Screen のラベル |
| 提案役（住民役以外） | getProposerPlayerIds() / ProposalStep |
| 司会役 | 未実装（デジタル版では不要）|
| 地域情報を読む | Phase3Screen の地域カード表示 |
| 住民カードを読む | AcceptanceConditionDisplay（折りたたみ式）|
| 提案役が案を1つ選ぶ | ProposalStep：PROPOSAL_OPTIONS 6択 |
| A. 少なめの再生利用 | PROPOSAL_OPTIONS id:'A' |
| B. 中くらいの再生利用 | PROPOSAL_OPTIONS id:'B' |
| C. 少なめの直接最終処分 | PROPOSAL_OPTIONS id:'C' |
| D. 中くらいの直接最終処分 | PROPOSAL_OPTIONS id:'D' |
| E. 減容化して少量だけ処分 | PROPOSAL_OPTIONS id:'E' |
| F. 受け入れない | PROPOSAL_OPTIONS id:'F' |
| 同時に公開する | RevealStep（全提案を一覧表示）|
| 短く議論する（3観点） | RevealStep のガイドテキスト：安心/分け方/費用 |
| 地域としての結論案を決める | ConclusionStep：method + quantity 選択 |
| 住民側の条件と照らし合わせ | calcExecutionQuantity() の自動計算 |
| 実行候補量 = min(結論案, 住民条件) | ConclusionStep の「実行候補量」リアルタイム表示 |
| 住民役の納得度 ○△× | ConclusionStep の satisfaction 選択ボタン |
| 地域別計画シートに記録 | GameState.regionalDecisions[regionId] |

---

## フェーズ4: 全国全体で見直す（ルール §12）

| ルール項目 | 対応画面/機能 |
|-----------|-------------|
| 各地域の採用候補を横に並べる | Phase4Screen の地域調整カード一覧 |
| 全部を仮採用してみる | NationalSummaryPanel（常時表示）|
| 搬出量・偏り・費用・納得感の確認 | NationalSummaryPanel（搬出量・受入地域数・総費用）|
| 気になる点チップを置く | 気になる点投票 UI（4項目×プレイヤーボタン）|
| 最多の項目が論点 | voteCounts 集計 + topConcern 表示 |
| 採用・縮小・見送りを決める | RegionAdjustmentCard の3ボタン |
| 縮小の量調整 | reducedQty スライダー |
| 「2地域まで」制限 | 未実装 |
| 最後に配分の理由を一文で | reasonText textarea（STEP 4）|

---

## 評価ボード（ルール §14）

| ルール項目 | 対応画面/機能 |
|-----------|-------------|
| STEP 1 最低条件4項目 | EvaluationScreen の MinConditionCard × 4 |
| 12個以上搬出 | minConditions.outputAtLeast12 |
| 採用案に×なし | minConditions.noNegativeSatisfaction |
| 受入地域が半数以上 | minConditions.halfRegionsAccepted |
| 一文で説明できる | minConditions.canExplainReason |
| 4条件クリアで「説明できる計画」 | allMinConditionsMet フラグ |
| 搬出量トラック（0〜5点）| outputScore / ScoreTrack |
| 納得感トラック（0〜5点）| satisfactionScore / ScoreTrack |
| 分担トラック（0〜5点）| distributionScore / ScoreTrack |
| 費用トラック（0〜5点）| costScore / ScoreTrack |
| 合計点 0〜20点 | totalScore |
| 大成功/成功/前進/調整必要/条件未達 | rank による分岐 |
| 最終採用地域の並び | EvaluationScreen 下部の地域一覧 |

---

## ゲーム終了・振り返り（ルール §15, §16）

| ルール項目 | 対応画面/機能 |
|-----------|-------------|
| 搬出量・残土量 | stats.totalOutput / stats.soilRemaining |
| 自然と安心を守れたか | 振り返りの問い2 |
| 負担の分け方の納得感 | 振り返りの問い3 |
| お金のかけ方が現実的か | 振り返りの問い4 |
| 振り返りの問い5つ | REFLECTION_QUESTIONS 配列 |
| タイトルに戻る | handleRestart → createInitialGameState() |

---

## 未実装のルール項目

| ルール項目 | 理由 |
|-----------|------|
| 同時公開（物理的な裏向き→表向き）| デジタルでは順番入力で代替 |
| フェーズ4で2地域まで変更制限 | 体験優先で省略 |
| 任意ルール：受入上限の予想ボーナス | 初回プレイ向けに除外 |
| プレイヤーサマリーカードの印刷 | 出力機能は将来対応 |
| 地域マット・評価ボードの印刷 | 同上 |
