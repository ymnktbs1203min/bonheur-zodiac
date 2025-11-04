import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { ArrowLeft } from 'lucide-react';

export default function FortuneHistory() {
  const [, navigate] = useLocation();
  const { data: history, isLoading } = trpc.fortune.getHistory.useQuery({ limit: 30 });

  return (
    <div
      className="min-h-screen w-full py-12 px-4"
      style={{
        backgroundImage: 'url(/bg-stars.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-black/25" />

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/app')}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            戻る
          </Button>
          <h1 className="text-2xl font-bold text-white">過去の占い結果</h1>
          <div className="w-10" /> {/* Spacer */}
        </div>

        {/* History List */}
        {isLoading ? (
          <div className="text-white text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>履歴を読み込み中...</p>
          </div>
        ) : !history || history.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center">
            <p className="text-gray-600 mb-4">まだ占い結果がありません</p>
            <Button onClick={() => navigate('/app')} className="bg-blue-500 text-white">
              占いを始める
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {history.map((fortune) => (
              <div key={fortune.id} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">{fortune.dateKey}</div>
                    <div className="font-bold text-gray-800">{fortune.zodiac}</div>
                  </div>
                  {fortune.locked === 1 && (
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">
                      確定結果
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                    {fortune.color}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                    {fortune.weather}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                    {fortune.intensity}
                  </span>
                </div>

                <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">
                  {fortune.message}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-8 text-center">
          <Button
            onClick={() => navigate('/app')}
            className="bg-white text-blue-900 hover:bg-gray-100"
          >
            占い画面に戻る
          </Button>
        </div>
      </div>
    </div>
  );
}
