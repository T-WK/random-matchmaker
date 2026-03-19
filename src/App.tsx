import { TournamentProvider } from "./state/TournamentProvider";
import { useHashRoute } from "./hooks/useHashRoute";
import { TournamentBuilderPage } from "./pages/TournamentBuilderPage";
import { TournamentPlayPage } from "./pages/TournamentPlayPage";
import { TournamentSetupPage } from "./pages/TournamentSetupPage";

function AppContent() {
  const { route, navigate } = useHashRoute();

  if (route === "builder") {
    return (
      <TournamentBuilderPage
        onBack={() => navigate("setup")}
        onComplete={() => navigate("play")}
        onMissingSetup={() => navigate("setup", true)}
      />
    );
  }

  if (route === "play") {
    return (
      <TournamentPlayPage
        onBackToBuilder={() => navigate("builder")}
        onMissingSetup={() => navigate("setup", true)}
        onMissingBracket={() => navigate("builder", true)}
        onNewTournament={() => navigate("setup", true)}
      />
    );
  }

  return (
    <TournamentSetupPage
      onStart={() => navigate("builder")}
    />
  );
}

export default function App() {
  return (
    <TournamentProvider>
      <AppContent />
    </TournamentProvider>
  );
}
