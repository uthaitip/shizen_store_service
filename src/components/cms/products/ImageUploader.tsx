export type ImgEntry = { src: string; file: File };

interface Props {
  images: ImgEntry[];
  primaryIdx: number;
  onAdd: (entries: ImgEntry[]) => void;
  onRemove: (idx: number) => void;
  onSetPrimary: (idx: number) => void;
}

export default function ImageUploader({
  images,
  primaryIdx,
  onAdd,
  onRemove,
  onSetPrimary,
}: Props) {
  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onAdd(
      Array.from(files).map((f) => ({ src: URL.createObjectURL(f), file: f })),
    );
  };

  return (
    <div>
      <label className="block text-xs  uppercase text-ink-muted mb-1.5">
        รูปภาพ
      </label>
      {images.length > 0 ? (
        <div className="grid grid-cols-4 gap-2">
          {images.map((img, idx) => {
            const isPrimary = idx === primaryIdx;
            return (
              <div
                key={idx}
                onClick={() => onSetPrimary(idx)}
                className={`relative aspect-square cursor-pointer overflow-hidden border-2 ${isPrimary ? "border-primary" : "border-shizen-border"}`}
              >
                <img
                  src={img.src}
                  alt=""
                  className="w-full h-full object-cover block"
                />
                {isPrimary && (
                  <div className="absolute top-0 left-0 bg-primary text-white font-bold px-1.5 py-0.5 text-xs tracking-widest">
                    หลัก
                  </div>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(idx);
                  }}
                  className="absolute top-[2px] right-[2px] w-[18px] h-[18px] bg-black/55 border-none cursor-pointer flex items-center justify-center text-white p-0"
                >
                  <i className="ti ti-x text-xs" />
                </button>
              </div>
            );
          })}
          <label className="aspect-square border border-dashed border-shizen-border cursor-pointer flex flex-col items-center justify-center gap-1 text-ink-muted bg-washi">
            <i className="ti ti-plus text-base" />
            <span className="text-xs tracking-widest">เพิ่ม</span>
            <input
              type="file"
              multiple
              accept="image/*"
              hidden
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        </div>
      ) : (
        <label
          className="flex flex-col items-center justify-center gap-2 px-4 py-7 border border-dashed border-shizen-border bg-washi cursor-pointer"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
        >
          <i className="ti ti-photo-up text-ink-muted text-3xl" />
          <div className="text-center">
            <p className="text-xs text-ink-muted m-0">
              คลิกเพื่ออัปโหลด หรือลากวางที่นี่
            </p>
            <p className="text-xs text-shizen-border m-0 mt-1 tracking-widest">
              PNG · JPG · WEBP
            </p>
          </div>
          <input
            type="file"
            multiple
            accept="image/*"
            hidden
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>
      )}
    </div>
  );
}
