import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router/routes';
import CustomAlert from '@/components/common/CustomAlert';
import MobileOnly from '@/components/common/MobileOnly';
import { useAlertStore } from '@/store/useAlertStore';

function App() {
  useEffect(() => {
    const originalAlert = window.alert;
    window.alert = (message?: unknown) => {
      useAlertStore.getState().show(String(message ?? ''));
    };
    return () => {
      window.alert = originalAlert;
    };
  }, []);

  return (
    <MobileOnly>
      <RouterProvider router={router} />
      <CustomAlert />
    </MobileOnly>
  );
}

export default App;

