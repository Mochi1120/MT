import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { MilestoneReward } from '../types';
import { Sparkles, Gift, CheckCircle, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';

interface MilestoneDrawViewProps {
  milestones: MilestoneReward[];
  onNavigate: (view: string) => void;
}

export const MilestoneDrawView: React.FC<MilestoneDrawViewProps> = ({
  milestones,
  onNavigate,
}) => {
  const [claimedId, setClaimedId] = useState<string | null>(null);

  const handleDraw = (m: MilestoneReward) => {
    if (!m.unlocked) return;
    setClaimedId(m.id);
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '其他', view: 'home' }, { label: '里程碑抽獎' }]}
        onNavigate={onNavigate}
        title="里程碑抽獎與成就"
      />

      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-600 rounded-3xl p-6 text-white shadow-lg space-y-2">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-6 h-6 text-amber-200 animate-pulse" />
          <h2 className="text-2xl font-black">雀士修業里程碑</h2>
        </div>
        <p className="text-xs text-amber-100 max-w-xl">
          累積對局次數與勝利分數，解鎖專屬頭像框、漆黑黑曜石介面主題以及特約雀莊半莊免費體驗券！
        </p>
      </div>

      <div className="space-y-4">
        {milestones.map((m) => (
          <div
            key={m.id}
            className={`p-6 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              m.unlocked
                ? 'bg-white border-emerald-300 shadow-xs'
                : 'bg-slate-50 border-slate-200/80 opacity-75'
            }`}
          >
            <div className="flex items-start space-x-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                  m.unlocked
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                {m.unlocked ? <Gift className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>

              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-black text-slate-800 text-base">{m.title}</h3>
                  {m.unlocked ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-2xs font-extrabold flex items-center space-x-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>已達成</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 text-2xs font-extrabold">
                      需 {m.reqGames} 場對局
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">{m.description}</p>
                <div className="text-xs font-bold text-emerald-700 pt-1">
                  獎勵：{m.rewardName}
                </div>
              </div>
            </div>

            <div className="sm:text-right">
              {claimedId === m.id ? (
                <span className="px-4 py-2 bg-slate-100 text-slate-500 rounded-xl text-xs font-bold inline-block">
                  已領取禮品 🎁
                </span>
              ) : (
                <button
                  onClick={() => handleDraw(m)}
                  disabled={!m.unlocked}
                  className={`px-5 py-2.5 rounded-xl font-extrabold text-xs shadow-xs transition-all ${
                    m.unlocked
                      ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer active:scale-95'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {m.unlocked ? '開啟幸運抽獎 🎲' : '尚未解鎖'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
