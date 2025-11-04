import { create } from 'zustand';

export interface FortuneInput {
  zodiac: string;
  color: string;
  weather: string;
  intensity: string;
}

export interface FortuneResult {
  id?: number;
  dateKey: string;
  zodiac: string;
  color: string;
  weather: string;
  intensity: string;
  message: string;
  seed?: string | null;
  locked: number;
  createdAt?: Date;
}

interface FortuneStore {
  currentInput: FortuneInput;
  currentResult: FortuneResult | null;
  setInput: (input: FortuneInput) => void;
  setResult: (result: FortuneResult) => void;
  clearResult: () => void;
  getTodayDateKey: () => string;
}

export const useFortuneStore = create<FortuneStore>((set) => ({
  currentInput: {
    zodiac: '牡羊座',
    color: '赤（情熱）',
    weather: '晴れ',
    intensity: '100%',
  },
  currentResult: null,

  setInput: (input) => set({ currentInput: input }),
  setResult: (result) => set({ currentResult: result }),
  clearResult: () => set({ currentResult: null }),

  getTodayDateKey: () => {
    const now = new Date();
    const jst = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
    
    // 5:00 JST未満の場合は前日扱い
    if (jst.getHours() < 5) {
      jst.setDate(jst.getDate() - 1);
    }

    const year = jst.getFullYear();
    const month = String(jst.getMonth() + 1).padStart(2, '0');
    const date = String(jst.getDate()).padStart(2, '0');
    return `${year}-${month}-${date}`;
  },
}));
