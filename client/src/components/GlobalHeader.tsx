import { useLocation } from 'wouter';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Home, Sparkles, Crown, LogOut, LogIn, User } from 'lucide-react';
import { useState } from 'react';
import { APP_LOGO, APP_TITLE } from '@/const';

export default function GlobalHeader() {
  const [, navigate] = useLocation();
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-slate-900/95 to-slate-900/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            {APP_LOGO && (
              <img src={APP_LOGO} alt={APP_TITLE} className="w-10 h-10 rounded-lg" />
            )}
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-white">{APP_TITLE}</h1>
              <p className="text-xs text-gray-400">毎日5:00 JST更新</p>
            </div>
          </button>

          {/* Navigation Menu */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
            >
              <Home className="w-5 h-5" />
              <span>ホーム</span>
            </button>
            <button
              onClick={() => navigate('/app')}
              className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
            >
              <Sparkles className="w-5 h-5" />
              <span>占う</span>
            </button>
            {isAuthenticated && (
              <button
                onClick={() => navigate('/premium')}
                className="flex items-center gap-2 text-amber-300 hover:text-amber-200 transition-colors"
              >
                <Crown className="w-5 h-5" />
                <span>プレミアム</span>
              </button>
            )}
          </nav>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            {loading ? (
              <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
            ) : isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <User className="w-5 h-5 text-white" />
                  <span className="text-white text-sm font-medium hidden sm:inline">
                    {user.name || 'ユーザー'}
                  </span>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-white/20 rounded-lg shadow-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-white font-medium text-sm">{user.name || 'ユーザー'}</p>
                      <p className="text-gray-400 text-xs">{user.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        navigate('/premium');
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      🌟 プレミアム
                    </button>
                    <button
                      onClick={() => {
                        navigate('/history');
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      📚 占い履歴
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-red-400 hover:bg-red-500/20 transition-colors text-sm border-t border-white/10"
                    >
                      <LogOut className="w-4 h-4 inline mr-2" />
                      ログアウト
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Button
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">ログイン</span>
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="md:hidden flex items-center justify-center gap-4 mt-4 pt-4 border-t border-white/10">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1 text-gray-300 hover:text-white transition-colors text-sm"
          >
            <Home className="w-4 h-4" />
            <span>ホーム</span>
          </button>
          <button
            onClick={() => navigate('/app')}
            className="flex items-center gap-1 text-gray-300 hover:text-white transition-colors text-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>占う</span>
          </button>
          {isAuthenticated && (
            <button
              onClick={() => navigate('/premium')}
              className="flex items-center gap-1 text-amber-300 hover:text-amber-200 transition-colors text-sm"
            >
              <Crown className="w-4 h-4" />
              <span>プレミアム</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
