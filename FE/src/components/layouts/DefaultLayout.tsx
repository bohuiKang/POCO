import { Outlet, useLocation } from "react-router-dom";
import AppHeader from "@/components/common/AppHeader";
import BottomNav from "@/components/common/BottomNav";
import { PATHS } from "@/router/paths";

export default function DefaultLayout() {
  const location = useLocation();
  
  // Only show BottomNav on main dashboard tabs
  const mainTabs = [PATHS.HOME, PATHS.REPORT, PATHS.INVEST, PATHS.MY];
  const isMainTab = mainTabs.includes(location.pathname as any);

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto flex min-h-screen w-full max-w-screen-sm flex-col bg-background shadow-sm relative">
        <AppHeader />
        <main className={`flex-1 w-full ${isMainTab ? 'pb-24' : 'pb-0'}`}>
          <Outlet />
        </main>
        {isMainTab && <BottomNav />}
      </div>
    </div>
  );
}
