// /start-login-proxy.tsx
import { useEffect, useRef } from "react";
import { useFusionAuth } from '@fusionauth/react-sdk';
import { getSafeRedirect, setPostLoginRedirect } from './postLoginRedirect';

export default function StartLoginProxy() {

  const { startLogin, isLoggedIn, isFetchingUserInfo } = useFusionAuth();
  const loginStarted = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirect = getSafeRedirect(params.get('redirect'));

    if (redirect) {
      setPostLoginRedirect(redirect);
    }

    if (isFetchingUserInfo) {
      return;
    }

    if (isLoggedIn) {
      window.location.replace(redirect || '/dashboard');
      return;
    }

    if (loginStarted.current) {
      return;
    }

    loginStarted.current = true;
    startLogin();
  }, [isLoggedIn, isFetchingUserInfo]);

  return <p>Redirecting to login...</p>;
}
