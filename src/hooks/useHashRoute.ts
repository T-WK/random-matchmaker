import { useCallback, useEffect, useState } from "react";

import type { AppRoute } from "../types/tournament";

const routeHashMap: Record<AppRoute, string> = {
  setup: "#/",
  builder: "#/builder",
  play: "#/play",
};

function parseHash(hashValue: string): AppRoute {
  switch (hashValue) {
    case "#/builder":
      return "builder";
    case "#/play":
      return "play";
    case "#/":
    case "":
    default:
      return "setup";
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHash(window.location.hash),
  );

  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/");
      setRoute("setup");
    }

    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, replace = false) => {
    const nextHash = routeHashMap[nextRoute];

    if (replace) {
      window.history.replaceState(null, "", nextHash);
      setRoute(nextRoute);
      return;
    }

    window.location.hash = nextHash;
  }, []);

  return {
    route,
    navigate,
  };
}
