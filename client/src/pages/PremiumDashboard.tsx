import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Crown, Sparkles, TrendingUp, Calendar, Lock, Unlock, ArrowRight } from 'lucide-react';
import { useUserStateStore } from '@/store/userStateStore';

interface PremiumFeature {
  icon: React.ReactNode;
  title: string;
  description: string;
  status: 'available' | 'coming_soon';
}

export default function PremiumDashboard() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, loading } = useAuth();
  const { state } = useUserStateStore();
  const [isPremium, setIsPremium] = useState(false);

  // 未認証ならログインページへ
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  // TODO: サーバーからサブスクリプション状態を取得
  useEffect(() => {
    // const subscription = await trpc.subscription.getStatus.query();
    // setIsPremium(subscription.plan === 'premium' && subscription.status === 'active');
    setIsPremium(state.subscription.plan === 'premium' && state.subscription.status === 'active');
  }, [state.subscription]);

  const premiumFeatures: PremiumFeature[] = [
    {
      icon: <Sparkles className="w-8 h-8 text-amber-400" />,
      title: '毎日最大5つの占い',
      description: '異なるパターンで複数回占える。無料版は1回のみ。',
      status: 'available',
    },
    {
      icon: <Calendar className="w-8 h-8 text-purple-400" />,
      title: '占い履歴の完全保存',
      description: 'すべての占い結果を保存して、いつでも確認・分析可能。',
      status: 'available',
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-blue-400" />,
      title: '詳細な運勢分析',
      description: '星座・色・天気・強さの組み合わせから深い分析を提供。',
      status: 'available',
    },
    {
      icon: <Lock className="w-8 h-8 text-pink-400" />,
      title: '専用SNS共有',
      description: 'すべての占い結果をInstagram、X、LINEで共有可能。',
      status: 'available',
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-green-400" />,
      title: '月間運勢レポート',
      description: '毎月の運勢トレンドを分析したレポートを配信。',
      status: 'coming_soon',
    },
    {
      icon: <Unlock className="w-8 h-8 text-yellow-400" />,
      title: 'AI占い師との相談',
      description: '占い結果について詳しく相談できる専用チャット。',
      status: 'coming_soon',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 pt-20 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin mx-auto mb-4" />
          <p>読み込み中...</p>
        </div>
      </div>
    );
  }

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
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <Crown className="w-10 h-10 text-amber-400" />
                プレミアムダッシュボード
              </h1>
              <p className="text-gray-300">
                {isPremium ? (
                  <>
                    🌟 プレミアム会員です。すべての機能をお楽しみください。
                  </>
                ) : (
                  <>
                    プレミアムプランにアップグレードして、さらに多くの占いを楽しみましょう。
                  </>
                )}
              </p>
            </div>
            {!isPremium && (
              <Button
                onClick={() => navigate('/payment')}
                className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-bold px-6 py-3 rounded-lg"
              >
                プレミアムに登録 <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </div>

        {/* Status Card */}
        {isPremium && (
          <div className="max-w-6xl mx-auto px-6 mb-8">
            <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 backdrop-blur-md rounded-2xl p-6 border border-amber-400/30">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white mb-2">ご利用中のプラン</h2>
                  <p className="text-amber-200">
                    月額 ¥250 | 次回更新日：{state.subscription.renewalDate ? new Date(state.subscription.renewalDate).toLocaleDateString('ja-JP') : '未設定'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-bold text-amber-300">プレミアム</p>
                  <p className="text-amber-200 text-sm">有効</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Features Grid */}
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h2 className="text-2xl font-bold text-white mb-6">プレミアム機能</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {premiumFeatures.map((feature, index) => (
              <div
                key={index}
                className={`rounded-2xl p-6 border backdrop-blur-md transition-all ${
                  feature.status === 'available'
                    ? 'bg-white/10 border-white/20 hover:border-white/40'
                    : 'bg-white/5 border-white/10 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  {feature.icon}
                  {feature.status === 'coming_soon' && (
                    <span className="text-xs font-bold text-gray-400 bg-gray-500/20 px-2 py-1 rounded">
                      近日公開
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-300 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h2 className="text-2xl font-bold text-white mb-6">クイックアクション</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Button
              onClick={() => navigate('/app')}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 rounded-lg"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              今すぐ占う
            </Button>
            <Button
              onClick={() => navigate('/history')}
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold py-4 rounded-lg"
            >
              <Calendar className="w-5 h-5 mr-2" />
              占い履歴
            </Button>
            <Button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-bold py-4 rounded-lg"
            >
              <TrendingUp className="w-5 h-5 mr-2" />
              ホームへ
            </Button>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h2 className="text-2xl font-bold text-white mb-6">よくある質問</h2>
          <div className="space-y-4">
            <div className="bg-white/5 backdrop-blur-md rounded-lg p-6 border border-white/20">
              <h3 className="text-white font-bold mb-2">プレミアムプランはいつでもキャンセルできますか？</h3>
              <p className="text-gray-300 text-sm">
                はい。いつでもキャンセル可能です。キャンセル後、その月の終了日まで利用できます。
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-lg p-6 border border-white/20">
              <h3 className="text-white font-bold mb-2">複数デバイスで利用できますか？</h3>
              <p className="text-gray-300 text-sm">
                はい。同じGoogleアカウントでログインすれば、複数デバイスで利用可能です。
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-lg p-6 border border-white/20">
              <h3 className="text-white font-bold mb-2">占い結果はいつリセットされますか？</h3>
              <p className="text-gray-300 text-sm">
                毎日5:00 JSTに新しい占い結果が生成されます。前日の結果は履歴に保存されます。
              </p>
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
