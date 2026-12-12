"use client";
// Review only: shows a page inside a 390 by 664 frame, the size of a common phone screen with Safari's bars.
// Open as /preview/phone-frame?p=/preview/phone-1
import { useEffect, useState } from "react";

export default function Page() {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("p") || "/";
    setSrc(p.startsWith("/") && !p.startsWith("//") ? p : "/");
  }, []);
  return (
    <div style={{ padding: 8, background: "#888", minHeight: "100vh" }}>
      <meta name="robots" content="noindex" />
      {src && <iframe title="Phone size view" src={src} style={{ width: 390, height: 664, border: 0, background: "#fff", display: "block" }} />}
    </div>
  );
}
