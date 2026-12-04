import { useEffect, useRef } from "react";

// Google must be initialized only once for the whole app
let googleReady = false;
let currentHandler = null;

const GoogleButton = ({ onCredential, text = "signin_with" }) => {
  const buttonRef = useRef(null);

  useEffect(() => {
    currentHandler = onCredential;
  }, [onCredential]);

  useEffect(() => {
    let timer;

    const init = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return false;

      if (!googleReady) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: (response) =>
            currentHandler && currentHandler(response.credential),
        });
        googleReady = true;
      }

      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        text,
        width: 300,
      });
      return true;
    };

    if (!init()) {
      timer = setInterval(() => {
        if (init()) clearInterval(timer);
      }, 300);
    }

    return () => clearInterval(timer);
  }, [text]);

  return <div ref={buttonRef} />;
};

export default GoogleButton;
