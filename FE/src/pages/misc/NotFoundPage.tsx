import { Link } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center space-y-4">
      <h1 className="text-5xl font-bold uppercase tracking-tight">404</h1>
      <p className="text-lg text-muted-foreground">
        요청하신 페이지를 찾을 수 없습니다.
      </p>
      <Button asChild>
        <Link to={PATHS.HOME}>홈으로 돌아가기</Link>
      </Button>
    </div>
  );
}
