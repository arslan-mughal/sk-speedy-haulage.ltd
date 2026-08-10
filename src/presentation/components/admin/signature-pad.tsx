"use client";

import { useRef, useState } from "react";
import { Eraser } from "lucide-react";
import { cn } from "@/lib/utils";

/** Simple mouse/touch signature capture. Exports a base64 PNG data URL on save. */
export function SignaturePad({
  onSave,
  height = 160,
}: {
  onSave: (dataUrl: string) => void;
  height?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const hasStroke = useRef(false);
  const [isEmpty, setIsEmpty] = useState(true);

  function getContext() {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext("2d");
  }

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const ctx = getContext();
    if (!ctx) return;
    drawing.current = true;
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    canvasRef.current?.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const ctx = getContext();
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#14213D";
    ctx.lineTo(x, y);
    ctx.stroke();
    hasStroke.current = true;
    if (isEmpty) setIsEmpty(false);
  }

  function handlePointerUp() {
    drawing.current = false;
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = getContext();
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasStroke.current = false;
    setIsEmpty(true);
  }

  function save() {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke.current) return;
    onSave(canvas.toDataURL("image/png"));
    clear();
  }

  return (
    <div className="flex flex-col gap-2">
      <canvas
        ref={canvasRef}
        width={480}
        height={height}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full touch-none rounded-lg border border-dashed border-ink/25 bg-white"
        style={{ height }}
      />
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate hover:text-ink"
        >
          <Eraser className="h-3.5 w-3.5 shrink-0" /> Clear
        </button>
        <button
          type="button"
          onClick={save}
          disabled={isEmpty}
          className={cn(
            "rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-cargo transition-colors",
            isEmpty ? "opacity-40" : "hover:bg-ink-dark"
          )}
        >
          Save signature
        </button>
      </div>
    </div>
  );
}
