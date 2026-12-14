import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AssistantProvider, useAssistant } from "../AssistantContext";

function Probe() {
  const { open, pendingPrompt, autoSend, openAssistant, closeAssistant } =
    useAssistant();

  return (
    <div>
      <span data-testid="open">{String(open)}</span>
      <span data-testid="prompt">{pendingPrompt}</span>
      <span data-testid="auto">{String(autoSend)}</span>
      <button onClick={() => openAssistant("hello", { autoSend: true })}>
        open
      </button>
      <button onClick={() => closeAssistant()}>close</button>
    </div>
  );
}

const renderProbe = () =>
  render(
    <MemoryRouter>
      <AssistantProvider>
        <Probe />
      </AssistantProvider>
    </MemoryRouter>
  );

describe("AssistantProvider", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("starts closed", () => {
    renderProbe();
    expect(screen.getByTestId("open")).toHaveTextContent("false");
  });

  it("queues a prompt and opens the assistant", () => {
    renderProbe();

    fireEvent.click(screen.getByRole("button", { name: "open" }));

    expect(screen.getByTestId("open")).toHaveTextContent("true");
    expect(screen.getByTestId("prompt")).toHaveTextContent("hello");
    expect(screen.getByTestId("auto")).toHaveTextContent("true");
  });

  it("closes without losing the provider", () => {
    renderProbe();

    fireEvent.click(screen.getByRole("button", { name: "open" }));
    fireEvent.click(screen.getByRole("button", { name: "close" }));

    expect(screen.getByTestId("open")).toHaveTextContent("false");
  });

  it("opens from the article CTA event", () => {
    renderProbe();

    act(() => {
      window.dispatchEvent(
        new CustomEvent("open-page-assistant", {
          detail: { prompt: "explain this page" },
          cancelable: true,
        })
      );
    });

    expect(screen.getByTestId("open")).toHaveTextContent("true");
    expect(screen.getByTestId("prompt")).toHaveTextContent("explain this page");
    expect(screen.getByTestId("auto")).toHaveTextContent("true");
  });
});
