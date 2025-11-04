import { create } from 'zustand';

export interface UserState {
  // 認証情報
  auth: {
    isAuthenticated: boolean;
    userId?: number;
    email?: string;
    name?: string;
    googleId?: string;
    idToken?: string;
  };
  // サブスクリプション情報
  subscription: {
    plan: 'free' | 'premium';
    status: 'active' | 'inactive' | 'canceled' | 'past_due';
    renewalDate?: Date;
    stripeCustomerId?: string;
  };
  // ページ遷移状態
  currentRoute: string;
}

interface UserStateStore {
  state: UserState;
  setAuth: (auth: Partial<UserState['auth']>) => void;
  setSubscription: (subscription: Partial<UserState['subscription']>) => void;
  setRoute: (route: string) => void;
  loadState: () => void;
  syncState: () => void;
  reset: () => void;
}

const defaultState: UserState = {
  auth: {
    isAuthenticated: false,
  },
  subscription: {
    plan: 'free',
    status: 'inactive',
  },
  currentRoute: '/',
};

export const useUserStateStore = create<UserStateStore>((set, get) => ({
  state: defaultState,

  setAuth: (auth) =>
    set((state) => {
      const newState = {
        ...state,
        state: {
          ...state.state,
          auth: { ...state.state.auth, ...auth },
        },
      };
      // localStorageに同期
      localStorage.setItem('userState', JSON.stringify(newState.state));
      return newState;
    }),

  setSubscription: (subscription) =>
    set((state) => {
      const newState = {
        ...state,
        state: {
          ...state.state,
          subscription: { ...state.state.subscription, ...subscription },
        },
      };
      // localStorageに同期
      localStorage.setItem('userState', JSON.stringify(newState.state));
      return newState;
    }),

  setRoute: (route) =>
    set((state) => ({
      ...state,
      state: { ...state.state, currentRoute: route },
    })),

  loadState: () => {
    const savedState = localStorage.getItem('userState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        set({ state: parsed });
      } catch (error) {
        console.error('Failed to load user state:', error);
      }
    }
  },

  syncState: () => {
    const state = get().state;
    localStorage.setItem('userState', JSON.stringify(state));
  },

  reset: () => {
    set({ state: defaultState });
    localStorage.removeItem('userState');
  },
}));
