import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

export default function Intro() {
  const [, navigate] = useLocation();
  const [countdown, setCountdown] = useState('--:--:--');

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

  return (
    <div
      className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden"
      style={{
        backgroundImage: 'url(/bg-stars.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        animation: 'zoom-slow 28s ease-in-out infinite alternate',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-black/25 z-0" />

      {/* Content */}
      <div className="relative z-10 max-w-2xl px-4 text-center">
        <h1 className="text-6xl md:text-7xl font-bold text-white mb-4 tracking-wider">
          Bonheur Zodiac
        </h1>
        <p className="text-lg md:text-xl text-white/92 mb-8">
          12星座 × 今の気分の色 × 今の天気で"今日のボヌール"を調合する占い。毎朝5:00 JST更新。
        </p>
        <Button
          onClick={() => navigate('/app')}
          className="px-6 py-3 text-lg font-bold rounded-full bg-white/8 hover:bg-white/16 border border-white/30 backdrop-blur-sm transition-all"
        >
          入る →
        </Button>
      </div>

      {/* Scroll Cue */}
      <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center gap-1.5 text-white/80 text-xs tracking-widest z-10">
        <div className="w-0.5 h-3.5 bg-white rounded animate-pulse" />
        <span>SCROLL</span>
      </div>

      <style>{`
        @keyframes zoom-slow {
          from { transform: scale(1); }
          to { transform: scale(1.05); }
        }
      `}</style>
    </div>
  );
}
