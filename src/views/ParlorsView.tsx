import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { MahjongParlor } from '../types';
import { MapPin, Star, Phone, ShieldCheck, Tag } from 'lucide-react';

interface ParlorsViewProps {
  parlors: MahjongParlor[];
  onNavigate: (view: string) => void;
}

export const ParlorsView: React.FC<ParlorsViewProps> = ({ parlors, onNavigate }) => {
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const allTags = Array.from(new Set(parlors.flatMap((p) => p.tags)));

  const filteredParlors = parlors.filter((p) => {
    if (selectedTag === 'all') return true;
    return p.tags.includes(selectedTag);
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '其他', view: 'home' }, { label: '新手友善雀莊' }]}
        onNavigate={onNavigate}
        title="新手友善雀莊指南"
      />

      <div className="p-4 bg-emerald-50 border border-emerald-200/80 rounded-2xl flex items-center space-x-3 text-xs text-emerald-900 font-medium">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
        <span>嚴選提供全自動麻將桌、禁菸環境與初學者友善指導特約雀莊，安心體驗日麻樂趣！</span>
      </div>

      {/* Tag Filter Pills */}
      <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedTag('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            selectedTag === 'all'
              ? 'bg-emerald-600 text-white shadow-2xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          全部雀莊 ({parlors.length})
        </button>
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(tag)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
              selectedTag === tag
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Parlor List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredParlors.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:border-emerald-300 transition-all flex flex-col justify-between"
          >
            <div>
              {p.imageUrl && (
                <div className="h-40 w-full overflow-hidden relative">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-black text-amber-600 flex items-center space-x-1 shadow-2xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{p.rating}</span>
                  </div>
                </div>
              )}

              <div className="p-5 space-y-3">
                <div className="space-y-1">
                  <span className="text-2xs font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {p.city}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-800">{p.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{p.address}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {p.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-2xs font-semibold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl text-xs text-slate-600 space-y-0.5 border border-slate-100">
                  <span className="font-bold text-slate-800 block">計費說明：</span>
                  <span>{p.priceInfo}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700">
                新手友善指數：{'★'.repeat(p.beginnerFriendlyScore)}
              </span>
              <button
                onClick={() => alert(`已開啟 ${p.name} 的導航與預約專線！`)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                線上預約桌位
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
