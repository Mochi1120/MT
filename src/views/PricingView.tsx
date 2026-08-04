import React from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { Check, Sparkles, Zap } from 'lucide-react';

interface PricingViewProps {
  onNavigate: (view: string) => void;
}

export const PricingView: React.FC<PricingViewProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '其他', view: 'home' }, { label: '收費模式' }]}
        onNavigate={onNavigate}
        title="M-T 方案與收費模式"
      />

      <div className="text-center max-w-xl mx-auto space-y-2">
        <p className="text-sm text-slate-500">
          提供免費基礎記分功能與進階專業聯賽分析方案，協助雀士快速掌握個人進步關鍵。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        {/* Standard Free Tier */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold">
                免費基礎版 (Free)
              </span>
              <h3 className="text-3xl font-black text-slate-800">NT$ 0</h3>
              <p className="text-xs text-slate-400">永久免費使用</p>
            </div>

            <ul className="space-y-3 text-xs text-slate-600 font-semibold border-t border-slate-100 pt-4">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>無限次數四人/三人對局記分</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>月度與年度基本圖表數據統計</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>內建 M-League 等 5 大競賽規則範本</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>上限 10 位對局球員名單管理</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => onNavigate('home')}
            className="w-full py-3 border border-slate-300 text-slate-700 font-bold text-sm rounded-2xl hover:bg-slate-50 transition-colors"
          >
            當前使用中
          </button>
        </div>

        {/* Pro Tier */}
        <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white rounded-3xl p-8 shadow-xl space-y-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-4 right-4 bg-emerald-500 text-slate-950 text-2xs font-black px-3 py-1 rounded-full uppercase flex items-center space-x-1">
            <Zap className="w-3 h-3 fill-slate-950" />
            <span>推薦專業雀士</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold border border-emerald-500/30">
                PRO 專業聯賽版
              </span>
              <h3 className="text-3xl font-black text-white">
                NT$ 99 <span className="text-xs text-slate-300 font-normal">/ 月</span>
              </h3>
              <p className="text-xs text-emerald-300">首月享 7 天免費試用</p>
            </div>

            <ul className="space-y-3 text-xs text-slate-200 font-medium border-t border-slate-800 pt-4">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>無限建立私人/團隊 League 聯賽</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>門風座位與同桌對手詳細克制勝率分析</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>無上限球員管理與 CSV 歷史數據匯出</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>解鎖限定黑曜石雀牌主題與客製頭像</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => alert('感謝支持！已為您升級至 PRO 專業試用版！')}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm rounded-2xl shadow-lg transition-all cursor-pointer"
          >
            免費試用 7 天
          </button>
        </div>
      </div>
    </div>
  );
};
