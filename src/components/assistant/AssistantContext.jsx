import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";

const AssistantContext = createContext(null);
const OPEN_STORAGE_KEY = "assistantOpen";

export function AssistantProvider({ children }) {
  const location = useLocation();
  const [open, setOpen] = useState(() => {
    try {
      return sessionStorage.getItem(OPEN_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [hasOpened, setHasOpened] = useState(open);
  const [pendingPrompt, setPendingPrompt] = useState("");
  const [autoSend, setAutoSend] = useState(false);
  const [dashboardState, setDashboardState] = useState({
    isChartDialogOpen: false,
    isAccountDialogOpen: false,
  });

  const actionsRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(OPEN_STORAGE_KEY, open ? "true" : "false");
    } catch {
      // Ignore storage failures; the assistant still works for this page.
    }
  }, [open]);

  const clearPendingPrompt = useCallback(() => {
    setPendingPrompt("");
    setAutoSend(false);
  }, []);

  const openAssistant = useCallback(
    (prompt = "", options = {}) => {
      const text = typeof prompt === "string" ? prompt : "";
      const shouldAutoSend = options.autoSend ?? Boolean(text);

      // Always queue the prompt. ChatContent sends it only after the host has
      // mounted, the WebSocket is open and the runner reports ready.
      setPendingPrompt(text);
      setAutoSend(shouldAutoSend);
      setHasOpened(true);
      setOpen(true);
    },
    []
  );

  const closeAssistant = useCallback(() => setOpen(false), []);

  const toggleAssistant = useCallback(() => {
    setOpen((current) => {
      if (!current) setHasOpened(true);
      return !current;
    });
  }, []);

  const registerActions = useCallback((actions) => {
    actionsRef.current = actions;
  }, []);

  const unregisterActions = useCallback((actions) => {
    if (actionsRef.current === actions) actionsRef.current = null;
  }, []);

  const dispatchAction = useCallback((name, payload) => {
    const handler = actionsRef.current?.[name];
    if (typeof handler === "function") {
      handler(payload);
      return;
    }

    // Public-page fallback: carry the action to the dashboard and let the
    // dashboard consume it once its own handlers are registered.
    if (name === "openHostChart") {
      try {
        sessionStorage.setItem(
          "assistantPendingHostData",
          JSON.stringify(payload || {})
        );
      } catch {
        // Ignore storage failures; the dashboard can still be opened.
      }
      window.location.assign("/dashboard?initView=hosts");
      return;
    }

    if (name === "openHostList") {
      const address = payload?.Address || payload?.address || "";
      try {
        sessionStorage.setItem("assistantPendingHostList", address);
      } catch {
        // Ignore storage failures.
      }
      window.location.assign("/dashboard?initView=hosts");
    }
  }, []);

  useEffect(() => {
    const handleOpenPageAssistant = (event) => {
      event.preventDefault();
      const prompt = event.detail?.prompt || "";
      openAssistant(prompt, { autoSend: Boolean(prompt) });
    };

    window.addEventListener("open-page-assistant", handleOpenPageAssistant);
    return () =>
      window.removeEventListener("open-page-assistant", handleOpenPageAssistant);
  }, [openAssistant]);

  useEffect(() => {
    const handleOpenAccount = (event) => {
      // The dashboard owns the dialog when it is mounted.
      if (actionsRef.current?.openAccountDialog) return;

      const detail = event.detail || {};
      const view = detail.view === "subscription" ? "subscription" : "profile";
      if (view === "subscription") {
        window.location.assign("/subscription/");
        return;
      }

      const path = detail.section
        ? `/dashboard?initView=profile&section=${encodeURIComponent(
            detail.section
          )}`
        : "/dashboard?initView=profile";
      window.location.assign(
        `/start-login-proxy?redirect=${encodeURIComponent(path)}`
      );
    };

    window.addEventListener("open-account-dialog", handleOpenAccount);
    return () =>
      window.removeEventListener("open-account-dialog", handleOpenAccount);
  }, []);

  const isDashboard = location.pathname.startsWith("/dashboard");

  const value = useMemo(
    () => ({
      open,
      hasOpened,
      isDashboard,
      openAssistant,
      closeAssistant,
      toggleAssistant,
      pendingPrompt,
      autoSend,
      clearPendingPrompt,
      dashboardState,
      setDashboardState,
      registerActions,
      unregisterActions,
      dispatchAction,
      pageContext: {
        pathname: location.pathname,
        search: location.search,
      },
    }),
    [
      open,
      hasOpened,
      isDashboard,
      openAssistant,
      closeAssistant,
      toggleAssistant,
      pendingPrompt,
      autoSend,
      clearPendingPrompt,
      dashboardState,
      registerActions,
      unregisterActions,
      dispatchAction,
      location.pathname,
      location.search,
    ]
  );

  return (
    <AssistantContext.Provider value={value}>
      {children}
    </AssistantContext.Provider>
  );
}

export function useAssistant() {
  const context = useContext(AssistantContext);
  if (!context) {
    throw new Error("useAssistant must be used inside AssistantProvider");
  }
  return context;
}
