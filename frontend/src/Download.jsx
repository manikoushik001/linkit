import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

function Download() {
  const { filename } = useParams();

  const [fileInfo, setFileInfo] = useState(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [statusType, setStatusType] = useState("");
  const [now, setNow] = useState(Date.now());
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    fetch(`https://linkit-backend-qn0i.onrender.com/meta/${filename}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Link expired or file not found");
        return res.json();
      })
      .then((data) => {
        setFileInfo({
          ...data,
          expiresAt: data.expiresAt
            ? new Date(data.expiresAt).getTime()
            : null,
        });
      })
      .catch((e) => {
        setMessage(e.message);
        setStatusType("error");
      });
  }, [filename]);

  const expiryText = (() => {
    if (!fileInfo?.expiresAt) return "Expired";
    const diff = fileInfo.expiresAt - now;
    if (diff <= 0) return "Expired";
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${h ? `${h}h ` : ""}${m}m ${s}s`;
  })();

  const download = async () => {
    setDownloading(true);
    setMessage("");
    setStatusType("");

    let url = `https://linkit-backend-qn0i.onrender.com/download/${filename}`;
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

      setMessage("Download completed successfully");
      setStatusType("success");
    } catch {
      setMessage("Network error during download");
      setStatusType("error");
    }

    setDownloading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#def6fc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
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
        <h2>LinkIt</h2>
        <p style={{ color: "#475569" }}>Secure file download</p>

        {fileInfo && (
          <>
            <p>
              <strong>File:</strong> {fileInfo.originalName}
            </p>
            <p>
              <strong>Size:</strong>{" "}
              {(fileInfo.size / 1024).toFixed(2)} KB
            </p>

            <hr style={{ margin: "16px 0" }} />

            <p>
              Expires in:{" "}
              <strong
                style={{
                  color: expiryText === "Expired" ? "#dc2626" : "",
                }}
              >
                {expiryText}
              </strong>
            </p>

            <input
              type="password"
              placeholder="Enter password (if required)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              onClick={download}
              disabled={expiryText === "Expired" || downloading}
              style={{
                background: "#22e656",
                border: "none",
                borderRadius: 10,
                padding: 12,
                fontWeight: 600,
                cursor: "pointer",
                marginTop: 10,
              }}
            >
              {downloading ? "Downloading…" : "Download"}
            </button>
          </>
        )}

        {message && (
          <p
            style={{
              marginTop: 16,
              fontWeight: 600,
              color: statusType === "error" ? "#dc2626" : "#16a34a",
            }}
          >
            {message}
          </p>
        )}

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

export default Download;
