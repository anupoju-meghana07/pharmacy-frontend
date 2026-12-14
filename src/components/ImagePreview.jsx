const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80";

/**
 * Displays a live preview when entering or editing a medicine image URL.
 */
function ImagePreview({ url, alt }) {
  if (!url || !url.trim()) {
    return null;
  }

  return (
    <div className="form-image-preview">
      <img
        src={url}
        alt={alt || "Medicine preview"}
        onError={(e) => {
          e.target.src = FALLBACK_IMG;
        }}
      />
      <span>Live Image Preview</span>
    </div>
  );
}

export default ImagePreview;
