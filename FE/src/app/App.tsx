import { RouterProvider } from "react-router-dom";
import { router } from "@/router";
import { Providers } from "./providers";
import SplashPage from "@/pages/splash/SplashPage";

export default function App() {
  return (
    <Providers>
      <SplashPage />
      <RouterProvider router={router} />
    </Providers>
  );
}
