import { useEffect, useState } from "react";
import styles from "./SplashPage.module.css";

import logoOutline from "@/assets/splash/logo-outline.png";
import logoFilled from "@/assets/splash/logo-filled.png";

const TOTAL_DURATION = 3700;

export default function SplashPage() {
  const [show, setShow] = useState(() => {
    return !sessionStorage.getItem("splashShown");
  });

  useEffect(() => {
    if (!show) return;
    sessionStorage.setItem("splashShown", "true");

    const timer = window.setTimeout(() => {
      setShow(false);
    }, TOTAL_DURATION);

    return () => window.clearTimeout(timer);
  }, [show]);

  if (!show) return null;

  return (
    <div className={styles.cover}>
      <div className={styles.brandLockup}>
        <div className={styles.logoStack} aria-label="POCO logo">
          <img
            src={logoOutline}
            alt=""
            className={styles.logoOutline}
            draggable={false}
          />
          <img
            src={logoFilled}
            alt="POCO"
            className={styles.logoFilled}
            draggable={false}
          />
        </div>

        <span className={styles.brandText}>POCO</span>
      </div>
    </div>
  );
}