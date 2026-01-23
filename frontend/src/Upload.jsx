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

  /* ⏱ Clock (feature untouched) */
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

  /* ⬆ Upload (logic untouched) */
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

  /* ⏳ Expiry text (logic untouched) */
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
    <div
      style={{
        minHeight: "100vh",
        background: "#def6fc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        padding: 20,
      }}
    >
      {/* About LinkIt (Top Right) */}
      <div
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          maxWidth: 320,
          fontSize: 14,
          lineHeight: 1.6,
        }}
      >
        <strong>About LinkIt</strong>
        <p>
          LinkIt makes your files shareable as secure, temporary links.
          No accounts. No tracking. Full control over access.
        </p>
        <p>
          <strong style={{ color: "#0f766e" }}>Just LinkIt.</strong>
        </p>
        <p style={{ fontSize: 13 }}>
          🔓 Open source • No login / signup required
        </p>
      </div>

      {/* Main Card */}
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          background: "#ffffff",
          padding: 28,
          borderRadius: 18,
          boxShadow: "0 25px 50px rgba(0,0,0,0.12)",
        }}
      >
        <h2 style={{ marginTop: 0 }}>LinkIt</h2>
        <p style={{ marginTop: 4, color: "#475569" }}>
          Secure. Temporary. Controlled.
        </p>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            setFile(e.dataTransfer.files[0]);
          }}
          style={{
            border: "2px dashed #cbd5e1",
            borderRadius: 14,
            padding: 30,
            textAlign: "center",
            marginBottom: 16,
            color: "#475569",
          }}
        >
          {file ? (
            <>
              <div style={{ fontWeight: 600 }}>{fileBadge()}</div>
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

        <button
          onClick={handleUpload}
          disabled={uploading}
          style={{
            background: "#aff0d5",
            border: "none",
            borderRadius: 10,
            padding: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {uploading ? "Uploading…" : "Create Link"}
        </button>

        {uploading && (
          <div style={{ marginTop: 10 }}>
            <div
              style={{
                height: 8,
                background: "#e5e7eb",
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: "100%",
                  background: "#86efac",
                }}
              />
            </div>
          </div>
        )}

        {status && (
          <p style={{ marginTop: 10, fontSize: 13 }}>{status}</p>
        )}

        {result && (
          <>
            <hr style={{ margin: "20px 0" }} />
            <p style={{ fontWeight: 600 }}>Link generated</p>
            <p>
              Expires in: <strong>{expiryText}</strong>
            </p>

            <button
              onClick={copyLink}
              style={{
                background: "#aff0d5",
                border: "none",
                borderRadius: 10,
                padding: 10,
                marginBottom: 12,
              }}
            >
              Copy link
            </button>

            <div ref={qrRef} style={{ textAlign: "center" }}>
              <p>Scan to download</p>
              <QRCodeCanvas
                value={result.downloadLink}
                size={180}
                level="H"
                includeMargin
              />
              <button
                onClick={downloadQR}
                style={{
                  marginTop: 10,
                  background: "#aff0d5",
                  border: "none",
                  borderRadius: 10,
                  padding: 8,
                }}
              >
                Download QR
              </button>
            </div>
          </>
        )}

        {/* Footer */}
        <p
          style={{
            marginTop: 24,
            fontSize: 12,
            textAlign: "center",
            color: "#64748b",
          }}
        >
          © {new Date().getFullYear()} LinkIt — Open-source file sharing
        </p>
      </div>
    </div>
  );
}

export default Upload;
