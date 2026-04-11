/**
 * 데스크탑 접속 차단 페이지
 * ✏️  이 파일을 수정해서 디자인을 자유롭게 변경하세요.
 */
export default function DesktopBlockPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-8 text-center">
      {/* 아이콘 */}
      <div className="text-6xl mb-6">📱</div>

      {/* 제목 */}
      <h1 className="text-2xl font-black text-foreground mb-3 tracking-tight">
        모바일에서 접속해주세요
      </h1>

      {/* 설명 */}
      <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
        POCO는 모바일 환경에 최적화된 서비스입니다.
        <br />
        스마트폰으로 접속하거나, 브라우저의 모바일 뷰로 전환해주세요.
      </p>
    </div>
  );
}
