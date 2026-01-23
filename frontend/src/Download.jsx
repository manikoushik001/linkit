import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Download() {
  const { filename } = useParams();
  const navigate = useNavigate();

  const [fileInfo, setFileInfo] = useState(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    fetch(`https://linkit-backend-qn0i.onrender.com/meta/${filename}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("File not found");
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
      .catch((e) => setError(e.message));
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

  useEffect(() => {
    if (expiryText === "Expired") {
      setTimeout(() => navigate("/"), 5000);
    }
  }, [expiryText, navigate]);

  const download = () => {
    let url = `https://linkit-backend-qn0i.onrender.com/download/${filename}`;
    if (password) url += `?password=${encodeURIComponent(password)}`;
    window.location.href = url;
  };

  if (error)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#def6fc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            padding: 30,
            borderRadius: 18,
            boxShadow: "0 25px 50px rgba(0,0,0,0.12)",
            maxWidth: 420,
            width: "100%",
            textAlign: "center",
          }}
        >
          <h2>LinkIt</h2>
          <p>{error}</p>
          <button
            onClick={() => navigate("/")}
            style={{
              background: "#22e656",
              border: "none",
              borderRadius: 10,
              padding: 10,
              marginTop: 12,
            }}
          >
            Go back
          </button>
          <p
            style={{
              marginTop: 24,
              fontSize: 12,
              color: "#64748b",
            }}
          >
            © {new Date().getFullYear()} LinkIt — Open-source file sharing
          </p>
        </div>
      </div>
    );

  if (!fileInfo)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#def6fc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            padding: 30,
            borderRadius: 18,
            boxShadow: "0 25px 50px rgba(0,0,0,0.12)",
            maxWidth: 420,
            width: "100%",
            textAlign: "center",
          }}
        >
          <p>Loading…</p>
        </div>
      </div>
    );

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
          <strong style={{ color: expiryText === "Expired" ? "#dc2626" : "" }}>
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
          disabled={expiryText === "Expired"}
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
          Download
        </button>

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
