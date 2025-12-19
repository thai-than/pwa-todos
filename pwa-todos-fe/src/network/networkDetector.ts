type NetworkStatusListener = (online: boolean) => void;

class NetworkDetector {
  private listeners: NetworkStatusListener[] = [];
  private _isOnline: boolean = navigator.onLine;

  constructor() {
    window.addEventListener("online", this.handleOnline);
    window.addEventListener("offline", this.handleOffline);
    // Test actual connectivity on startup
    this.testConnectivity();
  }

  private testConnectivity = async () => {
    try {
      const response = await fetch("/health", { 
        method: "HEAD",
        cache: "no-store"
      });
      const isOnline = response.ok;
      if (this._isOnline !== isOnline) {
        this._isOnline = isOnline;
        this.notifyListeners(isOnline);
      }
    } catch (error) {
      console.log("Health check failed:", error);
      if (this._isOnline) {
        this._isOnline = false;
        this.notifyListeners(false);
      }
    }
  };

  private handleOnline = () => {
    this._isOnline = true;
    this.notifyListeners(true);
  };

  private handleOffline = () => {
    this._isOnline = false;
    this.notifyListeners(false);
  };

  private notifyListeners(online: boolean) {
    this.listeners.forEach((listener) => listener(online));
  }

  get isOnline(): boolean {
    return this._isOnline;
  }

  subscribe(listener: NetworkStatusListener): () => void {
    this.listeners.push(listener);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const networkDetector = new NetworkDetector();
