// import { useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuthStore } from "@/store/useAuthStore";
// import { PATHS } from "@/router/paths";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  // Temporarily disabled for Phase 2 development as per user request
  /*
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(PATHS.ONBOARDING, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null;
  }
  */

  return <>{children}</>;
}
