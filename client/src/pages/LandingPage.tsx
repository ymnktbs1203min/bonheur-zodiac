import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Check, Star, Zap, Heart } from 'lucide-react';

export default function LandingPage() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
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
        {/* Navigation */}
        <nav className="flex justify-between items-center px-6 py-4 max-w-6xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-sm">
              B
            </div>
            <span className="text-white font-bold">ボヌールの占い</span>
          </div>
          <Button
            onClick={() => navigate('/app')}
            className="bg-white text-purple-900 hover:bg-gray-100 font-bold"
          >
            占いを始める
          </Button>
        </nav>

        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-6 py-20 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            12星座 × 色 × 天気で<br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              今日のボヌール
            </span>
            を占う
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            星座、気分の色、天気、強さの4つの要素を組み合わせて、あなたの「今日の幸せ」を発見しましょう。毎朝5:00 JSTに新しい占い結果が更新されます。
          </p>
          <Button
            onClick={() => navigate('/app')}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-3 text-lg font-bold rounded-lg hover:shadow-lg transition-all"
          >
            無料で占いを始める →
          </Button>
        </section>

        {/* Features Section */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-bold text-white text-center mb-12">主な特徴</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:border-white/40 transition-all">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 mb-4">
                <Star className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">AI生成の占い</h3>
              <p className="text-gray-300">
                Google Gemini APIを使用した高度なAI占い。毎回異なる、あなたのための占い結果が生成されます。
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:border-white/40 transition-all">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">複数パターン対応</h3>
              <p className="text-gray-300">
                有料プランで、同じ日に複数の異なるパターンで占うことができます。様々な視点から運勢を知ることができます。
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:border-white/40 transition-all">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-pink-400 to-pink-600 mb-4">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">SNS共有</h3>
              <p className="text-gray-300">
                占い結果をX、Threads、Instagram、LINE、メールで簡単にシェア。友人や家族と運勢を共有できます。
              </p>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-bold text-white text-center mb-12">シンプルな料金体系</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-8 border border-white/20">
              <h3 className="text-2xl font-bold text-white mb-2">無料プラン</h3>
              <p className="text-gray-400 mb-6">毎日1つの占い結果</p>
              <div className="text-3xl font-bold text-white mb-6">
                ¥0<span className="text-lg text-gray-400">/月</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-green-400" />
                  毎日1つの占い結果
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-green-400" />
                  占い履歴の閲覧
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <Check className="w-5 h-5 text-green-400" />
                  SNS共有機能
                </li>
                <li className="flex items-center gap-3 text-gray-400">
                  <span className="w-5 h-5 text-gray-600">✕</span>
                  複数パターンの占い
                </li>
              </ul>
              <Button
                onClick={() => navigate('/app')}
                className="w-full bg-white/20 text-white hover:bg-white/30 border border-white/30"
              >
                無料で始める
              </Button>
            </div>

            {/* Premium Plan */}
            <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-md rounded-2xl p-8 border border-blue-400/50 relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-gradient-to-r from-blue-400 to-purple-400 text-white px-3 py-1 rounded-full text-sm font-bold">
                おすすめ
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">プレミアムプラン</h3>
              <p className="text-gray-300 mb-6">毎日最大5つの占い結果</p>
              <div className="text-3xl font-bold text-white mb-6">
                ¥250<span className="text-lg text-gray-400">/月</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-200">
                  <Check className="w-5 h-5 text-blue-400" />
                  毎日最大5つの占い結果
                </li>
                <li className="flex items-center gap-3 text-gray-200">
                  <Check className="w-5 h-5 text-blue-400" />
                  複数パターンの占い履歴
                </li>
                <li className="flex items-center gap-3 text-gray-200">
                  <Check className="w-5 h-5 text-blue-400" />
                  SNS共有機能
                </li>
                <li className="flex items-center gap-3 text-gray-200">
                  <Check className="w-5 h-5 text-blue-400" />
                  詳細な占い分析
                </li>
              </ul>
              <Button
                onClick={() => navigate('/app')}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg transition-all font-bold"
              >
                プレミアムを開始 →
              </Button>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-4xl mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">今日のボヌールを発見しましょう</h2>
          <p className="text-xl text-gray-300 mb-8">
            毎朝5:00 JSTに新しい占い結果が更新されます。<br />
            星座、色、天気、強さで、あなただけの占いを体験してください。
          </p>
          <Button
            onClick={() => navigate('/app')}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-3 text-lg font-bold rounded-lg hover:shadow-lg transition-all"
          >
            占いを始める →
          </Button>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 py-8 px-6 text-center text-gray-400">
          <p>© 2025 Bonheur Zodiac. Powered by Manus AI.</p>
        </footer>
      </div>
    </div>
  );
}
