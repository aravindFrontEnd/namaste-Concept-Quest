import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Home,
  Monitor,
  RotateCcw,
  Server,
  ShoppingCart,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useProgressStore } from "../../app/store/progressStore";
import { quests, type QuestDefinition, type QuestId, type QuestStep } from "./questContent";

export function ProtocolQuestPage({
  questId,
}: {
  questId: QuestId;
}) {
  const quest = quests[questId];
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<"Yes" | "No" | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [lessonComplete, setLessonComplete] = useState(false);
  const completeLevel = useProgressStore((state) => state.completeLevel);
  const step = quest.steps[stepIndex];
  const isCorrect = selectedChoice === step.correctChoice;
  const totalSteps = quest.steps.length;
  const progressRatio = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 0;
  const progressPercent = ((stepIndex + (isCorrect ? 1 : 0)) / totalSteps) * 100;
  const humanLeft = `${9 + progressRatio * 48}%`;
  const progressStepCount = useMemo(() => stepIndex + (isCorrect ? 1 : 0), [isCorrect, stepIndex]);

  const goToPreviousStep = () => {
    setStepIndex((current) => Math.max(0, current - 1));
    setSelectedChoice(null);
    setLessonComplete(false);
  };

  const goToNextStep = () => {
    if (!isCorrect) {
      return;
    }
    if (stepIndex === quest.steps.length - 1) {
      setCompleted((current) => new Set(current).add(step.id));
      completeLevel(quest.id, 100, quest.xp, quest.achievement);
      setLessonComplete(true);
      return;
    }
    setCompleted((current) => new Set(current).add(step.id));
    setSelectedChoice(null);
    setStepIndex((current) => Math.min(quest.steps.length - 1, current + 1));
  };

  const resetLesson = () => {
    setStepIndex(0);
    setSelectedChoice(null);
    setCompleted(new Set());
    setLessonComplete(false);
  };

  return (
    <section className="delivery-game">
      <aside className="delivery-rail" aria-label="Lesson tools">
        <Link to="/arcades" className="rail-button" aria-label="Back to lessons">
          <Home aria-hidden="true" />
        </Link>
        <a
          href={quest.videoUrl}
          target="_blank"
          rel="noreferrer"
          className="rail-button"
          aria-label="Open lesson video"
        >
          <ExternalLink aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={resetLesson}
          className="rail-button"
          aria-label="Restart lesson"
        >
          <RotateCcw aria-hidden="true" />
        </button>
        <div className="rail-dots" aria-label="Step progress">
          {quest.steps.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setStepIndex(index);
                setSelectedChoice(null);
                setLessonComplete(false);
              }}
              className={
                index === stepIndex
                  ? "active"
                  : completed.has(item.id)
                    ? "done"
                    : ""
              }
              aria-label={`Step ${index + 1}`}
            />
          ))}
        </div>
      </aside>

      <main className="delivery-stage">
        <header className="delivery-hud">
          <div className="codex-mark">
            <img src="/assets/codex-color.png" alt="" aria-hidden="true" />
            <strong>Codex Hackathon</strong>
          </div>
          <div>
            <p>{quest.level}</p>
            <strong>{quest.title}</strong>
          </div>
          <div className="hud-step">Step {stepIndex + 1}/{totalSteps}</div>
        </header>

        <section className="delivery-board" aria-label={`${quest.title} delivery game board`}>
          <div className="swiggy-badge">
            <img src={quest.logoSrc} alt={quest.logoAlt} />
          </div>

          <QuestScene quest={quest} step={step} progressRatio={progressRatio} />

          <div className="human" style={{ left: humanLeft }}>
            <img src="/assets/delivery-player.svg" alt={`Learner checking ${quest.appName} status`} />
            <div className="avatar-controls">
              <button type="button" onClick={goToPreviousStep} disabled={stepIndex === 0 || lessonComplete}>
                <ArrowLeft size={17} aria-hidden="true" />
                Prev
              </button>
              <button type="button" onClick={lessonComplete ? resetLesson : goToNextStep} disabled={!isCorrect && !lessonComplete}>
                {lessonComplete ? "Play again" : stepIndex === quest.steps.length - 1 ? "Finish" : "Next"}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="delivery-progress" aria-label={`Progress ${progressStepCount} of ${totalSteps}`}>
            <div className="delivery-progress-fill" style={{ width: `${progressPercent}%` }} />
            {quest.steps.map((item, index) => (
              <span
                key={item.id}
                className={index < progressStepCount ? "complete" : index === stepIndex ? "active" : ""}
              />
            ))}
          </div>

          <div className="decision-card">
            <span>{step.title}</span>
            <strong>{step.question}</strong>
            <div className="yes-no">
              <button
                type="button"
                onClick={() => setSelectedChoice("Yes")}
                className={selectedChoice === "Yes" ? (isCorrect ? "correct" : "wrong") : ""}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setSelectedChoice("No")}
                className={selectedChoice === "No" ? (isCorrect ? "correct" : "wrong") : ""}
              >
                No
              </button>
            </div>
          </div>

          {selectedChoice ? (
            <div className={isCorrect ? "feedback-bubble right" : "feedback-bubble wrong"}>
              <strong>{isCorrect ? "Yes, correct" : "Not this time"}</strong>
              <p>{isCorrect ? step.ifRight : step.ifWrong}</p>
              <div className="code-reveal">
                <span>{step.codeTitle}</span>
                <p>{step.purpose}</p>
                <pre aria-label={`${step.title} code example`}>
                  <code>{step.code.join("\n")}</code>
                </pre>
              </div>
              {!isCorrect ? (
                <button type="button" onClick={() => setSelectedChoice(null)}>
                  Choose again
                </button>
              ) : null}
            </div>
          ) : null}

          {lessonComplete ? (
            <div className="complete-panel">
              <span>{quest.completeStatus}</span>
              <strong>{quest.title} complete</strong>
              <p>{quest.completeText}</p>
              <div>
                <button type="button" onClick={resetLesson}>
                  Play again
                </button>
                <Link to="/arcades">Lessons</Link>
              </div>
            </div>
          ) : null}
        </section>

        <footer className="delivery-footer">
          <div>
            <span>Goal</span>
            <strong>{quest.goal}</strong>
          </div>
        </footer>
      </main>
    </section>
  );
}

function QuestScene({
  quest,
  step,
  progressRatio,
}: {
  quest: QuestDefinition;
  step: QuestStep;
  progressRatio: number;
}) {
  const activeIndex = Math.min(
    quest.statuses.length - 1,
    Math.round(progressRatio * (quest.statuses.length - 1)),
  );

  if (quest.sceneType === "cart") {
    return (
      <div className="scene-card cart-scene">
        <div className="scene-brand">
          <img src={quest.logoSrc} alt="" aria-hidden="true" />
        </div>
        <ShoppingCart size={74} aria-hidden="true" />
        <p>{quest.phoneLabel}</p>
        <h2>{step.status}</h2>
        <div className="cart-items" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  }

  if (quest.sceneType === "computer") {
    return (
      <div className="scene-card computer-scene">
        <div className="monitor-frame">
          <div className="scene-brand">
            <img src={quest.logoSrc} alt="" aria-hidden="true" />
          </div>
          <p>{quest.phoneLabel}</p>
          <h2>{step.status}</h2>
          <div className="render-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
        <Monitor size={58} aria-hidden="true" />
      </div>
    );
  }

  if (quest.sceneType === "server") {
    return (
      <div className="scene-card server-scene">
        <div className="scene-brand">
          <img src={quest.logoSrc} alt="" aria-hidden="true" />
        </div>
        <Server size={66} aria-hidden="true" />
        <p>{quest.phoneLabel}</p>
        <h2>{step.status}</h2>
        <div className="server-rack" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  }

  return (
    <div className="scene-card phone-scene">
      <div className="phone-speaker" />
      <div className="scene-brand">
        <img src={quest.logoSrc} alt="" aria-hidden="true" />
      </div>
      <p>{quest.phoneLabel}</p>
      <h2>{step.status}</h2>
      <div className="scene-status-track">
        {quest.statuses.map((item, index) => (
          <span key={item} className={index <= activeIndex ? "active" : ""} />
        ))}
      </div>
    </div>
  );
}
