import { useRegisterSW } from "virtual:pwa-register/react";

export function PwaStatus() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!offlineReady && !needRefresh) {
    return null;
  }

  return (
    <div className="pwa-toast no-print" role="status" aria-live="polite">
      <span className="pwa-toast-text">
        {offlineReady ? "Ready to work offline." : "New version available."}
      </span>
      <div className="pwa-toast-actions">
        {needRefresh && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => updateServiceWorker(true)}
          >
            Reload
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setOfflineReady(false);
            setNeedRefresh(false);
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
