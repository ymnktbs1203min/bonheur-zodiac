import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useUserStateStore } from '@/store/userStateStore';
import { getLoginUrl } from '@/const';

export default function LoginPage() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, loading } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const { setAuth, setSubscription } = useUserStateStore();

  // ログイン済みならリダイレクト
  useEffect(() => {
    if (isAuthenticated && user) {
      // ユーザー状態を更新
      setAuth({
        isAuthenticated: true,
        userId: user.id,
        email: user.email || undefined,
        name: user.name || undefined,
      });

      // TODO: サーバーからサブスクリプション情報を取得
      // const subscription = await trpc.subscription.getStatus.query();
      // setSubscription(subscription);

      // プレミアムページへ遷移
      navigate('/premium');
    }
  }, [isAuthenticated, user, setAuth, setSubscription, navigate]);

  const handleGoogleLogin = async () => {
    setIsProcessing(true);
    try {
      // Manus OAuthのログインURLにリダイレクト
      const loginUrl = getLoginUrl();
      window.location.href = loginUrl;
    } catch (error) {
      console.error('Login error:', error);
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 pt-20">
      {/* Background stars effect */}
      <div
        className="fixed inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: 'url(/bg-stars.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="max-w-md mx-auto px-6 py-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            戻る
          </button>
        </div>

        {/* Login Container */}
        <div className="max-w-md mx-auto px-6 py-12">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
            <h1 className="text-3xl font-bold text-white mb-2 text-center">ログイン</h1>
            <p className="text-gray-300 text-center mb-8">
              Googleアカウントでログインして、プレミアム機能を利用しましょう
            </p>

            {/* Login Options */}
            <div className="space-y-4">
              {/* Google Login */}
              <Button
                onClick={handleGoogleLogin}
                disabled={isProcessing || loading}
                className="w-full py-3 bg-white text-slate-900 hover:bg-gray-100 font-bold rounded-lg transition-all flex items-center justify-center gap-3"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    処理中...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Googleでログイン
                  </>
                )}
              </Button>
            </div>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="flex-1 h-px bg-white/20" />
              <span className="text-gray-400 text-sm">または</span>
              <div className="flex-1 h-px bg-white/20" />
            </div>

            {/* Info */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <p className="text-blue-200 text-sm">
                <strong>初回ログイン時：</strong> Googleアカウントで登録され、自動的にプレミアム登録画面へ進みます。
              </p>
            </div>
          </div>

          {/* Benefits */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">ログインのメリット</h2>
            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur-md rounded-lg p-4 border border-white/10">
                <h3 className="text-white font-bold mb-2">🌟 占い履歴を保存</h3>
                <p className="text-gray-300 text-sm">すべての占い結果を保存して、いつでも確認できます</p>
              </div>
              <div className="bg-white/5 backdrop-blur-md rounded-lg p-4 border border-white/10">
                <h3 className="text-white font-bold mb-2">👑 プレミアム機能</h3>
                <p className="text-gray-300 text-sm">毎日最大5つのパターンで占える、詳細分析が可能</p>
              </div>
              <div className="bg-white/5 backdrop-blur-md rounded-lg p-4 border border-white/10">
                <h3 className="text-white font-bold mb-2">🔒 安全な決済</h3>
                <p className="text-gray-300 text-sm">Stripeを使用した安全で信頼できる決済システム</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-white/10 py-8 px-6 text-center text-gray-400 mt-12">
          <p>© 2025 Bonheur Zodiac. Powered by Manus AI.</p>
        </footer>
      </div>
    </div>
  );
}
