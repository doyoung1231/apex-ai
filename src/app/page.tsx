"use client";

import { useState, useEffect } from "react";
import Sidebar      from "@/components/layout/Sidebar";
import Topbar       from "@/components/layout/Topbar";
import Dashboard    from "@/components/layout/Dashboard";
import EventFeed    from "@/components/layout/EventFeed";
import Prediction   from "@/components/layout/Prediction";
import Simulation   from "@/components/layout/Simulation";
import Sentiment    from "@/components/layout/Sentiment";
import Watchlist    from "@/components/layout/Watchlist";
import { useAppStore } from "@/store";

export default function Home() {
  const { currentPage, setCurrentPage, selectedAsset, setSelectedAsset } = useAppStore();

  const handleSelectAsset = (asset: any) => {
    setSelectedAsset(asset);
    setCurrentPage("prediction");
  };

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <Topbar currentPage={currentPage} />
        <main style={{ flex: 1, overflowY: "auto" }}>
          {currentPage === "dashboard"  && <Dashboard  onSelectAsset={handleSelectAsset} />}
          {currentPage === "events"     && <EventFeed  />}
          {currentPage === "prediction" && <Prediction asset={selectedAsset} onSelectAsset={handleSelectAsset} />}
          {currentPage === "simulation" && <Simulation />}
          {currentPage === "sentiment"  && <Sentiment  />}
          {currentPage === "watchlist"  && <Watchlist  />}
        </main>
      </div>
    </div>
  );
}
