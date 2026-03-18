import { Link } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Wallet, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePWAInstall } from "@/hooks/usePWAInstall";

export default function AppHeader() {
  const { isInstallable, installPWA } = usePWAInstall();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-sm mx-auto items-center justify-between px-4">
        <Link to={PATHS.HOME} className="flex items-center space-x-2">
          <Wallet className="h-6 w-6 text-primary" />
          <span className="font-bold">POCO Finance</span>
        </Link>
        {isInstallable && (
          <Button variant="outline" size="sm" onClick={installPWA} className="gap-2">
            <Download className="h-4 w-4" />
            앱 설치
          </Button>
        )}
      </div>
    </header>
  );
}
