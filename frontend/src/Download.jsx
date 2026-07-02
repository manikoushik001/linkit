import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

function Download() {
  const { filename } = useParams();

  const [fileInfo, setFileInfo] = useState(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [statusType, setStatusType] = useState(""); // "success" | "error" | "info"
  const [now, setNow] = useState(Date.now());
  const [downloading, setDownloading] = useState(false);
  const [theme, setTheme] = useState(
    document.documentElement.getAttribute("data-theme") || "light"
  );

  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  };

  useEffect(() => {
    // Dynamic API base URL resolution
    const API_BASE_URL =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1"
        ? "http://localhost:5000"
        : (import.meta.env.VITE_API_URL || "https://linkit-backend-qn0i.onrender.com");

    setMessage("Fetching file details...");
    setStatusType("info");

    fetch(`${API_BASE_URL}/meta/${filename}`)
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Link expired or file not found");
        }
        return res.json();
      })
      .then((data) => {
        setFileInfo({
          ...data,
          expiresAt: data.expiresAt ? new Date(data.expiresAt).getTime() : null,
        });
        setMessage("");
        setStatusType("");
      })
      .catch((e) => {
        setMessage(e.message);
        setStatusType("error");
      });
  }, [filename]);

  const expiryText = (() => {
    if (!fileInfo?.expiresAt) return "Never";
    const diff = fileInfo.expiresAt - now;
    if (diff <= 0) return "Expired";
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${h ? `${h}h ` : ""}${m}m ${s}s`;
  })();

  const formatSize = (bytes) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const download = async () => {
    setDownloading(true);
    setMessage("Downloading started...");
    setStatusType("info");

    // Dynamic API base URL resolution
    const API_BASE_URL =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1"
        ? "http://localhost:5000"
        : (import.meta.env.VITE_API_URL || "https://linkit-backend-qn0i.onrender.com");

    let url = `${API_BASE_URL}/download/${filename}`;
    if (password) url += `?password=${encodeURIComponent(password)}`;

    try {
      const res = await fetch(url);
      if (!res.ok) {
        const text = await res.text();
        setMessage(text || "Download failed");
        setStatusType("error");
        setDownloading(false);
        return;
      }

      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = window.URL.createObjectURL(blob);
      a.download = fileInfo.originalName;
      a.click();

      setMessage("Download completed successfully!");
      setStatusType("success");
    } catch {
      setMessage("Network error occurred during download");
      setStatusType("error");
    }

    setDownloading(false);
  };

  return (
    <div className="app-container">
      <div className="theme-toggle-container">
        <button onClick={toggleTheme} className="theme-toggle-btn" aria-label="Toggle Theme">
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </div>

      <div className="card">
        <h2>LinkIt</h2>
        <p className="subtitle">Secure temporary file download.</p>

        {fileInfo && (
          <div style={{ marginTop: 24 }}>
            <div className="form-group" style={{ background: "var(--input-bg)", padding: 16, borderRadius: 16, border: "1px solid var(--border)", marginBottom: 20 }}>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 4 }}>File Name</div>
              <div style={{ fontWeight: 700, fontSize: 16, wordBreak: "break-all" }}>{fileInfo.originalName}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8 }}>Size: <strong>{formatSize(fileInfo.size)}</strong></div>
            </div>

            <div className="form-group" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <span className="form-label" style={{ margin: 0 }}>Expires in:</span>
              <strong style={{ color: expiryText === "Expired" ? "var(--error)" : "var(--primary)", fontSize: 15 }}>
                {expiryText}
              </strong>
            </div>

            {fileInfo.password && (
              <div className="form-group">
                <label className="form-label">Password Required</label>
                <input
                  type="password"
                  placeholder="Enter file password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}

            <button
              onClick={download}
              disabled={expiryText === "Expired" || downloading}
              className="btn btn-primary"
              style={{ marginTop: 12 }}
            >
              {downloading ? "📥 Downloading..." : "📥 Download File"}
            </button>
          </div>
        )}

        {message && (
          <div className={`alert ${statusType === "error" ? "alert-error" : (statusType === "success" ? "alert-success" : "alert-success")}`} style={{ opacity: 0.9 }}>
            <span>{statusType === "error" ? "⚠️" : (statusType === "success" ? "✨" : "⌛")}</span>
            <span>{message}</span>
          </div>
        )}

        <p
          style={{
            marginTop: 32,
            fontSize: 12,
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          © {new Date().getFullYear()} LinkIt — Temporary File Sharing
        </p>
      </div>
    </div>
  );
}

export default Download;
