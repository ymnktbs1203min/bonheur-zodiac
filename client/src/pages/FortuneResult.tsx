import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useFortuneStore } from '@/store/fortuneStore';
import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Share2, Copy, ArrowLeft, Check } from 'lucide-react';
import { shareToTwitter, shareToThreads, shareToInstagram, shareToLine, shareByEmail, copyToClipboard, generateShareText } from '@/lib/sns-share';

export default function FortuneResult() {
  const [, navigate] = useLocation();
  const store = useFortuneStore();
  const [result, setResult] = useState(store.currentResult);
  const [copied, setCopied] = useState(false);

  const { data: fortuneData, isLoading } = trpc.fortune.getByDate.useQuery(
    { dateKey: store.getTodayDateKey() },
    { enabled: !result }
  );

  useEffect(() => {
    if (fortuneData && !result) {
      setResult(fortuneData);
    }
  }, [fortuneData, result]);

  const handleCopy = async () => {
    if (result) {
      const text = generateShareText({
        zodiac: result.zodiac,
        color: result.color,
        weather: result.weather,
        intensity: result.intensity,
        message: result.message,
        dateKey: result.dateKey,
      });
      const success = await copyToClipboard(text);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleShare = (platform: 'twitter' | 'threads' | 'instagram' | 'line' | 'email') => {
    if (!result) return;

    const shareData = {
      zodiac: result.zodiac,
      color: result.color,
      weather: result.weather,
      intensity: result.intensity,
      message: result.message,
      dateKey: result.dateKey,
    };
    const pageUrl = window.location.href;

    switch (platform) {
      case 'twitter':
        shareToTwitter(shareData, pageUrl);
        break;
      case 'threads':
        shareToThreads(shareData, pageUrl);
        break;
      case 'instagram':
        shareToInstagram(shareData);
        break;
      case 'line':
        shareToLine(shareData, pageUrl);
        break;
      case 'email':
        shareByEmail(shareData, pageUrl);
        break;
    }
  };

  if (isLoading && !result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-900 to-purple-900">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>占い結果を読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-900 to-purple-900">
        <div className="text-white text-center">
          <p className="mb-4">占い結果が見つかりません</p>
          <Button onClick={() => navigate('/app')} className="bg-white text-blue-900">
            占い画面に戻る
          </Button>
        </div>
      </div>
    );
  }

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

      <div className="relative z-10 max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/app')}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            入力に戻る
          </Button>
          <div className="text-white text-center">
            <div className="font-bold">今日のボヌール</div>
            <div className="text-xs text-white/70">結果プレビュー</div>
          </div>
          <div className="w-10" />
        </div>

        {/* Result Card */}
        <div className="bg-white rounded-3xl p-8 shadow-2xl">
          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-6">
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
              星座：{result.zodiac}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
              色：{result.color}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
              天気：{result.weather}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
              強さ：{result.intensity}
            </span>
          </div>

          {/* Message */}
          <div className="text-gray-800 text-lg leading-relaxed mb-8 min-h-24 whitespace-pre-wrap">
            {result.message}
          </div>

          {/* Note */}
          <div className="text-xs text-gray-500 mb-6">
            ※ 本番では 5:00 JSTで1日1回の確定にします。
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <Button
                onClick={handleCopy}
                className="flex-1 bg-gray-200 text-gray-800 hover:bg-gray-300 transition-all"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    コピーしました
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    コピー
                  </>
                )}
              </Button>
              <Button
                onClick={() => handleShare('twitter')}
                className="flex-1 bg-blue-400 text-white hover:bg-blue-500 transition-all"
              >
                <Share2 className="w-4 h-4 mr-2" />
                X
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => handleShare('threads')}
                className="flex-1 bg-gray-800 text-white hover:bg-gray-900 transition-all"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Threads
              </Button>
              <Button
                onClick={() => handleShare('instagram')}
                className="flex-1 bg-pink-500 text-white hover:bg-pink-600 transition-all"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Instagram
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => handleShare('line')}
                className="flex-1 bg-green-500 text-white hover:bg-green-600 transition-all"
              >
                <Share2 className="w-4 h-4 mr-2" />
                LINE
              </Button>
              <Button
                onClick={() => handleShare('email')}
                className="flex-1 bg-purple-500 text-white hover:bg-purple-600 transition-all"
              >
                <Share2 className="w-4 h-4 mr-2" />
                メール
              </Button>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 text-center">
          <Button
            onClick={() => navigate('/history')}
            variant="outline"
            className="text-white border-white/30 hover:bg-white/10"
          >
            過去の占い結果を見る
          </Button>
        </div>
      </div>
    </div>
  );
}
