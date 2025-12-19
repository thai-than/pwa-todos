import { useState, useEffect } from "react";
import { networkDetector } from "../network/networkDetector";
import { syncEngine } from "../sync/syncEngine";

export function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(networkDetector.isOnline);
  const [syncStatus, setSyncStatus] = useState<
    "syncing" | "synced" | "failed" | "idle"
  >("idle");

  useEffect(() => {
    const unsubNetwork = networkDetector.subscribe(setIsOnline);
    const unsubSync = syncEngine.subscribe(setSyncStatus);

    return () => {
      unsubNetwork();
      unsubSync();
    };
  }, []);

  return (
    <div className="network-status">
      <div className={`status-badge ${isOnline ? "online" : "offline"}`}>
        {isOnline ? "🟢 Online" : "🔴 Offline"}
      </div>

      {syncStatus === "syncing" && (
        <div className="sync-badge syncing">⏳ Syncing...</div>
      )}

      {syncStatus === "synced" && (
        <div className="sync-badge synced">✅ Synced</div>
      )}

      {syncStatus === "failed" && (
        <div className="sync-badge failed">❌ Sync failed</div>
      )}
    </div>
  );
}
