import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/useAuthStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);

  const handleLogin = () => {
    // 실제 OAuth 연동 전 임시 로그인
    setToken("dummy_access_token_12345");
    navigate(PATHS.HOME, { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">로그인</h1>
          <p className="text-muted-foreground">
            POCO의 AI 금융 서비스를 시작하세요
          </p>
        </div>
        <Button className="w-full py-6 text-base" onClick={handleLogin}>
          시작하기
        </Button>
      </div>
    </div>
  );
}
