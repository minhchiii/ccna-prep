import React, { useState } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

export default function ImageLightbox({ src, alt, onClose }) {
  const [zoom, setZoom] = useState(1);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between bg-[#003b64] px-4 py-2.5 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-sm font-medium">{alt || "Ảnh gốc Visual CertExam"}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
            className="rounded bg-white/10 p-1.5 hover:bg-white/20"
            title="Thu nhỏ"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[48px] text-center font-mono text-xs">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
            className="rounded bg-white/10 p-1.5 hover:bg-white/20"
            title="Phóng to"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoom(1)}
            className="rounded bg-white/10 p-1.5 hover:bg-white/20"
            title="Đặt lại 100%"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            onClick={onClose}
            className="ml-2 rounded bg-rose-600/80 p-1.5 hover:bg-rose-600"
            title="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className="flex-1 overflow-auto p-4 flex items-center justify-center"
        onClick={onClose}
      >
        <img
          src={src}
          alt={alt}
          onClick={(e) => e.stopPropagation()}
          style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
          className="max-h-[85vh] max-w-full rounded border border-slate-500 bg-white shadow-2xl transition-transform duration-150"
        />
      </div>
    </div>
  );
}
