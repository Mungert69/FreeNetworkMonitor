import React from "react";
import { Fab, Tooltip } from "@mui/material";
import AssistantIcon from "@mui/icons-material/Assistant";
import { useAssistant } from "./AssistantContext";

export default function AssistantLauncher() {
  const { open, isDashboard, pageContext, openAssistant } = useAssistant();
  const isHome = pageContext.pathname === "/";

  // The dashboard and landing page app bars already have a chat button.
  if (open || isDashboard || isHome) return null;

  return (
    <Tooltip title="Ask the assistant about this page" placement="left">
      <Fab
        color="primary"
        aria-label="Open assistant"
        onClick={() => openAssistant()}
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
  );
}
