import type { QuestId, QuestLevel } from "../protocol-quest/questContent";

export interface ArcadeCardDefinition {
  id: QuestId;
  title: string;
  route: string;
  status: "Unlocked";
  theme: string;
  steps: number;
  logoSrc: string;
  logoAlt: string;
  description: string;
  difficulty: QuestLevel;
  prerequisites: string[];
  futureMission: string;
}

export const arcades: ArcadeCardDefinition[] = [
  {
    id: "swiggy-food",
    title: "Swiggy Food Status",
    route: "/arcades/swiggy-food",
    status: "Unlocked",
    theme: "Food delivery polling",
    steps: 5,
    logoSrc: "/assets/swiggy.png",
    logoAlt: "Swiggy",
    description:
      "The phone checks every few seconds until the food moves from placed to delivered.",
    difficulty: "Easy",
    prerequisites: ["Request", "Response", "Timer"],
    futureMission:
      "Choose five decisions to understand basic GET status polling.",
  },
  {
    id: "amazon-checkout",
    title: "Amazon Checkout",
    route: "/arcades/amazon-checkout",
    status: "Unlocked",
    theme: "Payment and checkout status",
    steps: 4,
    logoSrc: "/assets/amazon.jpeg",
    logoAlt: "Amazon",
    description:
      "The checkout page checks whether payment is pending, confirmed, or ready to show the order.",
    difficulty: "Intermediate",
    prerequisites: ["Pending state", "Timer", "Final state"],
    futureMission:
      "Choose four decisions to understand checkout status polling.",
  },
  {
    id: "youtube-processing",
    title: "YouTube Processing",
    route: "/arcades/youtube-processing",
    status: "Unlocked",
    theme: "Background job polling",
    steps: 4,
    logoSrc: "/assets/youtube.jpeg",
    logoAlt: "YouTube",
    description:
      "YouTube Studio checks whether an uploaded video is still processing or ready.",
    difficulty: "Intermediate",
    prerequisites: ["Job ID", "Progress state", "Interval"],
    futureMission:
      "Choose four decisions to understand background job polling.",
  },
  {
    id: "github-notifications",
    title: "GitHub Notifications",
    route: "/arcades/github-notifications",
    status: "Unlocked",
    theme: "Notification API polling",
    steps: 4,
    logoSrc: "/assets/github.png",
    logoAlt: "GitHub",
    description:
      "GitHub checks for notifications, review requests, and pull-request updates.",
    difficulty: "Advanced",
    prerequisites: ["Notifications API", "ETag", "Rate limits"],
    futureMission:
      "Choose four decisions to understand rate-limit friendly polling.",
  },
];
