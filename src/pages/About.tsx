import { Link } from "react-router-dom";
import {
  useStorefrontConfigStore,
  DEFAULT_CONFIG,
} from "../store/storefrontConfigStore";

export default function About() {
  const { config } = useStorefrontConfigStore();
  const { hero, story, philosophy, standards, cta } =
    config.about ?? DEFAULT_CONFIG.about;

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative flex items-end overflow-hidden min-h-[70vh]">
        <img
          src={hero.image}
          alt="Japanese garden"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(10,8,6,0.78) 0%, rgba(0,0,0,0.15) 60%, transparent 100%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
          <p className="text-xs tracking-widest uppercase mb-4 text-primary">
            {hero.badge}
          </p>
          <h1 className="font-shippori text-5xl md:text-7xl text-white leading-tight max-w-2xl whitespace-pre-line">
            {hero.title}
          </h1>
        </div>
      </section>

      {/* ── Story ── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-shizen-border">
        <div className="flex flex-col justify-center px-8 md:px-16 lg:px-24 py-20 order-2 lg:order-1 bg-washi">
          <p className="text-xs tracking-widest uppercase mb-6 text-primary">
            {story.badge}
          </p>
          <h2 className="font-shippori text-3xl md:text-4xl leading-snug mb-6 text-ink whitespace-pre-line">
            {story.title}
          </h2>
          <div className="space-y-4 max-w-md">
            {story.paragraphs.map((p, i) => (
              <p key={i} className="text-sm leading-7 text-ink-muted">
                {p}
              </p>
            ))}
          </div>
        </div>
        <div className="overflow-hidden order-1 lg:order-2 min-h-[480px]">
          <img
            src="https://images.unsplash.com/photo-1599598425947-5202edd56bdb?w=900&h=700&fit=crop&crop=center"
            alt="Bonsai"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* ── Philosophy ── */}
      <section className="bg-washi">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center mb-16">
            <p className="text-xs tracking-widest uppercase mb-4 text-primary">
              {philosophy.badge}
            </p>
            <h2 className="font-shippori text-3xl md:text-4xl text-ink">
              {philosophy.title}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-shizen-border">
            {philosophy.pillars.map((p) => (
              <div
                key={p.kanji}
                className="px-10 py-12 border-r border-b border-shizen-border"
              >
                <p className="font-shippori text-5xl mb-1 text-primary">
                  {p.kanji}
                </p>
                <p className="text-xs  uppercase mb-6 text-ink-muted">
                  {p.reading}
                </p>
                <h3 className="font-shippori text-xl mb-3 text-ink">
                  {p.title}
                </h3>
                <p className="text-sm leading-7 text-ink-muted">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Standards ── */}
      <section className="bg-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="mb-16">
            <p className="text-xs tracking-widest uppercase mb-4 text-primary">
              {standards.badge}
            </p>
            <h2 className="font-shippori text-3xl md:text-4xl text-washi">
              {standards.title}
            </h2>
          </div>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-0"
            style={{
              borderTop: "1px solid #333",
              borderLeft: "1px solid #333",
            }}
          >
            {standards.values.map((v) => (
              <div
                key={v.no}
                className="px-10 py-10"
                style={{
                  borderRight: "1px solid #333",
                  borderBottom: "1px solid #333",
                }}
              >
                <p
                  className="font-shippori text-3xl mb-5"
                  style={{ color: "#333" }}
                >
                  {v.no}
                </p>
                <h3 className="font-shippori text-xl mb-3 text-washi">
                  {v.title}
                </h3>
                <p className="text-sm leading-7 text-ink-muted">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="text-center py-28 px-4 bg-washi border-t border-shizen-border">
        <p className="text-xs tracking-widest uppercase mb-6 text-primary">
          {cta.badge}
        </p>
        <h2 className="font-shippori text-4xl md:text-5xl mb-4 text-ink">
          {cta.title}
        </h2>
        <p className="text-sm mb-10 max-w-sm mx-auto leading-7 text-ink-muted">
          {cta.subtitle}
        </p>
        <div className="flex items-center justify-center gap-6 flex-wrap">
          <Link
            to="/products"
            className="px-8 py-3 text-xs tracking-widest uppercase transition-opacity hover:opacity-75 bg-ink text-washi"
          >
            {cta.btnPrimary}
          </Link>
          <Link
            to="/login"
            className="text-xs tracking-widest uppercase border-b pb-0.5 text-ink border-ink"
          >
            {cta.btnSecondary}
          </Link>
        </div>
      </section>
    </>
  );
}
