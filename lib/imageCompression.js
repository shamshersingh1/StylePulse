import { ALLOWED_IMAGE_TYPES, MAX_INPUT_BYTES, MAX_UPLOAD_BYTES } from "./taxonomy.js";

const TARGET_UPLOAD_BYTES = Math.floor(MAX_UPLOAD_BYTES * 0.85); // ~3.4 MB safety margin
const MAX_DIMENSION = 1600;
const THUMB_MAX_WIDTH = 240;

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode the selected image file."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Image compression failed."));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

function createThumbnailDataUrl(img) {
  const scale = Math.min(1, THUMB_MAX_WIDTH / Math.max(1, img.naturalWidth));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.72);
}

/**
 * Validates input file (<= 10 MB, JPG/PNG/WEBP), resizes/compresses under 4 MB,
 * and returns { file, thumbnailDataUrl, originalBytes, compressedBytes }.
 */
export async function prepareImageForUpload(file) {
  if (!file || !ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Unsupported file type. Please choose a JPG, PNG, or WEBP image.");
  }

  if (file.size <= 0) {
    throw new Error("The selected file is empty.");
  }

  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("File is larger than 10 MB. Please choose a smaller photo.");
  }

  const img = await loadImageFromFile(file);
  const thumbnailDataUrl = createThumbnailDataUrl(img);

  const longestSide = Math.max(img.naturalWidth, img.naturalHeight);
  const needsResize = longestSide > MAX_DIMENSION;
  const needsCompress = file.size > TARGET_UPLOAD_BYTES;

  if (!needsResize && !needsCompress) {
    return {
      file,
      thumbnailDataUrl,
      originalBytes: file.size,
      compressedBytes: file.size,
    };
  }

  let scale = needsResize ? MAX_DIMENSION / longestSide : 1;
  const outputMime = file.type === "image/png" ? "image/webp" : file.type;
  let quality = 0.86;
  let blob = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to initialize image processor in this browser.");
    }
    ctx.drawImage(img, 0, 0, width, height);

    blob = await canvasToBlob(canvas, outputMime, quality);
    if (blob.size <= TARGET_UPLOAD_BYTES) break;

    quality = Math.max(0.5, quality - 0.12);
    scale *= 0.82;
  }

  if (!blob || blob.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      "Could not compress image under 4 MB. Please try a smaller or lower-resolution photo."
    );
  }

  const extension = outputMime === "image/webp" ? "webp" : "jpg";
  const compressedFile = new File([blob], `outfit.${extension}`, {
    type: outputMime,
    lastModified: Date.now(),
  });

  return {
    file: compressedFile,
    thumbnailDataUrl,
    originalBytes: file.size,
    compressedBytes: compressedFile.size,
  };
}
