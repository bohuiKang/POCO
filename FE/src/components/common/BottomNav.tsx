import { Link, useLocation } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Home, PieChart, TrendingUp, User } from "lucide-react";

export default function BottomNav() {
  const location = useLocation();

  const navItems = [
    { name: "홈", path: PATHS.HOME, icon: Home },
    { name: "리포트", path: PATHS.REPORT, icon: PieChart },
    { name: "투자", path: PATHS.INVEST, icon: TrendingUp },
    { name: "MY", path: PATHS.MY, icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 w-full border-t bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/60 pb-safe">
      <div className="mx-auto flex h-16 max-w-screen-sm items-center justify-around px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex flex-col items-center justify-center space-y-1 w-16 transition-colors duration-200 ${
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
