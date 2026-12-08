"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Upload,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  ImageIcon,
  X,
} from "lucide-react";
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

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleFileSelect(file) {
    if (!file) return;
    setError("");
    setIsPreparing(true);

    try {
      const result = await prepareImageForUpload(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      const nextPreviewUrl = URL.createObjectURL(result.file);
      setPreviewUrl(nextPreviewUrl);
      setPrepared(result);
    } catch (err) {
      setPrepared(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
      setError(err?.message || "Could not process the selected image.");
    } finally {
      setIsPreparing(false);
    }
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

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        throw new Error("Received an unreadable response from the server.");
      }

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to analyze this outfit. Please try again."
        );
      }

      saveCurrentSession({
        analysis: data,
        thumbnailDataUrl: prepared.thumbnailDataUrl,
        analyzedAt: new Date().toISOString(),
      });

      router.push("/results");
    } catch (err) {
      const msg =
        err?.name === "TypeError"
          ? "Network error while contacting the server. Check your connection and try again."
          : err?.message || "Analysis failed. Please try again.";
      setError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  }

  function onDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) handleFileSelect(file);
  }

  function onKeyDown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  }

  return (
    <div className="space-y-6">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload an outfit photo by clicking or dragging and dropping"
        onClick={() => inputRef.current?.click()}
        onKeyDown={onKeyDown}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`editorial-transition cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center sm:p-10 ${
          isDragging
            ? "border-[var(--accent)] bg-[var(--surface-muted)]"
            : "border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--ink-muted)]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file);
          }}
        />

        {!previewUrl ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink)]">
              {isPreparing ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="text-base font-medium text-[var(--ink)]">
                Drop your outfit photo here, or click to browse
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                JPG, PNG, or WEBP up to 10 MB. Automatically optimized under 4 MB before upload.
              </p>
            </div>
          </div>
        ) : (
          <div
            className="mx-auto flex max-w-md flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Selected outfit preview"
                className="max-h-72 w-auto object-contain"
              />
              <button
                type="button"
                onClick={clearSelection}
                aria-label="Remove selected image"
                className="editorial-transition absolute top-2 right-2 rounded-full bg-[var(--ink)]/85 p-1.5 text-white hover:bg-[var(--ink)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {prepared && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1">
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Original: {formatBytes(prepared.originalBytes)}
                </span>
                <span aria-hidden="true">•</span>
                <span>Upload size: {formatBytes(prepared.compressedBytes)}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-xs font-medium text-[var(--ink-muted)] underline underline-offset-4 hover:text-[var(--ink)]"
            >
              Choose a different photo
            </button>
          </div>
        )}
      </div>

      <p className="flex items-start gap-2 text-xs text-[var(--ink-muted)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <span>
          Privacy note: Photos are sent to Google for AI outfit analysis and are never stored or logged on our servers.
        </span>
      </p>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!prepared || isPreparing || isAnalyzing}
          className="editorial-transition inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Analyzing outfit…</span>
            </>
          ) : (
            <>
              <span>Analyze Outfit</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>

        {hasExistingSession && (
          <Link
            href="/results"
            className="editorial-transition inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3 text-sm font-medium text-[var(--ink)] hover:border-[var(--ink)]"
          >
            <span>View current analysis</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
