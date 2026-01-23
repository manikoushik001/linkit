import { useState, useEffect, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";

function Upload() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [expiry, setExpiry] = useState("10m");
  const [maxDownloads, setMaxDownloads] = useState(1);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [now, setNow] = useState(Date.now());

  const qrRef = useRef(null);

  /* 🌗 Theme */
  useEffect(() => {
    const t = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", t);
  }, []);

  const toggleTheme = () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  };

  /* ⏱ Clock */
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);

  const fileBadge = () => {
    if (!file) return "FILE";
    if (file.type.startsWith("image")) return "IMG";
    if (file.type.startsWith("video")) return "VID";
    if (file.type.includes("pdf")) return "PDF";
    if (file.type.includes("zip")) return "ZIP";
    return "FILE";
  };

  /* ⬆ Upload */
  const handleUpload = async () => {
    if (!file) {
      setStatus("Select a file to continue");
      return;
    }

    setUploading(true);
    setStatus("Uploading…");
    setProgress(30);

    const fd = new FormData();
    fd.append("file", file);
    if (password) fd.append("password", password);
    fd.append("expiry", expiry);
    fd.append("maxDownloads", maxDownloads);

    try {
      const res = await fetch(
        "https://linkit-backend-qn0i.onrender.com/upload",
        { method: "POST", body: fd }
      );

      setProgress(80);
      const data = await res.json();
      setResult(data);
      setProgress(100);
      setStatus("");
    } catch {
      setStatus("Upload failed");
    }

    setUploading(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(result.downloadLink);
    setStatus("Link copied");
    setTimeout(() => setStatus(""), 2000);
  };

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "LinkIt-QR.png";
    a.click();
  };

  /* ⏳ Expiry text (NO permanent anymore) */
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

  return (
    <div className="page">
      <div className="card">
        <button className="theme-toggle" onClick={toggleTheme}>
          {document.documentElement.getAttribute("data-theme") === "dark"
            ? "Light"
            : "Dark"}
        </button>

        <h2>LinkIt</h2>
        <p className="subtitle">Secure. Temporary. Controlled.</p>

        <div
          className="drop-box"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            setFile(e.dataTransfer.files[0]);
          }}
        >
          {file ? (
            <>
              <div className="file-icon">{fileBadge()}</div>
              <strong>{file.name}</strong>
            </>
          ) : (
            "Drag & drop your file"
          )}
        </div>

        <input type="file" onChange={(e) => setFile(e.target.files[0])} />

        <input
          type="password"
          placeholder="Optional password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <label>
          <strong>Link lifetime</strong>
          <select value={expiry} onChange={(e) => setExpiry(e.target.value)}>
            <option value="10m">10 minutes</option>
            <option value="30m">30 minutes</option>
            <option value="1h">1 hour</option>
            <option value="6h">6 hours</option>
            <option value="12h">12 hours</option>
            <option value="24h">24 hours (max)</option>
          </select>
        </label>

        <label>
          <strong>Download limit</strong>
          <select
            value={maxDownloads}
            onChange={(e) => setMaxDownloads(Number(e.target.value))}
          >
            <option value={1}>Once</option>
            <option value={2}>Twice</option>
            <option value={5}>Five times</option>
            <option value={9999}>Unlimited</option>
          </select>
        </label>

        <button onClick={handleUpload} disabled={uploading}>
          {uploading ? "Uploading…" : "Create Link"}
        </button>

        {uploading && (
          <div className="progress">
            <div style={{ width: `${progress}%` }} />
          </div>
        )}

        {status && <p className="warning">{status}</p>}

        {result && (
          <>
            <div className="divider" />
            <p className="success">Link generated</p>
            <p>
              Expires in: <strong>{expiryText}</strong>
            </p>

            <button onClick={copyLink}>Copy link</button>

            <div ref={qrRef} className="qr-box">
              <p>Scan to download</p>
              <QRCodeCanvas
                value={result.downloadLink}
                size={180}
                level="H"
                includeMargin
              />
              <button onClick={downloadQR} style={{ marginTop: 10 }}>
                Download QR
              </button>
            </div>
          </>
        )}

        {/* About Section */}
        <div className="about">
          <strong>What is LinkIt?</strong>
          <p>
            LinkIt turns your files into secure, temporary, shareable links.
            Upload once, control access, and let the link expire automatically.
          </p>
          <p>
            <em>Link it. Share it. Forget it.</em>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Upload;
