import React, { useState } from 'react';
import {
  ChevronDown,
  PlusCircle,
  Home,
  BarChart2,
  Calendar,
  Award,
  BookOpen,
  Users,
  Settings,
  HelpCircle,
  Sparkles,
  MapPin,
  DollarSign,
  Menu,
  X,
  Layers,
  Lock,
  Unlock,
} from 'lucide-react';

interface HeaderProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onOpenRecordModal: () => void;
  isEditMode: boolean;
  onToggleEditMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  onOpenRecordModal,
  isEditMode,
  onToggleEditMode,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statsDropdownOpen, setStatsDropdownOpen] = useState(false);
  const [leagueDropdownOpen, setLeagueDropdownOpen] = useState(false);
  const [ruleDropdownOpen, setRuleDropdownOpen] = useState(false);
  const [otherDropdownOpen, setOtherDropdownOpen] = useState(false);

  const closeAllDropdowns = () => {
    setStatsDropdownOpen(false);
    setLeagueDropdownOpen(false);
    setRuleDropdownOpen(false);
    setOtherDropdownOpen(false);
  };

  const navigateTo = (view: string) => {
    setCurrentView(view);
    closeAllDropdowns();
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigateTo('home')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white font-black text-xl shadow-sm border border-emerald-400">
              雀
            </div>
            <div>
              <span className="text-xl font-extrabold text-slate-800 tracking-tight">M-T</span>
              <span className="text-xs ml-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">日本麻將</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 font-medium text-sm text-slate-700">
            {/* 1. 首頁 */}
            <button
              id="nav-home-btn"
              onClick={() => navigateTo('home')}
              className={`px-3 py-2 rounded-lg flex items-center space-x-1.5 transition-colors ${
                currentView === 'home' || currentView === 'overall'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'hover:bg-slate-100 text-slate-600'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>首頁</span>
            </button>

            {/* 2. 對局成績 (Dropdown) */}
            <div className="relative">
              <button
                id="nav-stats-dropdown-btn"
                onClick={() => {
                  closeAllDropdowns();
                  setStatsDropdownOpen(!statsDropdownOpen);
                }}
                className={`px-3 py-2 rounded-lg flex items-center space-x-1 transition-colors ${
                  ['monthly', 'yearly', 'score_sheets', 'match_list', 'overall'].includes(currentView)
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                <span>對局成績</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
              </button>

              {statsDropdownOpen && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <button
                    id="nav-overall-btn"
                    onClick={() => navigateTo('overall')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <BarChart2 className="w-4 h-4 text-emerald-600" />
                    <span>整體對局結果</span>
                  </button>
                  <button
                    id="nav-monthly-btn"
                    onClick={() => navigateTo('monthly')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <span>月間成績</span>
                  </button>
                  <button
                    id="nav-yearly-btn"
                    onClick={() => navigateTo('yearly')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <Award className="w-4 h-4 text-emerald-600" />
                    <span>年度成績</span>
                  </button>
                  <button
                    id="nav-scoresheets-btn"
                    onClick={() => navigateTo('score_sheets')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    <span>成績表一覧</span>
                  </button>
                  <button
                    id="nav-matchlist-btn"
                    onClick={() => navigateTo('match_list')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <Layers className="w-4 h-4 text-emerald-600" />
                    <span>對局一覽</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. リーグ戦 */}
            <div className="relative">
              <button
                id="nav-league-dropdown-btn"
                onClick={() => {
                  closeAllDropdowns();
                  setLeagueDropdownOpen(!leagueDropdownOpen);
                }}
                className={`px-3 py-2 rounded-lg flex items-center space-x-1 transition-colors ${
                  ['league_create', 'league_list'].includes(currentView)
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>リーグ戦 (聯賽)</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
              </button>

              {leagueDropdownOpen && (
                <div className="absolute top-full left-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50">
                  <button
                    id="nav-league-create-btn"
                    onClick={() => navigateTo('league_create')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm"
                  >
                    リーグ作成 (建立聯賽)
                  </button>
                  <button
                    id="nav-league-list-btn"
                    onClick={() => navigateTo('league_list')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm"
                  >
                    聯賽一覽與戰績
                  </button>
                </div>
              )}
            </div>

            {/* 4. リーグ ルール */}
            <div className="relative">
              <button
                id="nav-rules-dropdown-btn"
                onClick={() => {
                  closeAllDropdowns();
                  setRuleDropdownOpen(!ruleDropdownOpen);
                }}
                className={`px-3 py-2 rounded-lg flex items-center space-x-1 transition-colors ${
                  ['rule_register', 'rule_list'].includes(currentView)
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>競賽規則</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
              </button>

              {ruleDropdownOpen && (
                <div className="absolute top-full left-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50">
                  <button
                    id="nav-rule-register-btn"
                    onClick={() => navigateTo('rule_register')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm"
                  >
                    ルール登録 (登錄規則)
                  </button>
                  <button
                    id="nav-rule-list-btn"
                    onClick={() => navigateTo('rule_list')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm"
                  >
                    ルール一覧 (規則一覽)
                  </button>
                </div>
              )}
            </div>

            {/* 5. 其他 */}
            <div className="relative">
              <button
                id="nav-others-dropdown-btn"
                onClick={() => {
                  closeAllDropdowns();
                  setOtherDropdownOpen(!otherDropdownOpen);
                }}
                className={`px-3 py-2 rounded-lg flex items-center space-x-1 transition-colors ${
                  ['players', 'milestones', 'parlors', 'pricing', 'contact'].includes(currentView)
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>其他功能</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
              </button>

              {otherDropdownOpen && (
                <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50">
                  <button
                    id="nav-players-btn"
                    onClick={() => navigateTo('players')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <Users className="w-4 h-4 text-emerald-600" />
                    <span>選手 / 球員管理</span>
                  </button>
                  <button
                    id="nav-milestone-btn"
                    onClick={() => navigateTo('milestones')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>里程碑與抽獎</span>
                  </button>
                  <button
                    id="nav-parlor-btn"
                    onClick={() => navigateTo('parlors')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>新手友善雀莊</span>
                  </button>
                  <button
                    id="nav-pricing-btn"
                    onClick={() => navigateTo('pricing')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    <span>收費模式</span>
                  </button>
                  <button
                    id="nav-contact-btn"
                    onClick={() => navigateTo('contact')}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-sm flex items-center space-x-2"
                  >
                    <HelpCircle className="w-4 h-4 text-emerald-600" />
                    <span>常見問題與聯繫</span>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Action Button: 模式切換與紀錄對局 */}
          <div className="flex items-center space-x-2">
            <button
              id="toggle-edit-mode-btn"
              onClick={onToggleEditMode}
              className={`font-semibold text-xs px-3.5 py-1.5 rounded-full border flex items-center space-x-1.5 transition-all cursor-pointer shadow-2xs ${
                isEditMode
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                  : 'bg-amber-50/90 border-amber-300 text-amber-900 hover:bg-amber-100/90'
              }`}
            >
              {isEditMode ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">編輯模式</span>
                  <span className="sm:hidden">編輯</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  <span className="hidden sm:inline">檢視模式</span>
                  <span className="sm:hidden">檢視</span>
                </>
              )}
            </button>

            <button
              id="record-match-header-btn"
              onClick={onOpenRecordModal}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm px-3.5 py-2 rounded-xl shadow-xs flex items-center space-x-1.5 transition-all transform active:scale-95 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">對局成績登入</span>
              <span className="sm:hidden">記分</span>
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-2 pb-4 space-y-2">
          <div className="font-semibold text-xs text-slate-400 px-2 pt-1 uppercase">選單頁面</div>
          <button
            onClick={() => navigateTo('home')}
            className="w-full text-left px-3 py-2 text-slate-700 font-medium rounded-lg hover:bg-emerald-50 hover:text-emerald-700 flex items-center space-x-2"
          >
            <Home className="w-4 h-4 text-emerald-600" />
            <span>首頁 (整體結果)</span>
          </button>
          <div className="border-t border-slate-100 my-1"></div>
          <div className="font-semibold text-xs text-slate-400 px-2 pt-1 uppercase">對局成績</div>
          <button
            onClick={() => navigateTo('overall')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            整體對局結果
          </button>
          <button
            onClick={() => navigateTo('monthly')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            月間成績 (月度業績)
          </button>
          <button
            onClick={() => navigateTo('yearly')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            年間成績 (年度對局)
          </button>
          <button
            onClick={() => navigateTo('score_sheets')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            成績表一覧 (歷史戰記)
          </button>
          <button
            onClick={() => navigateTo('match_list')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            對局一覽 (單場分數)
          </button>

          <div className="border-t border-slate-100 my-1"></div>
          <div className="font-semibold text-xs text-slate-400 px-2 pt-1 uppercase">聯賽與規則</div>
          <button
            onClick={() => navigateTo('league_create')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            リーグ作成 (建立聯賽)
          </button>
          <button
            onClick={() => navigateTo('rule_register')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            ルール登録 (規則設定)
          </button>
          <button
            onClick={() => navigateTo('rule_list')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            ルール一覧 (規則列表)
          </button>

          <div className="border-t border-slate-100 my-1"></div>
          <div className="font-semibold text-xs text-slate-400 px-2 pt-1 uppercase">其他設定</div>
          <button
            onClick={() => navigateTo('players')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            球員 / 選手管理
          </button>
          <button
            onClick={() => navigateTo('parlors')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            新手友善雀莊
          </button>
          <button
            onClick={() => navigateTo('pricing')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            收費模式
          </button>
          <button
            onClick={() => navigateTo('contact')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-emerald-50 rounded-lg pl-7"
          >
            常見問題 & 聯絡支援
          </button>
        </div>
      )}
    </header>
  );
};
