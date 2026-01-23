import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Download() {
  const { filename } = useParams();
  const navigate = useNavigate();

  const [info, setInfo] = useState(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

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

  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    fetch(`https://linkit-backend-qn0i.onrender.com/meta/${filename}`)

      .then(async (r) => {
        if (!r.ok) throw new Error("File not found");
        return r.json();
      })
      .then((d) =>
        setInfo({
          ...d,
          expiresAt: d.expiresAt ? new Date(d.expiresAt).getTime() : null,
        })
      )
      .catch((e) => setError(e.message));
  }, [filename]);

  const expiryText = (() => {
    if (!info?.expiresAt) return "Permanent";
    const diff = info.expiresAt - now;
    if (diff <= 0) return "Expired";
    return `${Math.floor(diff / 60000)}m ${Math.floor(
      (diff % 60000) / 1000
    )}s`;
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
      <div className="page">
        <div className="card">
          <p className="error">{error}</p>
          <button onClick={() => navigate("/")}>Go back</button>
        </div>
      </div>
    );

  if (!info)
    return (
      <div className="page">
        <div className="card">Loading…</div>
      </div>
    );

  return (
    <div className="page">
      <div className="card">
        <button className="theme-toggle" onClick={toggleTheme}>
          {document.documentElement.getAttribute("data-theme") === "dark"
            ? "Light"
            : "Dark"}
        </button>

        <h2>Download</h2>

        <p><strong>File:</strong> {info.originalName}</p>
        <p><strong>Size:</strong> {(info.size / 1024).toFixed(2)} KB</p>

        <div className="divider" />

        <p>
          Expires in:{" "}
          <span className={expiryText === "Expired" ? "error" : ""}>
            {expiryText}
          </span>
        </p>

        <input
          type="password"
          placeholder="Password (if required)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={download} disabled={expiryText === "Expired"}>
          Download
        </button>

        <p className="warning">Download limits are enforced</p>
      </div>
    </div>
  );
}

export default Download;
