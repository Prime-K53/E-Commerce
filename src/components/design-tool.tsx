"use client";

import { useEffect, useRef, useState } from "react";

type FabricModule = typeof import("fabric");
type FabricCanvas = InstanceType<FabricModule["Canvas"]>;

type Props = {
  widthMm: number;
  heightMm: number;
  onSave: (designJson: string, previewDataUrl: string) => void;
};

export function DesignTool({ widthMm, heightMm, onSave }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const canvasElementRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRef = useRef<FabricCanvas | null>(null);
  const fabricRef = useRef<FabricModule | null>(null);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [textValue, setTextValue] = useState("");

  useEffect(() => {
    let cancelled = false;
    let canvas: FabricCanvas | null = null;

    async function init() {
      const fabric = await import("fabric");
      if (cancelled || !hostRef.current) return;

      const pxPerMm = 3;
      const width = Math.max(240, Math.min(1600, Math.round(widthMm * pxPerMm)));
      const height = Math.max(240, Math.min(2000, Math.round(heightMm * pxPerMm)));

      const element = document.createElement("canvas");
      hostRef.current.appendChild(element);
      canvasElementRef.current = element;

      canvas = new fabric.Canvas(element, {
        width,
        height,
        backgroundColor: "#ffffff",
        preserveObjectStacking: true,
      });
      fabricRef.current = fabric;
      canvasRef.current = canvas;
      setReady(true);
    }

    void init();

    return () => {
      cancelled = true;
      canvas?.dispose();
      canvasElementRef.current?.remove();
      canvasRef.current = null;
      fabricRef.current = null;
    };
  }, [widthMm, heightMm]);

  const addText = () => {
    const canvas = canvasRef.current;
    const fabric = fabricRef.current;
    if (!canvas || !fabric) return;

    const value = textValue.trim();
    if (!value) return;

    const textObject = new fabric.IText(value, {
      fontSize: 30,
      fontFamily: "Arial, sans-serif",
      fill: "#111111",
      left: 40,
      top: 40,
    });
    canvas.add(textObject);
    canvas.setActiveObject(textObject);
    textObject.enterEditing();
    setTextValue("");
  };

  const addShape = (kind: "rect" | "circle") => {
    const canvas = canvasRef.current;
    const fabric = fabricRef.current;
    if (!canvas || !fabric) return;

    const shape =
      kind === "rect"
        ? new fabric.Rect({
            width: 180,
            height: 120,
            fill: "rgba(23, 23, 23, 0.08)",
            stroke: "#111111",
            strokeWidth: 1,
            left: 60,
            top: 60,
          })
        : new fabric.Circle({
            radius: 90,
            fill: "rgba(23, 23, 23, 0.08)",
            stroke: "#111111",
            strokeWidth: 1,
            left: 60,
            top: 60,
          });

    canvas.add(shape);
    canvas.setActiveObject(shape);
  };

  const addImage = async (file: File) => {
    const canvas = canvasRef.current;
    const fabric = fabricRef.current;
    if (!canvas || !fabric) return;

    const url = URL.createObjectURL(file);
    try {
      const image = await fabric.Image.fromURL(url);
      const maxWidth = canvas.getWidth() * 0.7;
      if (image.width > maxWidth) image.scaleToWidth(maxWidth);
      image.set({ left: 40, top: 40 });
      canvas.add(image);
      canvas.setActiveObject(image);
    } catch {
      window.alert("That image could not be loaded onto the canvas.");
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const deleteSelected = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (active) canvas.remove(active);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
  };

  const clearAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getObjects().forEach((object) => canvas.remove(object));
    canvas.backgroundColor = "#ffffff";
    canvas.renderAll();
  };

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSave(JSON.stringify(canvas.toJSON()), canvas.toDataURL({ format: "png", quality: 0.9, multiplier: 1 }));
    setSaved(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={textValue}
          onChange={(event) => setTextValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addText();
            }
          }}
          placeholder="Text to add"
          className="min-w-0 flex-1 rounded-sm border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-verdigris focus:outline-none focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100 sm:max-w-[220px]"
        />
        <button
          type="button"
          onClick={addText}
          className="rounded-sm border border-line bg-white px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted disabled:opacity-40 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800"
          disabled={!ready || textValue.trim().length === 0}
        >
          Add text
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => addShape("rect")}
          disabled={!ready}
          className="rounded-sm border border-line bg-white px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted disabled:opacity-40 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800"
        >
          Rectangle
        </button>
        <button
          type="button"
          onClick={() => addShape("circle")}
          disabled={!ready}
          className="rounded-sm border border-line bg-white px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted disabled:opacity-40 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800"
        >
          Circle
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={!ready}
          className="rounded-sm border border-line bg-white px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted disabled:opacity-40 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800"
        >
          Add image
        </button>
        <button
          type="button"
          onClick={deleteSelected}
          disabled={!ready}
          className="rounded-sm border border-line bg-white px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted disabled:opacity-40 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800"
        >
          Delete selected
        </button>
        <button
          type="button"
          onClick={clearAll}
          disabled={!ready}
          className="rounded-sm border border-line bg-white px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted disabled:opacity-40 dark:border-navy-700 dark:bg-navy-900 dark:text-navy-100 dark:hover:bg-navy-800"
        >
          Clear
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void addImage(file);
          }}
        />
      </div>

      <div className="max-w-full overflow-x-auto rounded-lg border border-line bg-surface-muted p-3 dark:border-navy-800 dark:bg-navy-950">
        <div ref={hostRef} className="mx-auto w-fit bg-white" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-muted dark:text-navy-100/70">
          Drag and resize objects with a mouse or touch. Double-click text to edit. Saving keeps the design
          project plus a PNG preview.
        </p>
        <span className="sr-only" aria-live="polite">
          {saved ? "Design saved" : ""}
        </span>
        <button
          type="button"
          disabled={!ready}
          onClick={() => {
            setSaved(false);
            save();
          }}
          className="rounded-sm bg-navy-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-800 disabled:opacity-40 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100"
        >
          {saved ? "Design saved ✓" : "Use this design"}
        </button>
      </div>
    </div>
  );
}