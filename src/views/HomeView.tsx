import React from 'react';
import {
  Trophy,
  Award,
  PlusCircle,
  Calendar,
  Sparkles,
  MapPin,
  HelpCircle,
  CreditCard,
  Users,
  Settings,
  ChevronRight,
  BarChart2,
  BookOpen,
  Layers,
} from 'lucide-react';
import { MatchRecord, Player } from '../types';

interface HomeViewProps {
  matches: MatchRecord[];
  players: Player[];
  onNavigate: (view: string) => void;
  onOpenRecordModal: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  matches,
  players,
  onNavigate,
  onOpenRecordModal,
}) => {
  const [selectedPlayerId, setSelectedPlayerId] = React.useState<string>(players[0]?.id || 'p1');
  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || players[0];

  const isSelectedPlayerScore = (s: { playerId?: string; playerName?: string }) => {
    if (!selectedPlayer) return false;
    if (s.playerId && s.playerId === selectedPlayer.id) return true;
    if (s.playerName && (s.playerName === selectedPlayer.name || s.playerName.trim() === selectedPlayer.name.trim())) return true;
    return false;
  };

  const myScores = matches.flatMap((m) =>
    m.scores
      .filter(isSelectedPlayerScore)
      .map((s) => ({ ...s, date: m.date, mode: m.mode }))
  );

  const totalMatches = myScores.length;
  const totalPt = myScores.reduce((acc, curr) => acc + curr.point, 0);
  const avgRank =
    totalMatches > 0
      ? (myScores.reduce((acc, curr) => acc + curr.rank, 0) / totalMatches).toFixed(2)
      : '0.00';
  const wins = myScores.filter((s) => s.rank === 1).length;
  const winRate = totalMatches > 0 ? ((wins / totalMatches) * 100).toFixed(2) : '0.00';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Hero Welcome & Quick Record Card */}
      <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>M-T 日本麻將戰績助手</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                歡迎回來，{selectedPlayer?.name}！
              </h1>
              {players.length > 0 && (
                <select
                  value={selectedPlayerId}
                  onChange={(e) => setSelectedPlayerId(e.target.value)}
                  className="bg-emerald-900/80 border border-emerald-500/40 text-emerald-200 text-xs font-extrabold px-3 py-1 rounded-xl focus:outline-none cursor-pointer"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                      切換選手: {p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <p className="text-sm text-slate-300 max-w-xl">
              精準記錄每局點數、自動核算馬數與素點，提供專業月度、年度數據圖表與聯賽規則設定。
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              id="home-quick-record-btn"
              onClick={onOpenRecordModal}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-3 rounded-2xl shadow-lg flex items-center justify-center space-x-2 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <PlusCircle className="w-5 h-5" />
              <span>對局成績登入</span>
            </button>
            <button
              id="home-view-overall-btn"
              onClick={() => onNavigate('overall')}
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-5 py-3 rounded-2xl border border-white/20 flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <BarChart2 className="w-5 h-5 text-emerald-400" />
              <span>完整比賽數據</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary Key Stat Card: Enlarged Single Metric '歷史半莊對局總數' */}
      <div className="w-full">
        <div
          onClick={() => onNavigate('match_list')}
          className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-slate-500">
              <Trophy className="w-6 h-6 text-emerald-500 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-extrabold text-slate-600 tracking-wide">歷史半莊對局總數</span>
            </div>
            <div className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight flex items-baseline space-x-2">
              <span>{matches.length}</span>
              <span className="text-base font-bold text-slate-400">對局</span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              紀錄全體成員歷史發生的麻將對局與半莊總計數
            </p>
          </div>

          <div className="flex items-center space-x-2 px-5 py-3 bg-emerald-50 text-emerald-700 font-bold text-sm rounded-xl group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-2xs">
            <span>包含所有對局的人</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Feature Portal Grid (Strictly structured from Image 1 Architecture) */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
          <span className="w-2 h-5 bg-emerald-500 rounded-full"></span>
          <span>功能導覽目錄 (M-T System)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. 對局成績分析 */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
              <BarChart2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-slate-800">1. 對局成績分析</h3>
            </div>
            <div className="space-y-1.5 text-sm">
              <button
                onClick={() => onNavigate('overall')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>整體結果 (四人/三人比賽結果)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('monthly')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>月間成績 (月度月曆戰績)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('yearly')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>年度成績 (GitHub活躍對局格)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('score_sheets')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>成績表一覧 (歷史對局卡)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('match_list')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>對局一覽 (單場詳細點數)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
            </div>
          </div>

          {/* 2. 聯賽賽事 (リーグ戦 & ルール) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
              <Award className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-slate-800">2. 聯賽與競賽規則</h3>
            </div>
            <div className="space-y-1.5 text-sm">
              <button
                onClick={() => onNavigate('league_create')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>リーグ作成 (建立聯賽賽事)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('league_list')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>聯賽列表與總榜</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('rule_register')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>ルール登録 (登記與編輯規則)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('rule_list')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>ルール一覧 (M聯賽/連盟等規則)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
            </div>
          </div>

          {/* 3. 玩家與延伸服務 */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-slate-800">3. 玩家與周邊服務</h3>
            </div>
            <div className="space-y-1.5 text-sm">
              <button
                onClick={() => onNavigate('players')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>選手管理 (球員列表與對戰次數)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('milestones')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>里程碑抽獎 (解鎖稱號與獎勵)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('parlors')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>新手友善雀莊 (優質雀莊推薦)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('pricing')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>收費模式 (方案選擇)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-between group"
              >
                <span>聯繫我 & 常見問題 (FAQ)</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
