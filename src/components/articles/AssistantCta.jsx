import React from "react";
import { Button } from "@mui/material";

// Shared entry point for the on-page assistant. When the article pages mount the
// same Chat component used on the dashboard and homepage, it should listen for
// `open-page-assistant` and call preventDefault(). Until then, the CTA falls
// back to the homepage assistant so the button is never dead.
export default function AssistantCta({
  prompt,
  children = "Open the assistant",
  variant = "contained",
  ...props
}) {
  const openAssistant = () => {
    if (typeof window === "undefined") return;
    const event = new CustomEvent("open-page-assistant", {
      detail: { prompt },
      cancelable: true,
    });
    const handled = !window.dispatchEvent(event);
    if (!handled) {
      const campaign = encodeURIComponent(prompt || "article");
      window.location.href = `/?assistant=open&utm_source=article&utm_medium=cta&utm_campaign=${campaign}`;
    }
  };

  return (
    <Button onClick={openAssistant} variant={variant} {...props}>
      {children}
    </Button>
  );
}
