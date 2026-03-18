import { Outlet } from "react-router-dom";
import AppHeader from "@/components/common/AppHeader";
import BottomNav from "@/components/common/BottomNav";

export default function DefaultLayout() {
  return (
    <div className="min-h-screen bg-muted/30 pb-16">
      <div className="mx-auto flex min-h-screen w-full max-w-screen-sm flex-col bg-background shadow-sm">
        <AppHeader />
        <main className="flex-1 w-full p-4 md:p-6 mb-16">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
