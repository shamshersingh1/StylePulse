"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Upload, AlertCircle, Loader2, ArrowRight, ShieldCheck, ImageIcon, X } from "lucide-react";
import { prepareImageForUpload } from "@/lib/imageCompression";
import { loadCurrentSession, saveCurrentSession } from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageUploader() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [prepared, setPrepared] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isPreparing, setIsPreparing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const isClient = useIsClient();
  const hasExistingSession = isClient ? Boolean(loadCurrentSession()) : false;

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  async function handleFileSelect(file) {
    if (!file) return;
    setError("");
    setIsPreparing(true);
    try {
      const result = await prepareImageForUpload(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(result.file));
      setPrepared(result);
    } catch (err) {
      setPrepared(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
      setError(err?.message || "Could not process the selected image.");
    } finally { setIsPreparing(false); }
  }

  function clearSelection() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setPrepared(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleAnalyze() {
    if (!prepared?.file || isAnalyzing) return;
    setError("");
    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append("image", prepared.file);
      const response = await fetch("/api/analyze", { method: "POST", body: formData });
      let data = null;
      try { data = await response.json(); }
      catch { throw new Error("Received an unreadable response from the server."); }
      if (!response.ok) throw new Error(data?.error || "Unable to analyze this outfit. Please try again.");
      const saved = saveCurrentSession({
        analysis: data,
        thumbnailDataUrl: prepared.thumbnailDataUrl,
        analyzedAt: new Date().toISOString(),
      });
      if (!saved.ok) {
        throw new Error(saved.error || "Unable to save analysis in this browser.");
      }
      router.push("/results");
    } catch (err) {
      setError(err?.name === "TypeError"
        ? "Network error while contacting the server. Check your connection and try again."
        : err?.message || "Analysis failed. Please try again.");
    } finally { setIsAnalyzing(false); }
  }

  function onDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) handleFileSelect(file);
  }

  return (
    <div className="space-y-6">
      <div onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false); }}
        onDrop={onDrop}
        className={`editorial-transition rounded-xl border-2 border-dashed p-5 text-center sm:p-9 ${isDragging ? "border-[var(--accent-ink)] bg-[var(--accent-soft)]" : "border-[var(--border)] bg-[var(--almond)]"}`}>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
          aria-label="Choose an outfit image" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFileSelect(file); }} />
        {!previewUrl ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--accent-ink)]">
              {isPreparing ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Upload className="h-5 w-5" aria-hidden="true" />}
            </div>
            <div>
              <p className="text-base font-semibold text-[var(--ink)]">Your next great look starts here.</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">Drop an outfit photo or choose one from your device.</p>
            </div>
            <button type="button" onClick={() => inputRef.current?.click()} disabled={isPreparing}
              className="editorial-transition mt-2 inline-flex items-center gap-2 rounded-full bg-[var(--coral)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50">
              <Upload size={15} aria-hidden="true" /> Choose a photo
            </button>
            <p className="text-[11px] text-[var(--ink-muted)]">JPG, PNG or WEBP · Maximum 10 MB</p>
          </div>
        ) : (
          <div className="mx-auto flex max-w-md flex-col items-center gap-4">
            <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Selected outfit preview" className="max-h-72 w-auto object-contain" />
              <button type="button" onClick={clearSelection} aria-label="Remove selected image"
                className="editorial-transition absolute right-2 top-2 rounded-full bg-[var(--ink)]/85 p-1.5 text-white hover:bg-[var(--ink)]">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {prepared && <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1"><ImageIcon className="h-3.5 w-3.5" aria-hidden="true" /> Original: {formatBytes(prepared.originalBytes)}</span>
              <span aria-hidden="true">•</span><span>Upload size: {formatBytes(prepared.compressedBytes)}</span>
            </div>}
            <button type="button" onClick={() => inputRef.current?.click()} className="text-xs font-medium text-[var(--ink-muted)] underline underline-offset-4 hover:text-[var(--ink)]">Choose a different photo</button>
          </div>
        )}
      </div>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--ink-muted)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
        <span>Privacy note: Photos are sent to Google for AI outfit analysis and are never stored or logged on our servers.</span>
      </p>
      {error && <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-sm text-[var(--error-ink)]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--error-ink)]" aria-hidden="true" /><span>{error}</span>
      </div>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleAnalyze} disabled={!prepared || isPreparing || isAnalyzing}
          className="editorial-transition inline-flex items-center justify-center gap-2 rounded-full bg-[var(--coral)] px-6 py-3 text-sm font-semibold text-[var(--on-accent)] shadow-[0_14px_28px_-16px_rgba(255,110,64,0.85)] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45">
          {isAnalyzing ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /><span>Analyzing outfit…</span></> : <><span>Analyze my outfit</span><ArrowRight className="h-4 w-4" aria-hidden="true" /></>}
        </button>
        {hasExistingSession && <Link href="/results" className="editorial-transition inline-flex items-center gap-1.5 rounded-full border border-[rgba(30,61,89,0.3)] bg-[var(--surface-elevated)] px-5 py-3 text-sm font-medium text-[var(--ink)] hover:border-[var(--navy)]">
          <span>View current analysis</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>}
      </div>
      <p className="text-[11px] text-[var(--ink-muted)]">Your photo is used to generate outfit insights. Please avoid uploading images you don’t have permission to use.</p>
    </div>
  );
}