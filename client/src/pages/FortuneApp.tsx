import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { useFortuneStore } from '@/store/fortuneStore';
import { trpc } from '@/lib/trpc';

const ZODIACS = [
  '牡羊座', '牡牛座', '双子座', '蟹座',
  '獅子座', '乙女座', '天秤座', '蠍座',
  '射手座', '山羊座', '水瓶座', '魚座'
];

const COLORS = [
  '赤（情熱）', 'ピンク（やさしさ）', 'オレンジ（元気）', '黄（好奇心）',
  '黄緑（希望）', '緑（癒し）', '青緑（調和）', '水色（リセット）',
  '青（静けさ）', '紺（誠実）', '紫（想像力）', 'ラベンダー（柔軟）',
  '白（純粋）', '灰（休息）', '黒（自立）', '茶（温もり）',
  'ベージュ（自然体）', '金（誇り）', '銀（客観）', '赤紫（創造）',
  '黄土（安定）', 'ミント（希望）', 'ネイビー（内省）', 'コーラル（幸福感）'
];

const WEATHERS = ['晴れ', '快晴', '曇り', '雨', '豪雨', '雪'];
const INTENSITIES = ['10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%', '90%', '100%'];

export default function FortuneApp() {
  const [, navigate] = useLocation();
  const store = useFortuneStore();
  const [countdown, setCountdown] = useState('--:--:--');
  const [isLoading, setIsLoading] = useState(false);

  const { mutate: generateFortune } = trpc.fortune.generate.useMutation({
    onSuccess: (result: any) => {
      store.setResult({
        dateKey: result.dateKey,
        zodiac: result.zodiac,
        color: result.color,
        weather: result.weather,
        intensity: result.intensity,
        message: result.message,
        locked: result.locked,
      });
      setIsLoading(false);
      navigate('/result');
    },
    onError: () => {
      setIsLoading(false);
    }
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const jst = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
      const tomorrow = new Date(jst);
      tomorrow.setDate(jst.getDate() + (jst.getHours() >= 5 ? 1 : 0));
      tomorrow.setHours(5, 0, 0, 0);
      
      const diff = tomorrow.getTime() - jst.getTime();
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      
      setCountdown(`${h}:${m}:${s}`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleGenerate = () => {
    setIsLoading(true);
    generateFortune({
      dateKey: store.getTodayDateKey(),
      zodiac: store.currentInput.zodiac,
      color: store.currentInput.color,
      weather: store.currentInput.weather,
      intensity: store.currentInput.intensity,
    });
  };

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
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 flex items-center justify-center text-white font-bold">
              B
            </div>
            <div className="text-white">
              <div className="font-bold">ボヌールの占い</div>
              <div className="text-xs text-white/70">毎日5:00 JST更新</div>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate('/history')}
            className="text-white border-white/30 hover:bg-white/10"
          >
            履歴を見る
          </Button>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-lg">
            <div className="space-y-4">
              {/* Zodiac */}
              <div className="flex flex-col gap-2">
                <label className="font-bold text-gray-700 text-sm">星座</label>
                <select
                  value={store.currentInput.zodiac}
                  onChange={(e) => store.setInput({ ...store.currentInput, zodiac: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  <option value="" disabled>星座を選択</option>
                  {ZODIACS.map(z => <option key={z}>{z}</option>)}
                </select>
              </div>

              {/* Color */}
              <div className="flex flex-col gap-2">
                <label className="font-bold text-gray-700 text-sm">今の気分の色</label>
                <select
                  value={store.currentInput.color}
                  onChange={(e) => store.setInput({ ...store.currentInput, color: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  <option value="" disabled>色を選択</option>
                  {COLORS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              {/* Weather */}
              <div className="flex flex-col gap-2">
                <label className="font-bold text-gray-700 text-sm">天気</label>
                <select
                  value={store.currentInput.weather}
                  onChange={(e) => store.setInput({ ...store.currentInput, weather: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  <option value="" disabled>天気を選択</option>
                  {WEATHERS.map(w => <option key={w}>{w}</option>)}
                </select>
              </div>

              {/* Intensity */}
              <div className="flex flex-col gap-2">
                <label className="font-bold text-gray-700 text-sm">強さ</label>
                <select
                  value={store.currentInput.intensity}
                  onChange={(e) => store.setInput({ ...store.currentInput, intensity: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  <option value="" disabled>強さを選択</option>
                  {INTENSITIES.map(i => <option key={i}>{i}</option>)}
                </select>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full mt-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold rounded-lg hover:shadow-lg transition-all"
              >
                {isLoading ? '占い中...' : '占う →'}
              </Button>
            </div>
          </div>

          {/* Preview */}
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {store.currentInput.zodiac && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                    星座：{store.currentInput.zodiac}
                  </span>
                )}
                {store.currentInput.color && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
                    色：{store.currentInput.color}
                  </span>
                )}
                {store.currentInput.weather && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                    天気：{store.currentInput.weather}
                  </span>
                )}
                {store.currentInput.intensity && (
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs rounded-full font-medium">
                    強さ：{store.currentInput.intensity}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Countdown */}
        <div className="text-center mt-8 text-white/80 text-sm">
          次回更新まで：<span className="font-mono">{countdown}</span>
        </div>
      </div>
    </div>
  );
}
