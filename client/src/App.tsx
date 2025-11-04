import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import GlobalHeader from "./components/GlobalHeader";
import LandingPage from "./pages/LandingPage";
import Intro from "./pages/Intro";
import FortuneApp from "./pages/FortuneApp";
import FortuneResult from "./pages/FortuneResult";
import FortuneHistory from "./pages/FortuneHistory";
import PaymentPage from "./pages/PaymentPage";
import LoginPage from "./pages/LoginPage";
import PremiumDashboard from "./pages/PremiumDashboard";
import { useEffect } from "react";
import { useUserStateStore } from "./store/userStateStore";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={LandingPage} />
      <Route path={"/intro"} component={Intro} />
      <Route path={"/app"} component={FortuneApp} />
      <Route path={"/result"} component={FortuneResult} />
      <Route path={"/history"} component={FortuneHistory} />
      <Route path={"/payment"} component={PaymentPage} />
      <Route path={"/login"} component={LoginPage} />
      <Route path={"/premium"} component={PremiumDashboard} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { loadState } = useUserStateStore();

  // アプリ起動時にlocalStorageから状態を復元
  useEffect(() => {
    loadState();
  }, [loadState]);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <GlobalHeader />
          <div className="pt-20">
            <Router />
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
