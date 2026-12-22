"use client";

import Image from "next/image";
import { memo, useEffect, useState } from "react";
import { resolveMallImageUrl, smartProductImageFallback } from "@/core/utils/localImages";

interface Props {
  src: string | null | undefined;
  fallbackKey?: string | null;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fallbackEmoji?: string;
}

function isSafeImageSrc(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  );
}

export const LazyWebPImage = memo(function LazyWebPImage({
  src,
  fallbackKey,
  alt,
  fill = false,
  width,
  height,
  className = "",
  priority = false,
  sizes = "(max-width: 768px) 50vw, 22vw",
  fallbackEmoji = "🛍️",
}: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const directLocal =
    typeof src === "string" && src.trim().startsWith("/images/")
      ? src.trim()
      : null;

  const resolved = directLocal ?? resolveMallImageUrl(src, fallbackKey);
  const smartFallback = smartProductImageFallback(alt);
  const primarySrc = !failed && isSafeImageSrc(resolved) ? resolved : null;
  const displaySrc = primarySrc ?? smartFallback;

  if (!displaySrc) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 text-2xl select-none ${
          fill ? "absolute inset-0" : ""
        } ${className}`}
      >
        <span>{fallbackEmoji}</span>
      </div>
    );
  }

  return (
    <Image
      src={displaySrc}
      alt={alt || "Ekanno"}
      fill={fill}
      width={fill ? undefined : width ?? 400}
      height={fill ? undefined : height ?? 400}
      sizes={sizes}
      quality={75}
      unoptimized={displaySrc.startsWith("http")}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={className}
    />
  );
});