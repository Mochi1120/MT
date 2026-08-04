import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { GameMode, MahjongRule } from '../types';
import { Plus, BarChart2, Edit3, Settings, Trash2, AlertTriangle, X } from 'lucide-react';

interface RuleListViewProps {
  rules: MahjongRule[];
  onNavigate: (view: string) => void;
  onDeleteRule?: (ruleId: string) => void;
}

export const RuleListView: React.FC<RuleListViewProps> = ({
  rules,
  onNavigate,
  onDeleteRule,
}) => {
  const [mode, setMode] = useState<GameMode>('4p');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [ruleToDelete, setRuleToDelete] = useState<MahjongRule | null>(null);

  const filteredRules = rules.filter((r) => r.mode === mode);

  const confirmDelete = () => {
    if (ruleToDelete && onDeleteRule) {
      onDeleteRule(ruleToDelete.id);
      setRuleToDelete(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb paths={[{ label: 'ルール一覧' }]} onNavigate={onNavigate} title="ルール一覧" />

      {/* Filter Dropdowns */}
      <div className="flex items-center justify-end space-x-2">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as GameMode)}
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        >
          <option value="4p">四麻 (四人麻將)</option>
          <option value="3p">三麻 (三人麻將)</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        >
          <option value="newest">作成が新しい順 / 建立時間最新</option>
          <option value="oldest">作成が古い順 / 建立時間由舊到新</option>
        </select>
      </div>

      {/* Rule Cards List */}
      <div className="space-y-4">
        {filteredRules.map((rule) => (
          <div
            key={rule.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4 hover:border-emerald-300 transition-all"
          >
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-800">{rule.name}</h3>
              <span className="inline-block px-3 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-xs font-extrabold">
                {rule.mode === '4p' ? '四人麻雀' : '三人麻雀'}
              </span>
            </div>

            {/* Spec Details Grid (Matching Image 10) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-sm pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between border-b border-slate-50 pb-1.5">
                <span className="text-slate-400 font-medium">持ち点 (原點)</span>
                <span className="font-extrabold text-slate-800">
                  {rule.startingScore.toLocaleString()}点
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-50 pb-1.5">
                <span className="text-slate-400 font-medium">返し点 (返點)</span>
                <span className="font-extrabold text-slate-800">
                  {rule.returnScore.toLocaleString()}点
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-50 pb-1.5">
                <span className="text-slate-400 font-medium">順位点 (Uma)</span>
                <span className="font-extrabold text-slate-800">
                  {rule.uma.join(' / ')}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-50 pb-1.5">
                <span className="text-slate-400 font-medium">小数点以下の計算方法</span>
                <span className="font-extrabold text-slate-800">
                  {rule.decimalMode === 'valid'
                    ? '小数点有効'
                    : rule.decimalMode === 'round'
                    ? '四捨五入'
                    : '切り捨て'}
                </span>
              </div>

              <div className="flex items-center justify-between sm:col-span-2">
                <span className="text-slate-400 font-medium">同点時</span>
                <span className="font-extrabold text-slate-800">
                  {rule.tieBreakRule === 'split'
                    ? '同順位 ( 順位点を分配 )'
                    : '上家を上位にする'}
                </span>
              </div>
            </div>

            {/* Action buttons on bottom right */}
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => onNavigate('overall')}
                className="px-4 py-1.5 border border-emerald-300 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100 rounded-xl text-xs font-bold flex items-center space-x-1 transition-colors cursor-pointer"
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>成績</span>
              </button>
              <button
                onClick={() => onNavigate('rule_register')}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>編集</span>
              </button>
              {onDeleteRule && (
                <button
                  type="button"
                  onClick={() => setRuleToDelete(rule)}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/60 rounded-xl text-xs font-bold flex items-center space-x-1 transition-colors cursor-pointer"
                  title="刪除規則"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>刪除</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Action Button: + ルール登録 (Image 10) */}
      <div className="pt-4 text-center">
        <button
          onClick={() => onNavigate('rule_register')}
          className="inline-flex items-center space-x-1.5 px-6 py-2.5 border-2 border-emerald-500 text-emerald-700 font-extrabold text-sm rounded-full bg-white hover:bg-emerald-50 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4 text-emerald-600" />
          <span>+ ルール登録</span>
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {ruleToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    確定要刪除此規則？
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {ruleToDelete.name} ({ruleToDelete.mode === '4p' ? '四人麻將' : '三人麻將'})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRuleToDelete(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              ⚠️ 刪除規則後將無法復原。已儲存的歷史對局紀錄仍會保留當時使用的規則名稱。
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setRuleToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>確定刪除</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
