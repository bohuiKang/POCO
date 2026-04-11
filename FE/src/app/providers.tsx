import { type ReactNode } from "react";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  // 추후 QueryClientProvider, ThemeProvider 등이 이곳에 추가됩니다.
  return <>{children}</>;
}
