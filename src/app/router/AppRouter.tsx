import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "../../components/common/AppLayout";
import { ArcadeMapPage } from "../../features/arcade-map/ArcadeMapPage";
import { AchievementsPage } from "../../features/achievements/AchievementsPage";
import { ProgressPage } from "../../features/progress/ProgressPage";
import { HomePage } from "../../features/arcade-map/HomePage";
import { LongPollingQuestPage } from "../../features/protocol-quest/LongPollingQuestPage";
import { ProtocolQuestPage } from "../../features/protocol-quest/ProtocolQuestPage";
import { ShortPollingQuestPage } from "../../features/protocol-quest/ShortPollingQuestPage";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/arcades/swiggy-food" element={<ProtocolQuestPage questId="swiggy-food" />} />
      <Route path="/arcades/amazon-checkout" element={<ProtocolQuestPage questId="amazon-checkout" />} />
      <Route path="/arcades/youtube-processing" element={<ProtocolQuestPage questId="youtube-processing" />} />
      <Route path="/arcades/github-notifications" element={<ProtocolQuestPage questId="github-notifications" />} />
      <Route path="/arcades/short-polling" element={<ShortPollingQuestPage />} />
      <Route path="/arcades/long-polling" element={<LongPollingQuestPage />} />
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/arcades" element={<ArcadeMapPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
