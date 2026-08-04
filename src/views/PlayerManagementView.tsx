import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { Player } from '../types';
import { Edit3, UserPlus, ChevronDown, ChevronUp, Plus, Check, X, Trash2, RotateCcw } from 'lucide-react';

interface PlayerManagementViewProps {
  players: Player[];
  onSavePlayers: (players: Player[]) => void;
  onNavigate: (view: string) => void;
  onResetAllData?: () => void;
}

export const PlayerManagementView: React.FC<PlayerManagementViewProps> = ({
  players,
  onSavePlayers,
  onNavigate,
  onResetAllData,
}) => {
  const [noticeOpen, setNoticeOpen] = useState(true);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const [newPlayerName, setNewPlayerName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [inviteModalPlayer, setInviteModalPlayer] = useState<Player | null>(null);

  // Deleted players stack for restore (undo)
  const [deletedPlayers, setDeletedPlayers] = useState<Player[]>([]);

  const handleStartEdit = (p: Player) => {
    setEditingPlayerId(p.id);
    setEditName(p.name);
  };

  const handleSaveEdit = (pId: string) => {
    if (!editName.trim()) return;
    const updated = players.map((p) =>
      p.id === pId ? { ...p, name: editName.trim() } : p
    );
    onSavePlayers(updated);
    setEditingPlayerId(null);
  };

  const handleDeletePlayer = (p: Player) => {
    const updated = players.filter((item) => item.id !== p.id);
    setDeletedPlayers((prev) => [p, ...prev.filter((d) => d.id !== p.id)]);
    onSavePlayers(updated);
  };

  const handleRestorePlayer = (pId?: string) => {
    const targetPlayer = pId
      ? deletedPlayers.find((d) => d.id === pId)
      : deletedPlayers[0];

    if (!targetPlayer) return;

    onSavePlayers([...players, targetPlayer]);
    setDeletedPlayers((prev) => prev.filter((d) => d.id !== targetPlayer.id));
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;

    const newP: Player = {
      id: `p_${Date.now()}`,
      name: newPlayerName.trim(),
      matchCount: 0,
      createdAt: new Date().toISOString().split('T')[0].replace(/-/g, '/'),
      avatar: '🀄',
    };

    onSavePlayers([...players, newP]);
    setNewPlayerName('');
    setIsAdding(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '其他', view: 'home' }, { label: '球員管理' }]}
        onNavigate={onNavigate}
        title="球員管理"
      />

      {/* Notice Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-4 bg-emerald-500 rounded-full"></span>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-800">
              已經參加過比賽的玩家 <span className="text-emerald-600">{players.length}人</span>
            </h2>
          </div>
          <button
            onClick={() => setNoticeOpen(!noticeOpen)}
            className="text-xs text-slate-400 hover:text-slate-600 flex items-center space-x-1 font-semibold"
          >
            <span>{noticeOpen ? '關閉' : '展開'}</span>
            {noticeOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {noticeOpen && (
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2 text-xs text-slate-500">
            <p className="font-semibold text-slate-600">
              這是你過去曾與之對戰或記錄過得分的玩家列表。
            </p>
            <ul className="space-y-1.5 pt-1">
              <li className="flex items-start space-x-2">
                <Edit3 className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                <span><strong>編輯...</strong> 更改您創建的玩家的名稱。</span>
              </li>
              <li className="flex items-start space-x-2">
                <UserPlus className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                <span><strong>邀請...</strong> 我們將向尚未註冊 M-T 帳戶的用戶發送邀請鏈接，允許他們註冊帳戶並轉移該球員的統計數據。</span>
              </li>
              <li className="flex items-start space-x-2">
                <Trash2 className="w-3.5 h-3.5 text-rose-500 mt-0.5 shrink-0" />
                <span><strong>刪除與復原...</strong> 點擊「刪除」將球員從名冊中移除，若不小心誤刪可隨時點擊「復原」按鈕立即復原球員。</span>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Undo Restore Banner for Accidental Deletions */}
      {deletedPlayers.length > 0 && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 shadow-xs space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center space-x-2 text-amber-900 font-extrabold text-xs sm:text-sm">
              <RotateCcw className="w-4 h-4 text-amber-600 shrink-0" />
              <span>誤刪復原區 ({deletedPlayers.length} 位已刪除選手)</span>
            </div>
            <button
              onClick={() => handleRestorePlayer()}
              className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>復原最新刪除 (「{deletedPlayers[0].name}」)</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-amber-200/60">
            {deletedPlayers.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-amber-200 px-3 py-1.5 rounded-xl text-xs flex items-center space-x-2 text-slate-700 font-bold shadow-2xs"
              >
                <span>{p.avatar || '👤'}</span>
                <span>{p.name}</span>
                <button
                  onClick={() => handleRestorePlayer(p.id)}
                  className="text-amber-800 hover:text-white bg-amber-100 hover:bg-amber-600 px-2 py-0.5 rounded-lg text-2xs font-extrabold transition-all cursor-pointer flex items-center space-x-1"
                  title="點擊復原此選手"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>復原</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action to Add New Player */}
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h3 className="text-sm font-extrabold text-slate-700">對局球員名冊</h3>
        <div className="flex items-center space-x-2">
          {onResetAllData && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('確定要重置球員名冊並刪除所有成績嗎？此操作將清空所有對局紀錄與球員。')) {
                  onResetAllData();
                }
              }}
              className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>重置名冊與刪除所有成績</span>
            </button>
          )}
          {!isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center space-x-1 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ 新增選手</span>
            </button>
          )}
        </div>
      </div>

      {isAdding && (
        <form onSubmit={handleAddPlayer} className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 flex items-center space-x-2">
          <input
            type="text"
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            placeholder="輸入新玩家姓名..."
            className="flex-1 px-3 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-semibold focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center space-x-1 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>儲存</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAdding(false)}
            className="px-3 py-2 text-slate-500 hover:bg-slate-100 rounded-xl text-xs font-bold cursor-pointer"
          >
            取消
          </button>
        </form>
      )}

      {/* Players List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
        {players.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs font-bold space-y-2">
            <p>目前尚無球員資料。</p>
            {deletedPlayers.length > 0 && (
              <button
                onClick={() => handleRestorePlayer()}
                className="text-amber-600 hover:underline inline-flex items-center space-x-1 font-extrabold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>點此復原剛刪除的球員</span>
              </button>
            )}
          </div>
        ) : (
          players.map((player) => (
            <div
              key={player.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
            >
              <div className="space-y-1">
                {editingPlayerId === player.id ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="px-3 py-1 border border-emerald-400 rounded-lg text-sm font-bold"
                    />
                    <button
                      onClick={() => handleSaveEdit(player.id)}
                      className="p-1 bg-emerald-600 text-white rounded-md text-xs cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingPlayerId(null)}
                      className="p-1 text-slate-400 rounded-md text-xs cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="text-base font-extrabold text-slate-800 flex items-center space-x-2">
                    <span>{player.avatar || '👤'}</span>
                    <span>{player.name}</span>
                  </div>
                )}
                <p className="text-xs text-slate-400">
                  與您配對的比賽場次：{player.matchCount} / 創建日期：{player.createdAt}
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center space-x-4 text-xs font-bold text-slate-500 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                <button
                  onClick={() => handleStartEdit(player)}
                  className="hover:text-emerald-600 flex items-center space-x-1 border-b border-dashed border-slate-300 pb-0.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>編輯</span>
                </button>
                <span className="text-slate-300">/</span>
                <button
                  onClick={() => setInviteModalPlayer(player)}
                  className="hover:text-emerald-600 flex items-center space-x-1 border-b border-dashed border-slate-300 pb-0.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>邀請</span>
                </button>
                <span className="text-slate-300">/</span>
                <button
                  onClick={() => handleDeletePlayer(player)}
                  className="hover:text-rose-600 flex items-center space-x-1 border-b border-dashed border-slate-300 pb-0.5 cursor-pointer text-rose-500 hover:border-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>刪除</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Invite Modal */}
      {inviteModalPlayer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-lg font-extrabold text-slate-800">
              邀請 {inviteModalPlayer.name} 加入 M-T
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              複製下方專屬邀請連結傳送給好友，對方點擊註冊即可自動同步過去的對戰戰績！
            </p>
            <input
              type="text"
              readOnly
              value={`https://m-t.app/invite/${inviteModalPlayer.id}`}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50"
            />
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`https://m-t.app/invite/${inviteModalPlayer.id}`);
                  alert('已複製邀請連結至剪貼簿！');
                  setInviteModalPlayer(null);
                }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                複製連結
              </button>
              <button
                onClick={() => setInviteModalPlayer(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold cursor-pointer"
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

