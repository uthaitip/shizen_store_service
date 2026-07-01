import { Link } from "react-router-dom";
import {
  useStorefrontDataStore,
  type StoreCollection,
} from "../store/storefrontDataStore";

function FeaturedCollection({ col }: { col: StoreCollection }) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-shizen-border">
      <div className="relative overflow-hidden order-1 min-h-[520px]">
        <img
          src={col.image}
          alt={col.name}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&h=700&fit=crop";
          }}
        />
        <div className="absolute top-6 left-6 px-3 py-1 text-xs  uppercase bg-primary text-ink">
          おすすめ · Featured
        </div>
      </div>
      <div className="flex flex-col justify-center px-10 md:px-16 py-16 order-2 bg-washi">
        <p className="text-xs tracking-widest uppercase mb-6 text-primary">
          {col.tag}
        </p>
        <p className="font-shippori text-5xl mb-2 text-shizen-border">
          {col.nameJp}
        </p>
        <h2 className="font-shippori text-3xl mb-4 text-ink">{col.name}</h2>
        <p className="text-sm leading-7 mb-6 max-w-xs text-ink-muted">
          {col.desc}
        </p>
        <p className="text-xs mb-8 text-ink-muted">{col.items} รายการ</p>
        <Link
          to={`/products?collection=${col.id}`}
          className="self-start px-8 py-3 text-xs tracking-widest uppercase transition-opacity hover:opacity-75 bg-ink text-washi"
        >
          ดูคอลเลกชัน
        </Link>
      </div>
    </section>
  );
}

function CollectionCard({ col }: { col: StoreCollection }) {
  return (
    <Link
      to={`/products?collection=${col.id}`}
      className="group block border-r border-b border-shizen-border"
    >
      <div className="overflow-hidden" style={{ aspectRatio: "4/3" }}>
        <img
          src={col.image}
          alt={col.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&h=700&fit=crop";
          }}
        />
      </div>
      <div className="px-7 py-6 transition-colors duration-300 group-hover:bg-white bg-washi">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="font-shippori text-2xl leading-none mb-1 text-shizen-border">
              {col.nameJp}
            </p>
            <h3 className="font-shippori text-lg text-ink">{col.name}</h3>
          </div>
          <span className="text-xs tracking-widest uppercase shrink-0 mt-1 px-2 py-1 border border-shizen-border text-ink-muted">
            {col.tag}
          </span>
        </div>
        <p className="text-xs leading-6 line-clamp-2 mb-4 text-ink-muted">
          {col.desc}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-ink-muted">{col.items} รายการ</span>
          <span className="text-xs  uppercase border-b pb-px text-ink border-ink">
            ดูเพิ่ม →
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function Collections() {
  const { collections } = useStorefrontDataStore();
  const featured = collections.find((c) => c.featured) ?? collections[0];
  const rest = collections.filter((c) => c.id !== featured?.id);

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 flex items-end justify-between flex-wrap gap-4 border-b border-shizen-border">
        <div>
          <p className="text-xs tracking-widest uppercase mb-3 text-primary">
            コレクション
          </p>
          <h1 className="font-shippori text-4xl md:text-5xl text-ink">
            คอลเลกชัน
          </h1>
        </div>
        <p className="text-sm max-w-xs leading-6 pb-1 text-ink-muted">
          สินค้าที่คัดสรรตามธีมและความต้องการ
          เพื่อให้คุณค้นหาสิ่งที่ใช่ได้ง่ายขึ้น
        </p>
      </div>

      {featured && <FeaturedCollection col={featured} />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center gap-6 mb-10">
          <span className="font-shippori text-2xl shrink-0 text-primary">
            全て
          </span>
          <div className="flex-1 h-px bg-shizen-border" />
          <span className="text-xs  uppercase shrink-0 text-ink-muted">
            All Collections
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-shizen-border">
          {rest.map((col) => (
            <CollectionCard key={col.id} col={col} />
          ))}
        </div>
      </div>
    </>
  );
}
