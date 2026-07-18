export type QuestId =
  | "swiggy-food"
  | "amazon-checkout"
  | "youtube-processing"
  | "github-notifications";

export type QuestLevel = "Easy" | "Intermediate" | "Advanced";
export type QuestSceneType = "phone" | "cart" | "computer" | "server";

export interface QuestStep {
  id: string;
  title: string;
  status: string;
  question: string;
  correctChoice: "Yes" | "No";
  ifWrong: string;
  ifRight: string;
  connectionLabel: string;
  codeTitle: string;
  purpose: string;
  code: string[];
}

export interface QuestDefinition {
  id: QuestId;
  title: string;
  appName: string;
  level: QuestLevel;
  subtitle: string;
  videoUrl: string;
  videoLabel: string;
  logoSrc: string;
  logoAlt: string;
  sceneType: QuestSceneType;
  phoneLabel: string;
  goal: string;
  completeStatus: string;
  completeText: string;
  achievement: string;
  xp: number;
  statuses: string[];
  steps: QuestStep[];
}

export const quests: Record<QuestId, QuestDefinition> = {
  "swiggy-food": {
    id: "swiggy-food",
    title: "Swiggy Food Status",
    appName: "Swiggy",
    level: "Easy",
    subtitle: "Ask every few seconds until the food status changes.",
    videoUrl: "https://www.youtube.com/results?search_query=short+polling+frontend",
    videoLabel: "Short polling video",
    logoSrc: "/assets/swiggy.png",
    logoAlt: "Swiggy",
    sceneType: "phone",
    phoneLabel: "Food order",
    goal: "Help Asha track her food order without refreshing.",
    completeStatus: "Delivered",
    completeText: "Asha sees the latest food status, and the app stops checking.",
    achievement: "Food Status Guide",
    xp: 120,
    statuses: ["Placed", "Accepted", "Preparing", "Picked up", "Delivered"],
    steps: [
      {
        id: "swiggy-1",
        title: "Order placed",
        status: "Order placed",
        question: "Should the phone ask Swiggy for the latest order status?",
        correctChoice: "Yes",
        ifWrong:
          "No request means Asha sees the same old screen. The app cannot guess the kitchen status.",
        ifRight:
          "Correct. The phone starts by asking Swiggy what the current order state is.",
        connectionLabel: "GET status",
        codeTitle: "GET /order/status",
        purpose:
          "Purpose: ask Swiggy what state the food order is in right now, so the phone does not show stale status.",
        code: [
          "const res = await fetch('/order/status?id=42');",
          "const order = await res.json();",
          "setStatus(order.status);",
        ],
      },
      {
        id: "swiggy-2",
        title: "Still waiting",
        status: "Restaurant accepting",
        question: "The restaurant has not accepted yet. Should the app keep checking for Asha?",
        correctChoice: "No",
        ifWrong:
          "One answer can become old. Asha may stay stuck on Restaurant accepting.",
        ifRight:
          "Correct. Short polling asks again while the order is not final.",
        connectionLabel: "ask again",
        codeTitle: "Repeat until final",
        purpose:
          "Purpose: keep checking because the food can move from accepted to preparing at any moment.",
        code: [
          "if (status !== 'Delivered') {",
          "  checkStatusAgain();",
          "}",
        ],
      },
      {
        id: "swiggy-3",
        title: "Set timer",
        status: "Preparing",
        question: "Asha is watching the map. Is a 5-second check reasonable?",
        correctChoice: "Yes",
        ifWrong:
          "Without a timer, the app does not know when to ask again.",
        ifRight:
          "Correct. The timer controls the next status check.",
        connectionLabel: "every 5s",
        codeTitle: "Timer asks again",
        purpose:
          "Purpose: the timer decides when the next status check should happen.",
        code: [
          "const timer = setInterval(() => {",
          "  fetch('/order/status?id=42');",
          "}, 5000);",
        ],
      },
      {
        id: "swiggy-4",
        title: "Status changed",
        status: "Picked up",
        question: "The rider picked up the food. Should the app replace Preparing with Picked up?",
        correctChoice: "Yes",
        ifWrong:
          "If the UI does not update, Asha sees stale information even though Swiggy knows the truth.",
        ifRight:
          "Correct. When the response changes, the app updates the visible status.",
        connectionLabel: "show update",
        codeTitle: "Response updates UI",
        purpose:
          "Purpose: show the new order state as soon as Swiggy returns it.",
        code: [
          "if (order.status !== status) {",
          "  setStatus(order.status);",
          "}",
        ],
      },
      {
        id: "swiggy-5",
        title: "Delivered",
        status: "Delivered",
        question: "Food reached the door. Should the app stop asking Swiggy now?",
        correctChoice: "Yes",
        ifWrong:
          "Polling after delivery wastes requests because there is no useful status left.",
        ifRight:
          "Correct. Stop polling when the final status is reached.",
        connectionLabel: "stop",
        codeTitle: "Stop at delivered",
        purpose:
          "Purpose: after delivery there is no next useful state, so the phone stops asking.",
        code: [
          "if (order.status === 'Delivered') {",
          "  clearInterval(timer);",
          "}",
        ],
      },
    ],
  },
  "amazon-checkout": {
    id: "amazon-checkout",
    title: "Amazon Checkout Status",
    appName: "Amazon",
    level: "Intermediate",
    subtitle: "Check checkout progress while payment or order processing is pending.",
    videoUrl: "https://www.youtube.com/results?search_query=frontend+polling+payment+status",
    videoLabel: "Payment polling video",
    logoSrc: "/assets/amazon.jpeg",
    logoAlt: "Amazon",
    sceneType: "cart",
    phoneLabel: "Checkout",
    goal: "Help Maya understand whether her payment and order are still processing.",
    completeStatus: "Order confirmed",
    completeText: "Maya sees the confirmed order and the checkout page stops polling.",
    achievement: "Checkout Polling Guide",
    xp: 160,
    statuses: ["Payment pending", "Checking bank", "Confirmed", "Packing"],
    steps: [
      {
        id: "amazon-1",
        title: "Payment pending",
        status: "Payment pending",
        question: "Maya paid, but the bank has not confirmed. Should checkout check the payment status?",
        correctChoice: "Yes",
        ifWrong:
          "Without checking, Maya may stare at Payment pending even after the bank approves it.",
        ifRight:
          "Correct. The page asks Amazon whether checkout moved forward.",
        connectionLabel: "GET checkout",
        codeTitle: "GET /checkout/status",
        purpose:
          "Purpose: ask whether the payment is still pending, confirmed, or failed.",
        code: [
          "const res = await fetch('/checkout/status?orderId=88');",
          "const checkout = await res.json();",
          "setStatus(checkout.status);",
        ],
      },
      {
        id: "amazon-2",
        title: "Still processing",
        status: "Checking bank",
        question: "Amazon replies PROCESSING. Should the page show a calm waiting state instead of failure?",
        correctChoice: "Yes",
        ifWrong:
          "Still processing is a real state. The page should not show failure too early.",
        ifRight:
          "Correct. The page keeps the user calm and checks again later.",
        connectionLabel: "still pending",
        codeTitle: "Show pending",
        purpose:
          "Purpose: keep the current page stable while the server finishes checkout work.",
        code: [
          "if (checkout.status === 'PROCESSING') {",
          "  showMessage('Still processing');",
          "}",
        ],
      },
      {
        id: "amazon-3",
        title: "Avoid refresh",
        status: "Checking bank",
        question: "Should the page ask Maya to refresh manually to know whether checkout finished?",
        correctChoice: "No",
        ifWrong:
          "Manual refresh can restart UI state and makes the checkout feel broken.",
        ifRight:
          "Correct. Polling lets the page update itself.",
        connectionLabel: "auto check",
        codeTitle: "Auto refresh state",
        purpose:
          "Purpose: the app does the repeated status check instead of asking the user to refresh.",
        code: [
          "setInterval(() => {",
          "  fetchCheckoutStatus();",
          "}, 4000);",
        ],
      },
      {
        id: "amazon-4",
        title: "Confirmed",
        status: "Order confirmed",
        question: "The order number is created. Should checkout stop polling and show the receipt?",
        correctChoice: "Yes",
        ifWrong:
          "After confirmation, repeated checkout checks add no value.",
        ifRight:
          "Correct. The final state is shown and polling stops.",
        connectionLabel: "stop",
        codeTitle: "Stop on success",
        purpose:
          "Purpose: confirmed checkout is final for this screen, so the page stops asking.",
        code: [
          "if (checkout.status === 'CONFIRMED') {",
          "  clearInterval(timer);",
          "  showOrderNumber(checkout.orderNumber);",
          "}",
        ],
      },
    ],
  },
  "youtube-processing": {
    id: "youtube-processing",
    title: "YouTube Processing",
    appName: "YouTube Studio",
    level: "Intermediate",
    subtitle: "Check whether an uploaded video is still processing or ready.",
    videoUrl: "https://www.youtube.com/results?search_query=polling+background+job+status",
    videoLabel: "Background job polling video",
    logoSrc: "/assets/youtube.jpeg",
    logoAlt: "YouTube",
    sceneType: "computer",
    phoneLabel: "Video upload",
    goal: "Help a creator know when the uploaded video is ready.",
    completeStatus: "HD ready",
    completeText: "The creator sees that processing is complete and can publish confidently.",
    achievement: "Processing Polling Guide",
    xp: 170,
    statuses: ["Uploaded", "Processing", "HD ready", "Published"],
    steps: [
      {
        id: "youtube-1",
        title: "Upload done",
        status: "Uploaded",
        question: "The upload finished, but HD is not ready. Should Studio track the processing job?",
        correctChoice: "Yes",
        ifWrong:
          "Upload complete does not mean the video is ready to watch in every quality.",
        ifRight:
          "Correct. The page checks the background processing job.",
        connectionLabel: "GET job",
        codeTitle: "GET /videos/job",
        purpose:
          "Purpose: ask the backend what happened to the video-processing job.",
        code: [
          "const res = await fetch('/videos/abc123/processing');",
          "const job = await res.json();",
          "setStatus(job.status);",
        ],
      },
      {
        id: "youtube-2",
        title: "Still processing",
        status: "Processing",
        question: "The processing job is still running. Should Studio keep Publish disabled for now?",
        correctChoice: "Yes",
        ifWrong:
          "The creator needs to know the job is alive, not stuck.",
        ifRight:
          "Correct. Processing is a useful in-between state.",
        connectionLabel: "processing",
        codeTitle: "Show progress",
        purpose:
          "Purpose: tell the creator the backend is still working.",
        code: [
          "if (job.status === 'PROCESSING') {",
          "  setLabel('Processing video...');",
          "}",
        ],
      },
      {
        id: "youtube-3",
        title: "Processing failed",
        status: "Processing",
        question: "If processing fails, should Studio keep polling forever?",
        correctChoice: "No",
        ifWrong:
          "A failed processing job needs a clear error, not endless status checks.",
        ifRight:
          "Correct. A failed job is a final state for this upload attempt.",
        connectionLabel: "fail",
        codeTitle: "Stop on failure",
        purpose:
          "Purpose: stop polling and show the creator what action is needed.",
        code: [
          "if (job.status === 'FAILED') {",
          "  clearInterval(timer);",
          "  showError(job.reason);",
          "}",
        ],
      },
      {
        id: "youtube-4",
        title: "HD ready",
        status: "HD ready",
        question: "The backend says HD_READY. Should Studio enable the Publish action?",
        correctChoice: "Yes",
        ifWrong:
          "If the button stays disabled, the creator cannot act on the completed job.",
        ifRight:
          "Correct. The UI unlocks the next action when processing completes.",
        connectionLabel: "enable",
        codeTitle: "Enable publish",
        purpose:
          "Purpose: convert the final backend status into a clear next action.",
        code: [
          "if (job.status === 'HD_READY') {",
          "  setCanPublish(true);",
          "  clearInterval(timer);",
          "}",
        ],
      },
    ],
  },
  "github-notifications": {
    id: "github-notifications",
    title: "GitHub Notifications",
    appName: "GitHub",
    level: "Advanced",
    subtitle: "Check for notifications and PR updates without downloading the same data again.",
    videoUrl: "https://www.youtube.com/results?search_query=github+notifications+api+polling+etag",
    videoLabel: "GitHub polling video",
    logoSrc: "/assets/github.png",
    logoAlt: "GitHub",
    sceneType: "server",
    phoneLabel: "Developer inbox",
    goal: "Help Sam see PR reviews and notifications without overloading the API.",
    completeStatus: "Review requested",
    completeText: "Sam sees the new review request, and the client keeps polling respectfully.",
    achievement: "GitHub Polling Guide",
    xp: 220,
    statuses: ["No updates", "Checking", "Notification", "Review requested"],
    steps: [
      {
        id: "github-1",
        title: "Inbox open",
        status: "No updates",
        question: "Sam is waiting for a PR review. Should GitHub check the notification inbox periodically?",
        correctChoice: "Yes",
        ifWrong:
          "Without checking, Sam may miss a new review request until manually refreshing.",
        ifRight:
          "Correct. GitHub notifications are a natural polling use case.",
        connectionLabel: "GET inbox",
        codeTitle: "GET /notifications",
        purpose:
          "Purpose: ask GitHub whether anything changed in the developer inbox.",
        code: [
          "const res = await fetch('/notifications');",
          "const items = await res.json();",
          "setNotifications(items);",
        ],
      },
      {
        id: "github-2",
        title: "Rate limit",
        status: "Checking",
        question: "GitHub warns the app is near its rate limit. Should polling become slower?",
        correctChoice: "Yes",
        ifWrong:
          "Ignoring rate limits can make later notification checks fail.",
        ifRight:
          "Correct. Slowing down protects the app from hitting the limit.",
        connectionLabel: "slow down",
        codeTitle: "Respect rate limit",
        purpose:
          "Purpose: increase the interval when GitHub asks the client to be more careful.",
        code: [
          "if (remaining < 10) {",
          "  pollingInterval = 60000;",
          "}",
        ],
      },
      {
        id: "github-3",
        title: "Use ETag",
        status: "Checking",
        question: "To avoid downloading the same inbox again, should the next poll send the last ETag?",
        correctChoice: "Yes",
        ifWrong:
          "Without ETag, the client may download the same notification list again.",
        ifRight:
          "Correct. ETag makes polling more rate-limit friendly.",
        connectionLabel: "ETag",
        codeTitle: "Conditional request",
        purpose:
          "Purpose: ask GitHub to send data only if the inbox changed.",
        code: [
          "fetch('/notifications', {",
          "  headers: { 'If-None-Match': lastEtag }",
          "});",
        ],
      },
      {
        id: "github-4",
        title: "Review request",
        status: "Review requested",
        question: "A new review request arrives. Should the unread badge update immediately?",
        correctChoice: "Yes",
        ifWrong:
          "If the badge does not update, Sam may miss the review request.",
        ifRight:
          "Correct. Polling turns the API update into a visible notification.",
        connectionLabel: "badge",
        codeTitle: "Update badge",
        purpose:
          "Purpose: show the new notification count as soon as GitHub reports it.",
        code: [
          "if (items.length !== currentCount) {",
          "  setUnreadCount(items.length);",
          "}",
        ],
      },
    ],
  },
};
