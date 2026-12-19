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
          className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950 sm:max-w-[220px]"
        />
        <button
          type="button"
          onClick={addText}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900"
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
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Rectangle
        </button>
        <button
          type="button"
          onClick={() => addShape("circle")}
          disabled={!ready}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Circle
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={!ready}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Add image
        </button>
        <button
          type="button"
          onClick={deleteSelected}
          disabled={!ready}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Delete selected
        </button>
        <button
          type="button"
          onClick={clearAll}
          disabled={!ready}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900"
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

      <div className="overflow-auto rounded-lg border border-zinc-200 bg-zinc-100 p-3 dark:border-zinc-800 dark:bg-zinc-900">
        <div ref={hostRef} className="mx-auto w-fit bg-white" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-zinc-500">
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
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-40 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {saved ? "Design saved ✓" : "Use this design"}
        </button>
      </div>
    </div>
  );
}