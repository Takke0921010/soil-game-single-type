'use client';

import React from 'react';
import type { GameState } from '@/lib/types';
import { getMediumQuantity, getSmallQuantity } from '@/lib/data';

// ===== タイトル画面 =====

interface TitleScreenProps {
  onStart: () => void;
  onResume?: () => void;
}

export function TitleScreen({ onStart, onResume }: TitleScreenProps) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: 'var(--paper)' }}
    >
      <div className="max-w-xl w-full text-center animate-fade-in-up">
        {/* タイトル */}
        <div
          className="inline-block px-3 py-1 rounded text-xs font-bold mb-4 tracking-widest"
          style={{ background: 'var(--paper-dark)', color: 'var(--line)' }}
        >
          対話型ゲーム
        </div>
        <h1 className="text-3xl font-bold mb-2 leading-tight" style={{ color: 'var(--ink)' }}>
          家族で考える<br />県外最終処分ゲーム
        </h1>
        <p className="text-lg mb-1" style={{ color: '#555' }}>一種類版</p>
        <p className="text-sm mb-8" style={{ color: 'var(--line)' }}>
          福島の除去土壌をどこで・どのように・どれくらい受け入れるか、<br className="hidden sm:block" />
          みんなで考えるゲームです。
        </p>

        {/* ゲーム概要 */}
        <div className="card-base p-4 mb-6 text-left">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span style={{ color: 'var(--line)' }}>プレイ人数：</span>
              <span className="font-bold">3〜6人</span>
            </div>
            <div>
              <span style={{ color: 'var(--line)' }}>プレイ時間：</span>
              <span className="font-bold">25〜45分</span>
            </div>
            <div>
              <span style={{ color: 'var(--line)' }}>対象年齢：</span>
              <span className="font-bold">中学生以上</span>
            </div>
            <div>
              <span style={{ color: 'var(--line)' }}>プレイ方法：</span>
              <span className="font-bold">1台の画面を囲む</span>
            </div>
          </div>
          <div
            className="mt-3 pt-3 text-xs"
            style={{ borderTop: '1px solid var(--line)', color: '#666' }}
          >
            このゲームは、だれか一人が勝つゲームではなく、<strong>全員で計画づくりに成功することを目指す協力ゲーム</strong>です。
          </div>
        </div>

        {/* ボタン */}
        <div className="flex flex-col gap-3 items-center">
          <button
            onClick={onStart}
            className="btn-primary px-8 py-3 text-base w-full max-w-xs"
          >
            新しいゲームを始める
          </button>
          {onResume && (
            <button
              onClick={onResume}
              className="btn-secondary px-8 py-2.5 text-sm w-full max-w-xs"
            >
              前回の続きから再開
            </button>
          )}
        </div>

        {/* デジタル試作版注記 */}
        <p className="mt-6 text-xs" style={{ color: 'var(--line)' }}>
          デジタル試作版 Ver. 0.2 — アナログ版制作前の体験検証用
        </p>
      </div>
    </div>
  );
}

// ===== プレイヤーセットアップ画面 =====

interface PlayerSetupScreenProps {
  state: GameState;
  onSetCount: (n: number) => void;
  onUpdateName: (id: number, name: string) => void;
  onNext: () => void;
}

export function PlayerSetupScreen({ state, onSetCount, onUpdateName, onNext }: PlayerSetupScreenProps) {
  const { playerCount, players } = state;
  const medium = getMediumQuantity(playerCount);
  const small = getSmallQuantity(playerCount);

  return (
    <div className="min-h-screen p-6" style={{ background: 'var(--paper)' }}>
      <div className="max-w-lg mx-auto animate-fade-in-up">
        <h2 className="text-2xl font-bold mb-1">プレイヤーの設定</h2>
        <p className="text-sm mb-6" style={{ color: 'var(--line)' }}>人数を選び、必要ならプレイヤー名を入力してください。</p>

        {/* 人数選択 */}
        <div className="card-base p-4 mb-4">
          <div className="font-bold text-sm mb-3">プレイ人数を選ぶ</div>
          <div className="flex gap-2 flex-wrap">
            {[3, 4, 5, 6].map(n => (
              <button
                key={n}
                onClick={() => onSetCount(n)}
                className={`w-12 h-12 rounded-lg text-base font-bold border-2 transition-all ${
                  playerCount === n ? 'border-blue-600 text-blue-700' : 'border-gray-300 text-gray-600'
                }`}
                style={{
                  background: playerCount === n ? 'var(--ok-bg)' : 'white',
                  borderColor: playerCount === n ? 'var(--ok)' : 'var(--line)',
                  color: playerCount === n ? 'var(--ok)' : 'var(--ink)',
                }}
              >
                {n}人
              </button>
            ))}
          </div>
          <div className="mt-3 p-2 rounded text-xs" style={{ background: 'var(--paper-dark)', color: '#555' }}>
            {playerCount}人プレイ：地域数 {playerCount} ／ 中くらい {medium}個 ／ 少なめ {small}個
          </div>
        </div>

        {/* プレイヤー名 */}
        {players.length > 0 && (
          <div className="card-base p-4 mb-4">
            <div className="font-bold text-sm mb-3">プレイヤー名（省略可）</div>
            <div className="flex flex-col gap-2">
              {players.map(p => (
                <div key={p.id} className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: '#2D4A6A' }}
                  >
                    {p.id}
                  </div>
                  <input
                    type="text"
                    value={p.name}
                    onChange={e => onUpdateName(p.id, e.target.value)}
                    placeholder={`プレイヤー${p.id}`}
                    className="flex-1 px-3 py-1.5 rounded text-sm border"
                    style={{ border: '1px solid var(--line)', background: 'white' }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={onNext}
          disabled={players.length === 0}
          className="btn-primary w-full py-3 text-base"
        >
          ゲームを始める →
        </button>
      </div>
    </div>
  );
}

// ===== 地域割り当て画面 =====

interface RegionAssignmentScreenProps {
  state: GameState;
  onNext: () => void;
}

export function RegionAssignmentScreen({ state, onNext }: RegionAssignmentScreenProps) {
  const { players, regions, playerRegionMap } = state;

  return (
    <div className="min-h-screen p-6" style={{ background: 'var(--paper)' }}>
      <div className="max-w-2xl mx-auto animate-fade-in-up">
        <div
          className="inline-block px-2 py-0.5 rounded text-xs font-bold mb-2 tracking-wider"
          style={{ background: 'var(--paper-dark)', color: 'var(--line)' }}
        >
          準備
        </div>
        <h2 className="text-2xl font-bold mb-1">担当地域を確認する</h2>
        <p className="text-sm mb-6" style={{ color: '#555' }}>
          各プレイヤーは担当地域の住民として、フェーズ1・2でカードを選びます。
        </p>

        <div className="flex flex-col gap-3 mb-6">
          {players.map(player => {
            const regionId = playerRegionMap[player.id];
            const region = regions.find(r => r.id === regionId);
            if (!region) return null;

            return (
              <div key={player.id} className="card-base p-4 animate-card-reveal">
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0 mt-0.5"
                    style={{ background: '#2D4A6A' }}
                  >
                    {player.id}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold">{player.name}</div>
                    <div className="text-lg font-bold mt-0.5" style={{ color: '#2D4A6A' }}>
                      {region.name}
                    </div>
                    <p className="text-xs mt-1" style={{ color: '#666' }}>{region.shortDescription}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs" style={{ color: 'var(--line)' }}>
                      <span>輸送コスト：<strong style={{ color: 'var(--ink)' }}>{region.transportCost}</strong></span>
                      <span>地域補正：
                        <strong style={{
                          color: region.regionModifier > 0 ? '#4A7C59' : region.regionModifier < 0 ? '#B13A32' : 'var(--ink)'
                        }}>
                          {region.regionModifier > 0 ? `+${region.regionModifier}` : region.regionModifier}
                        </strong>
                      </span>
                      <span>地理条件：<strong style={{ color: 'var(--ink)' }}>{region.geographicCondition}</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ゲームの目的の確認 */}
        <div className="card-base-paper p-4 mb-6 text-sm">
          <div className="font-bold mb-2">このゲームで目指すこと</div>
          <p style={{ color: '#555' }}>
            福島にある除去土壌24個を、できるだけ納得感のある形で県外に出していく計画をつくります。
            最後に搬出量・納得感・分担・費用の4軸で評価します。
          </p>
        </div>

        <button onClick={onNext} className="btn-primary w-full py-3 text-base">
          フェーズ1へ進む →
        </button>
      </div>
    </div>
  );
}
