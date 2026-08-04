import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { HelpCircle, Mail, MessageSquare, AlertTriangle, ChevronDown, ChevronUp, Send } from 'lucide-react';

interface ContactFaqViewProps {
  onNavigate: (view: string) => void;
}

export const ContactFaqView: React.FC<ContactFaqViewProps> = ({ onNavigate }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [contactMsg, setContactMsg] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const faqs = [
    {
      q: 'M-T 如何計算日本麻將的馬數與素點？',
      a: '系統依據您選擇的競賽規則 (例如 M-League 規則：原點 25,000 / 返點 30,000 / 順位點 +30, +10, -10, -30)。比賽結束時輸入各玩家終局點數，系統會自動核算 Oka (總返點差 20.0pt 歸一位) 與 Uma，並精確換算至小數位 pt！',
    },
    {
      q: '如果出現同點 (同分數) 時，順位點如何分配？',
      a: '可在競賽規則設定中選擇「同順位平分馬數」或「依東南西北起莊位順序決定位次」。',
    },
    {
      q: '如何邀請朋友一起加入戰績紀錄？',
      a: '進入「球員管理」頁面，點擊選手旁的「邀請」按鈕，即可複製專屬連結傳給好友！',
    },
    {
      q: '三人麻將 (三麻) 與四人麻將 (四麻) 的數據是分開統計的嗎？',
      a: '是的！在「月間成績」、「年間成績」、「對局一覽」與「整體結果」頁面頂端皆設有「四麻 / 三麻」獨立切換按鈕，數據完全分離不混淆。',
    },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMsg.trim()) return;
    setContactSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '其他', view: 'home' }, { label: '常見問題與聯繫' }]}
        onNavigate={onNavigate}
        title="常見問題與聯繫支援"
      />

      {/* 注意事項 (Important Notice Box) */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-2 text-amber-900 text-xs">
        <div className="flex items-center space-x-2 font-extrabold text-sm text-amber-800">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          <span>注意事項 (系統使用須知)</span>
        </div>
        <p className="leading-relaxed">
          1. 本 APP 僅提供日本麻將娛樂與競技賽事之成績記錄、圖表分析與聯賽點數核算，嚴禁用於任何非法賭博行為。<br />
          2. 所有對局數據皆即時儲存於您的瀏覽器本地快照，隨時可進行備份與匯出。
        </p>
      </div>

      {/* 常見問題解答 (FAQ) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-extrabold text-slate-800 flex items-center space-x-2">
          <HelpCircle className="w-5 h-5 text-emerald-600" />
          <span>常見問題解答 (FAQ)</span>
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border border-slate-100 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                className="w-full text-left p-4 bg-slate-50/60 hover:bg-slate-100/60 font-bold text-sm text-slate-800 flex items-center justify-between transition-colors"
              >
                <span>{faq.q}</span>
                {openFaqIndex === idx ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {openFaqIndex === idx && (
                <div className="p-4 bg-white text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 聯繫我 (Contact Form) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-extrabold text-slate-800 flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-emerald-600" />
          <span>聯繫作者 / 意見回饋</span>
        </h2>

        {contactSubmitted ? (
          <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold text-center">
            感謝您的寶貴建議！我們的開發團隊會儘速處理並回覆至您的電子信箱。
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">功能建議或問題回報</label>
              <textarea
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                rows={3}
                placeholder="請輸入您的意見，例如新增自訂圖表或聯賽隊伍功能..."
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>送出聯繫訊息</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
