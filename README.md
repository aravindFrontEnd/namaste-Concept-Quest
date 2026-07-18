# Protocol Arcade

Protocol Arcade is a gamified learning app for teaching system design and networking concepts through short playable decisions.

The app is built for learners who find long technical explanations hard to retain. Instead of reading a full page of theory, the learner enters a familiar product scenario, makes a Yes/No decision, sees what happens, and then connects that decision to a small code example.

The current module focuses on short polling.

<img width="1355" height="848" alt="image" src="https://github.com/user-attachments/assets/d612cd56-0e3a-43b0-b61f-af99bd0af99c" />


## Purpose

Learning platforms often lose attention after a video, article, or long lesson. Protocol Arcade adds a lightweight game section after each topic so the learner can immediately practice the idea.

The goal is simple:

- Make technical concepts feel practical.
- Keep text minimal.
- Teach through real app situations.
- Let beginners learn by choosing, failing, retrying, and seeing code.
- Keep learners engaged even when they are offline.

For example, after a lesson on polling, the learner can play a short scenario where a food delivery app, checkout page, video upload screen, or notification system needs to keep checking for status updates.

<img width="1728" height="868" alt="image" src="https://github.com/user-attachments/assets/bae7094c-508b-47fe-a57d-750b3bc8036a" />


## Offline Learning Use Case

Protocol Arcade is designed to work as an offline-friendly retention layer.

When the learner completes a topic, the platform can unlock a small playable checkpoint. If the learner later loses internet access, the game can still run using cached lesson content, images, questions, and progress.

When the learner comes back online, the app can sync:

- completed scenarios
- wrong answers
- retry count
- time spent
- concepts that need revision

This makes the learning experience useful even between online sessions.
<img width="1728" height="870" alt="image" src="https://github.com/user-attachments/assets/07c15ee1-b2f3-4116-aded-5bd49ed0e812" />


## Current Learning Module

| Level | Scenario | Learning goal |
| --- | --- | --- |
| Easy | Swiggy Food Status | The app checks order status until food is delivered. |
| Intermediate | Amazon Checkout | The checkout page checks payment status while confirmation is pending. |
| Intermediate | YouTube Processing | The upload page checks whether video processing is complete. |
| Advanced | GitHub Notifications | The app checks for new notifications and handles efficient polling behavior. |

<img width="1728" height="864" alt="image" src="https://github.com/user-attachments/assets/f79139dc-9247-4585-b6c9-e61a3a5e2d38" />


## Game Loop

1. The learner enters a real product scenario.
2. A character faces one decision.
3. The learner chooses `Yes` or `No`.
4. A wrong choice explains what breaks in that product flow.
5. A correct choice explains why it works.
6. A small code panel shows what the app would do.
7. The learner moves to the next step.

This keeps the experience closer to a game than a documentation page.

## What The Learner Understands

By finishing the short polling module, the learner should understand:

- why the client asks the server for status
- why polling needs a timer
- why polling should stop after the final state
- why very frequent polling can overload systems
- why UI should handle pending, failed, and completed states
- how polling appears in real products

## Role Of AI

AI can turn Protocol Arcade from a fixed game into an adaptive learning system.

### 1. Generate New Scenarios

AI can create a game level from any topic.

Example:

```text
Topic: Short polling
Audience: beginner frontend developer
Product example: payment confirmation page
Output: 4 Yes/No decisions, feedback, and code snippets
```

This means new lessons do not need to be manually written every time.

### 2. Personalize Difficulty

AI can adjust the next question based on learner behavior.

If the learner struggles, AI can simplify the wording and use a more familiar example. If the learner answers quickly, AI can introduce details like backoff, rate limits, request cleanup, or stale responses.

### 3. Explain Mistakes

When the learner chooses the wrong answer, AI can explain the mistake using the current scenario.

Example:

```text
You chose not to poll the payment status.
That means the checkout page may stay stuck on "processing"
even after the payment succeeds.
```

### 4. Answer Follow-Up Questions

The learner can ask questions inside the game:

```text
Why do we need GET status?
Why not refresh the page manually?
When should I stop polling?
How is this different from WebSockets?
```

AI can answer using the same product example the learner is playing.

### 5. Review Learner Code

In a later version, learners can write their own polling function. AI can review it for common mistakes:

- polling too frequently
- not stopping after completion
- allowing overlapping requests
- missing retry or backoff handling
- not cleaning up timers
- updating UI with stale responses

### 6. Summarize Offline Progress

After offline play, AI can summarize what happened once the learner reconnects.

Example:

```text
You completed Swiggy and Amazon polling.
You answered timer questions correctly.
You struggled with stopping conditions.
Recommended next topic: cleanup and AbortController.
```

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- React Router
- Framer Motion
- Lucide icons
- Vitest
- React Testing Library
- ESLint

## Running Locally

```bash
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:5173/arcades
```

## Validation

```bash
npm run build
npm test
npm run lint
```

## Project Structure

```text
src/
  app/
    router/                  # Route setup
    store/                   # Progress and settings stores
  features/
    arcade-map/              # Scenario selection
    protocol-quest/          # Shared game screen and scenario data
    progress/                # XP and completion status
    achievements/            # Unlockable badges
  simulation/                # Earlier polling engine and metric utilities
public/
  assets/                    # Logos and player character
tests/                       # Unit and flow tests
```
