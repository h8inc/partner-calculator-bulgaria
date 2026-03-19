import { useState } from "react";
import BarbiMen from "../barbi_men.jsx";
import ByalKonWomen from "../byal_kon_women.jsx";

export default function App() {
  const [mode, setMode] = useState("men");
  const tabs = [
    { id: "men", label: "👑 Жена мечта" },
    { id: "women", label: "🐴 Принц на бял кон" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f5f3ef", color: "#1c1917", fontFamily: "'IBM Plex Sans','Helvetica Neue',sans-serif" }}>
      <div style={{ borderBottom: "1px solid #e3dfda", background: "#ffffff", padding: "12px 18px" }}>
        <div style={{ maxWidth: "980px", margin: "0 auto", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ color: "#918b85", fontSize: "0.8rem", fontWeight: 500, marginRight: "4px" }}>Калкулатор:</span>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setMode(t.id)}
              type="button"
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "0.78rem",
                fontWeight: 600,
                border: `1px solid ${mode === t.id ? "#6b665f" : "#e3dfda"}`,
                background: mode === t.id ? "#f5f3ef" : "#ffffff",
                color: mode === t.id ? "#1c1917" : "#918b85",
                fontFamily: "inherit",
                transition: "all 0.15s",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {mode === "men" ? <BarbiMen /> : <ByalKonWomen />}
    </div>
  );
}
