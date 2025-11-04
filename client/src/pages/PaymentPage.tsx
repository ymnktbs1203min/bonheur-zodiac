import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { CreditCard, QrCode, ArrowLeft, Loader2 } from 'lucide-react';

export default function PaymentPage() {
  const [, navigate] = useLocation();
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'qr_code' | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handlePayment = async (method: 'credit_card' | 'qr_code') => {
    setIsLoading(true);
    try {
      // TODO: 実装予定
      // - Stripe決済フロー（クレジットカード）
      // - QRコード決済フロー（PayPay/LINE Pay）
      console.log(`Processing ${method} payment...`);
      
      // 仮の処理
      setTimeout(() => {
        alert(`${method === 'credit_card' ? 'クレジットカード' : 'QRコード'}決済ページへ遷移します`);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Payment error:', error);
      setIsLoading(false);
    }
  };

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
        {/* Header */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            戻る
          </button>

          <h1 className="text-4xl font-bold text-white mb-2">プレミアムプランへアップグレード</h1>
          <p className="text-xl text-gray-300 mb-8">月額¥250で複数パターンの占いが楽しめます</p>
        </div>

        {/* Payment Methods */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Credit Card Payment */}
            <div
              onClick={() => setPaymentMethod('credit_card')}
              className={`bg-white/10 backdrop-blur-md rounded-2xl p-8 border-2 cursor-pointer transition-all ${
                paymentMethod === 'credit_card'
                  ? 'border-blue-400 bg-blue-500/10'
                  : 'border-white/20 hover:border-white/40'
              }`}
            >
              <div className="flex items-center justify-center w-16 h-16 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 mb-6 mx-auto">
                <CreditCard className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white text-center mb-4">クレジットカード決済</h2>
              <p className="text-gray-300 text-center mb-6">
                Visa、Mastercard、American Expressに対応しています。安全で迅速な決済が可能です。
              </p>
              <Button
                onClick={() => handlePayment('credit_card')}
                disabled={isLoading}
                className={`w-full py-3 font-bold rounded-lg transition-all ${
                  paymentMethod === 'credit_card'
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {isLoading && paymentMethod === 'credit_card' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin inline" />
                    処理中...
                  </>
                ) : (
                  'クレジットカードで支払う'
                )}
              </Button>
            </div>

            {/* QR Code Payment */}
            <div
              onClick={() => setPaymentMethod('qr_code')}
              className={`bg-white/10 backdrop-blur-md rounded-2xl p-8 border-2 cursor-pointer transition-all ${
                paymentMethod === 'qr_code'
                  ? 'border-purple-400 bg-purple-500/10'
                  : 'border-white/20 hover:border-white/40'
              }`}
            >
              <div className="flex items-center justify-center w-16 h-16 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 mb-6 mx-auto">
                <QrCode className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white text-center mb-4">QRコード決済</h2>
              <p className="text-gray-300 text-center mb-6">
                PayPay、LINE Payに対応しています。スマートフォンで簡単に決済できます。
              </p>
              <Button
                onClick={() => handlePayment('qr_code')}
                disabled={isLoading}
                className={`w-full py-3 font-bold rounded-lg transition-all ${
                  paymentMethod === 'qr_code'
                    ? 'bg-purple-500 text-white hover:bg-purple-600'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {isLoading && paymentMethod === 'qr_code' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin inline" />
                    処理中...
                  </>
                ) : (
                  'QRコードで支払う'
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Price Info */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-8 border border-white/20">
            <h3 className="text-2xl font-bold text-white mb-6">プレミアムプランの特典</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-400/20 flex items-center justify-center mt-1">
                  <span className="text-green-400 font-bold text-sm">✓</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">毎日最大5つの占い</h4>
                  <p className="text-gray-400 text-sm">異なるパターンで複数回占えます</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-400/20 flex items-center justify-center mt-1">
                  <span className="text-green-400 font-bold text-sm">✓</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">複数パターン履歴</h4>
                  <p className="text-gray-400 text-sm">すべての占い結果を保存・閲覧可能</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-400/20 flex items-center justify-center mt-1">
                  <span className="text-green-400 font-bold text-sm">✓</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">詳細な占い分析</h4>
                  <p className="text-gray-400 text-sm">より詳しい運勢分析を提供</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-400/20 flex items-center justify-center mt-1">
                  <span className="text-green-400 font-bold text-sm">✓</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">SNS共有機能</h4>
                  <p className="text-gray-400 text-sm">すべての占い結果をシェア可能</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-white/20">
              <div className="text-center">
                <p className="text-gray-400 mb-2">月額</p>
                <p className="text-5xl font-bold text-white mb-2">¥250</p>
                <p className="text-gray-400">いつでもキャンセル可能</p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h3 className="text-2xl font-bold text-white mb-6">よくある質問</h3>
          <div className="space-y-4">
            <div className="bg-white/5 backdrop-blur-md rounded-lg p-6 border border-white/20">
              <h4 className="text-white font-bold mb-2">いつでもキャンセルできますか？</h4>
              <p className="text-gray-300">はい、いつでもキャンセル可能です。キャンセル後、その月の終了日まで利用できます。</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-lg p-6 border border-white/20">
              <h4 className="text-white font-bold mb-2">決済は安全ですか？</h4>
              <p className="text-gray-300">Stripeを使用した安全な決済システムを採用しています。クレジットカード情報は直接保存されません。</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-lg p-6 border border-white/20">
              <h4 className="text-white font-bold mb-2">返金はできますか？</h4>
              <p className="text-gray-300">返金については、決済から30日以内にサポートにお問い合わせください。</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-white/10 py-8 px-6 text-center text-gray-400 mt-8">
          <p>© 2025 Bonheur Zodiac. Powered by Manus AI.</p>
        </footer>
      </div>
    </div>
  );
}
