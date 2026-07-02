import { useState, useEffect, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";

function Upload() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [expiry, setExpiry] = useState("10m");
  const [maxDownloads, setMaxDownloads] = useState(1);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState(""); // "success" | "error" | "info"
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [theme, setTheme] = useState(
    document.documentElement.getAttribute("data-theme") || "light"
  );

  const qrRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const fileBadge = () => {
    if (!file) return { label: "FILE", className: "badge" };
    const type = file.type.toLowerCase();
    if (type.startsWith("image/")) return { label: "IMAGE", className: "badge badge-image" };
    if (type.startsWith("video/")) return { label: "VIDEO", className: "badge badge-video" };
    if (type.includes("pdf")) return { label: "PDF", className: "badge badge-pdf" };
    if (type.includes("zip") || type.includes("rar") || type.includes("tar") || type.includes("compressed")) {
      return { label: "ZIP/ARCHIVE", className: "badge badge-zip" };
    }
    return { label: "FILE", className: "badge" };
  };

  const handleUpload = async () => {
    if (!file) {
      setStatus("Please select a file to continue");
      setStatusType("error");
      return;
    }

    setUploading(true);
    setStatus("Uploading your file...");
    setStatusType("info");
    setProgress(20);

    const fd = new FormData();
    fd.append("file", file);
    if (password) fd.append("password", password);
    fd.append("expiry", expiry);
    fd.append("maxDownloads", maxDownloads);

    try {
      setProgress(50);
      
      // Dynamic API base URL resolution
      const API_BASE_URL =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
          ? "http://localhost:5000"
          : (import.meta.env.VITE_API_URL || "https://linkit-backend-qn0i.onrender.com");

      const res = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        body: fd,
      });

      setProgress(85);
      const data = await res.json();
      
      if (res.ok) {
        setResult(data);
        setStatus("Upload completed successfully!");
        setStatusType("success");
      } else {
        setStatus(data.error || "Upload failed");
        setStatusType("error");
      }
      setProgress(100);
    } catch (err) {
      setStatus("Upload failed. Make sure the backend server is running.");
      setStatusType("error");
      setProgress(0);
    }

    setUploading(false);
  };

  const copyLink = () => {
    if (!result?.downloadLink) return;
    navigator.clipboard.writeText(result.downloadLink);
    setStatus("Link copied to clipboard!");
    setStatusType("success");
    setTimeout(() => {
      setStatus("");
      setStatusType("");
    }, 3000);
  };

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `LinkIt-${file?.name || "QR"}.png`;
    a.click();
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const expiryText = result
    ? (() => {
        const diff = new Date(result.expiresAt).getTime() - now;
        if (diff <= 0) return "Expired";
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        return `${h ? `${h}h ` : ""}${m}m ${s}s`;
      })()
    : "";

  const badgeInfo = fileBadge();

  return (
    <div className="app-container">
      <div className="theme-toggle-container">
        <button onClick={toggleTheme} className="theme-toggle-btn" aria-label="Toggle Theme">
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </div>

      <div className="card">
        <h2>LinkIt</h2>
        <p className="subtitle" style={{ marginBottom: 20 }}>Secure, temporary, controlled file sharing.</p>

        <div className="info-sidebar">
          <strong>About LinkIt</strong>
          <p style={{ marginTop: 4, fontSize: 13 }}>
            Share files as secure links with customized password protection, 
            download limits, and automatic expiration. No accounts required.
          </p>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              setFile(e.dataTransfer.files[0]);
            }
          }}
          className="dropzone"
        >
          <div className="dropzone-icon">
            {file ? "📄" : "📤"}
          </div>
          {file ? (
            <div>
              <span className={badgeInfo.className}>{badgeInfo.label}</span>
              <div style={{ fontWeight: 600, marginTop: 4, wordBreak: "break-all" }}>
                {file.name}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                {formatSize(file.size)}
              </div>
            </div>
          ) : (
            <div>
              <strong style={{ color: "var(--primary)" }}>Drag & drop file</strong>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
                or click to browse local files
              </div>
            </div>
          )}
        </div>

        <div className="file-input-wrapper" style={{ display: "none" }}>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                setFile(e.target.files[0]);
              }
            }} 
          />
        </div>

        <div className="form-group">
          <label className="form-label">Password protection (optional)</label>
          <input
            type="password"
            placeholder="Set a password to restrict access"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label className="form-label">Link lifetime</label>
            <select value={expiry} onChange={(e) => setExpiry(e.target.value)}>
              <option value="10m">10 minutes</option>
              <option value="30m">30 minutes</option>
              <option value="1h">1 hour</option>
              <option value="6h">6 hours</option>
              <option value="12h">12 hours</option>
              <option value="24h">24 hours (max)</option>
            </select>
          </div>
          <div>
            <label className="form-label">Download limit</label>
            <select
              value={maxDownloads}
              onChange={(e) => setMaxDownloads(Number(e.target.value))}
            >
              <option value={1}>1 download</option>
              <option value={2}>2 downloads</option>
              <option value={5}>5 downloads</option>
              <option value={9999}>Unlimited</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleUpload}
          disabled={uploading}
          className="btn btn-primary"
          style={{ marginTop: 8 }}
        >
          {uploading ? (
            <>
              <span className="spinner">⌛</span> Uploading...
            </>
          ) : (
            <>
              ⚡ Create Link
            </>
          )}
        </button>

        {uploading && (
          <div className="progress-container">
            <div className="progress-track">
              <div className="progress-bar" style={{ width: `${progress}%` }}></div>
            </div>
            <div style={{ textAlign: "right", fontSize: 12, marginTop: 4, color: "var(--text-muted)" }}>
              {progress}%
            </div>
          </div>
        )}

        {status && (
          <div className={`alert ${statusType === "error" ? "alert-error" : "alert-success"}`}>
            <span>{statusType === "error" ? "⚠️" : "✨"}</span>
            <span>{status}</span>
          </div>
        )}

        {result && (
          <div className="results-card">
            <h3 style={{ fontSize: 18, marginBottom: 12 }}>✨ Link Generated Successfully!</h3>
            
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label className="form-label">Share link</label>
              <input
                type="text"
                readOnly
                value={result.downloadLink}
                onClick={(e) => e.target.select()}
                style={{ cursor: "pointer", background: "var(--input-bg)" }}
              />
            </div>

            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
              This link will expire in <strong>{expiryText}</strong> or after reaching the download limit.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginBottom: 20 }}>
              <button onClick={copyLink} className="btn btn-success">
                📋 Copy Link
              </button>
            </div>

            <div ref={qrRef} className="qr-wrapper">
              <p style={{ fontSize: 12, fontWeight: 600, color: "#1e293b", marginBottom: 8, textAlign: "center" }}>
                Scan to download
              </p>
              <QRCodeCanvas
                value={result.downloadLink}
                size={160}
                level="H"
                includeMargin={false}
              />
              <button
                onClick={downloadQR}
                className="btn btn-secondary"
                style={{ marginTop: 12, padding: "8px 12px", fontSize: 13 }}
              >
                💾 Download QR
              </button>
            </div>
          </div>
        )}

        <p
          style={{
            marginTop: 28,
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

export default Upload;
