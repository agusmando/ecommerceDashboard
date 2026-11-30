
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";

  // Origen de la API (VITE_API_URL): preconnect para adelantar el handshake
  // TLS de la primera llamada. En dev va vacío (proxy /api del mismo origen).
  const apiOrigin = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
  if (apiOrigin && apiOrigin !== window.location.origin) {
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = apiOrigin;
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
  }

  createRoot(document.getElementById("root")!).render(<App />);
  