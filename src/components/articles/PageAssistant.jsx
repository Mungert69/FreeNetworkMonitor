import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Fab, Tooltip } from "@mui/material";
import AssistantIcon from "@mui/icons-material/Assistant";
import {
  fetchFirstLoadServer,
  getSiteIdfromUrl,
} from "../dashboard/ServiceAPI";

const Chat = lazy(() => import("../dashboard/Chat/Chat"));

// The article pages use the same Chat component as the dashboard and homepage.
// It positions itself as a fixed panel, so this component only owns the launch
// button, the site id and the initial prompt.
export default function PageAssistant({ prompt }) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [siteId, setSiteId] = useState(null);
  const [pendingPrompt, setPendingPrompt] = useState("");
  const [autoSend, setAutoSend] = useState(false);
  const siteIdRef = useRef(null);

  const ensureSiteId = useCallback(async () => {
    if (siteIdRef.current !== null && siteIdRef.current !== undefined) {
      return siteIdRef.current;
    }
    const loadServer = await fetchFirstLoadServer();
    const id = await getSiteIdfromUrl(loadServer);
    if (id === null || id === undefined) {
      throw new Error("No site id available for the assistant");
    }
    siteIdRef.current = id;
    setSiteId(id);
    return id;
  }, []);

  const openAssistant = useCallback(
    async (nextPrompt) => {
      setPendingPrompt(nextPrompt || "");
      setAutoSend(Boolean(nextPrompt));
      setIsChatOpen(true);
      try {
        await ensureSiteId();
      } catch (error) {
        console.warn("Unable to open the on-page assistant", error);
        setIsChatOpen(false);
        window.location.href = `/?assistant=open&utm_source=article&utm_medium=assistant&utm_campaign=${encodeURIComponent(
          nextPrompt || prompt || "article",
        )}`;
      }
    },
    [ensureSiteId, prompt],
  );

  useEffect(() => {
    const handler = (event) => {
      event.preventDefault();
      openAssistant(event.detail?.prompt || prompt);
    };
    window.addEventListener("open-page-assistant", handler);
    return () => window.removeEventListener("open-page-assistant", handler);
  }, [openAssistant, prompt]);

  return (
    <>
      {!isChatOpen && (
        <Tooltip title="Ask the assistant about this page" placement="left">
          <Fab
            color="primary"
            aria-label="Open assistant"
            onClick={() => openAssistant(prompt)}
            sx={{
              position: "fixed",
              right: { xs: 16, sm: 24 },
              bottom: { xs: 16, sm: 24 },
              zIndex: 1200,
            }}
          >
            <AssistantIcon />
          </Fab>
        </Tooltip>
      )}
      {isChatOpen && siteId !== null && siteId !== undefined && (
        <Suspense fallback={null}>
          <Chat
            isDashboard={false}
            initRunnerType={"TurboLLM"}
            setIsChatOpen={setIsChatOpen}
            siteId={siteId}
            initialPrompt={pendingPrompt}
            autoSendInitialPrompt={autoSend}
            clearInitialPrompt={() => setPendingPrompt("")}
            clearInitialPromptAutoSend={() => setAutoSend(false)}
          />
        </Suspense>
      )}
    </>
  );
}
