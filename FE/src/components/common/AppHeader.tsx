import { Link } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Wallet, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePWAInstall } from "@/hooks/usePWAInstall";

export default function AppHeader() {
  const { isInstallable, installPWA } = usePWAInstall();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
      <div className="container flex h-14 max-w-screen-sm mx-auto items-center justify-between px-4">
        <Link to={PATHS.HOME} className="flex items-center space-x-2">
          <Wallet className="h-6 w-6 text-primary" />
          <span className="font-bold text-foreground">POCO Finance</span>
        </Link>
        {isInstallable && (
          <Button variant="outline" size="sm" onClick={installPWA} className="gap-2 bg-white/50 hover:bg-white/80 border-primary/20 text-primary">
            <Download className="h-4 w-4" />
            앱 설치
          </Button>
        )}
      </div>
    </header>
  );
}
