import React, { useState, useEffect } from 'react';
import { Lock, X, Eye, EyeOff, ShieldAlert } from 'lucide-react';

interface PasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setShowPassword(false);
      setError(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '0406') {
      setError(false);
      setPassword('');
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden transform transition-all animate-in zoom-in-95 duration-150 p-6 space-y-5">
        {/* Modal Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-amber-100/80 rounded-2xl flex items-center justify-center text-amber-600 shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg leading-tight">解鎖編輯模式</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                輸入密碼即可進行戰績登入、新增與刪除操作
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full p-1.5 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100" />

        {/* Warning / Info Banner */}
        <div className="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-3.5 flex items-start space-x-2.5 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            目前系統處於{' '}
            <span className="font-bold underline decoration-amber-500/80 underline-offset-2">
              檢視觀看模式
            </span>
            。請輸入解鎖密碼以開啟戰績與資料編輯權限。
          </p>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800">
              請輸入編輯密碼
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="請輸入解鎖密碼..."
                autoFocus
                className={`w-full pl-4 pr-11 py-2.5 rounded-2xl border-2 text-slate-800 text-sm focus:outline-hidden transition-all placeholder:text-slate-400 ${
                  error
                    ? 'border-rose-400 focus:ring-2 focus:ring-rose-100 bg-rose-50/20'
                    : 'border-emerald-500 focus:ring-2 focus:ring-emerald-100 bg-white'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <p className="text-xs font-semibold text-rose-600 mt-1 animate-in fade-in">
                密碼錯誤，請重新輸入
              </p>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center space-x-1.5 transition-all cursor-pointer active:scale-98"
            >
              <Lock className="w-4 h-4" />
              <span>確認解鎖</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
