import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" className="notfound">
      <div>
        <p
          className="mono"
          style={{
            fontSize: 12,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--muted)",
          }}
        >
          Error 404 · Wrong door
        </p>
        <h1 className="display" style={{ marginTop: 18 }}>
          404
        </h1>
        <p
          style={{
            marginTop: 18,
            maxWidth: "42ch",
            color: "var(--ink-2)",
            fontSize: 17,
            lineHeight: 1.65,
          }}
        >
          This door doesn&apos;t lead anywhere. Let&apos;s get you back to the hall.
        </p>
        <div style={{ marginTop: 28, display: "flex", justifyContent: "center" }}>
          <Link href="/" className="pill pill-solid">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to the portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}
