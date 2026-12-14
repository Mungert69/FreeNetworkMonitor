import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useState,
} from "react";
import { Button, Paper, Typography } from "@mui/material";
import { useAssistant } from "./AssistantContext";
import {
  fetchFirstLoadServer,
  getSiteIdfromUrl,
} from "../dashboard/ServiceAPI";

const Chat = lazy(() => import("../dashboard/Chat/Chat"));

const panelStyle = {
  position: "fixed",
  right: { xs: 16, sm: 24 },
  bottom: { xs: 16, sm: 24 },
  zIndex: 1300,
  p: 2,
  maxWidth: 320,
};

export default function AssistantHost() {
  const assistant = useAssistant();
  const [siteId, setSiteId] = useState(null);
  const [siteError, setSiteError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const { hasOpened, open, isDashboard, dispatchAction } = assistant;
  const { openAssistant, closeAssistant, clearPendingPrompt } = assistant;

  useEffect(() => {
    if (!hasOpened || siteId !== null) return undefined;

    let active = true;
    (async () => {
      try {
        const loadServer = await fetchFirstLoadServer();
        const id = await getSiteIdfromUrl(loadServer);
        if (!active) return;
        if (id === null || id === undefined) {
          setSiteError(true);
          return;
        }
        setSiteError(false);
        setSiteId(id);
      } catch (error) {
        if (active) setSiteError(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [hasOpened, siteId, attempt]);

  const handleHostLinkClick = useCallback(
    (link) => {
      if (link?.isHostData) {
        dispatchAction("openHostChart", link);
        return;
      }
      if (link?.isHostList) {
        dispatchAction("openHostList", link);
      }
    },
    [dispatchAction]
  );

  const handleHostListUpdated = useCallback(() => {
    dispatchAction("refreshHosts");
  }, [dispatchAction]);

  const setIsChatOpen = useCallback(
    (value) => {
      if (value) openAssistant();
      else closeAssistant();
    },
    [openAssistant, closeAssistant]
  );

  const closeChartDialog = useCallback(() => {
    dispatchAction("closeChartDialog");
  }, [dispatchAction]);

  if (!hasOpened) return null;

  if (siteId === null) {
    if (!open) return null;
    return (
      <Paper elevation={6} sx={panelStyle}>
        <Typography variant="body2" sx={{ mb: siteError ? 1.5 : 0 }}>
          {siteError
            ? "The assistant could not start. Check your connection and try again."
            : "Starting the assistant..."}
        </Typography>
        {siteError && (
          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              setSiteError(false);
              setAttempt((value) => value + 1);
            }}
          >
            Retry
          </Button>
        )}
      </Paper>
    );
  }

  return (
    <Suspense fallback={null}>
      <Chat
        isOpen={open}
        isDashboard={isDashboard}
        initRunnerType="TurboLLM"
        setIsChatOpen={setIsChatOpen}
        siteId={siteId}
        onHostLinkClick={handleHostLinkClick}
        onHostListUpdated={handleHostListUpdated}
        isChartDialogOpen={assistant.dashboardState.isChartDialogOpen}
        isAccountDialogOpen={assistant.dashboardState.isAccountDialogOpen}
        closeChartDialog={closeChartDialog}
        initialPrompt={assistant.pendingPrompt}
        autoSendInitialPrompt={assistant.autoSend}
        clearInitialPrompt={clearPendingPrompt}
        clearInitialPromptAutoSend={clearPendingPrompt}
      />
    </Suspense>
  );
}
