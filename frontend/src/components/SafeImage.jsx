import { useState } from "react";
import { Stethoscope } from "lucide-react";

/**
 * Renders a medical image with a graceful emerald placeholder fallback on error or missing URL.
 */
export default function SafeImage({
  src,
  alt,
  className = "",
  fallbackText = "",
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-700 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Stethoscope className="h-10 w-10 text-emerald-600/80" />
        {fallbackText && (
          <span className="mt-2 px-3 text-center text-xs font-semibold text-emerald-800">
            {fallbackText}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
    />
  );
}
