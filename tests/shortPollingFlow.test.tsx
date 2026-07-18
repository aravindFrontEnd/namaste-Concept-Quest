import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { ShortPollingQuestPage } from "../src/features/protocol-quest/ShortPollingQuestPage";
import { useProgressStore } from "../src/app/store/progressStore";
import { quests } from "../src/features/protocol-quest/questContent";

describe("ShortPollingPage", () => {
  beforeEach(() => {
    localStorage.clear();
    useProgressStore.getState().resetProgress();
  });

  it("answers the first food delivery decision and enables the avatar next control", () => {
    render(
      <MemoryRouter>
        <ShortPollingQuestPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: /^yes$/i }));

    expect(screen.getByText(/yes, correct/i)).toBeInTheDocument();
    expect(screen.getByText(/GET \/order\/status/i)).toBeInTheDocument();
    expect(screen.getByText(/ask Swiggy what state the food order is in/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^next/i })).toBeEnabled();
  });

  it("finishes the food delivery decisions", () => {
    render(
      <MemoryRouter>
        <ShortPollingQuestPage />
      </MemoryRouter>,
    );

    quests["swiggy-food"].steps.forEach((step) => {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${step.correctChoice}$`, "i") }));
      fireEvent.click(screen.getByRole("button", { name: step.id === "swiggy-5" ? /^finish/i : /^next/i }));
    });

    expect(screen.getByText(/swiggy food status complete/i)).toBeInTheDocument();
    expect(useProgressStore.getState().levels["swiggy-food"]?.completed).toBe(true);
  });
});
