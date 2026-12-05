import { useState, type SyntheticEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type VenueImage = {
  url: string;
  alt?: string;
};

type VenueGalleryProps = {
  images: VenueImage[];
};

const FALLBACK_IMAGE = "/images/roveniq-no-media-green-blue.webp";

// Swap a broken image URL for the fallback (guarded so it can't loop if the fallback fails too)
const handleImageError = (event: SyntheticEvent<HTMLImageElement>) => {
  const img = event.currentTarget;
  if (!img.src.endsWith(FALLBACK_IMAGE)) img.src = FALLBACK_IMAGE;
};

export default function VenueGallery({ images }: VenueGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  // Fall back to the first image if the index is out of range (e.g. after the images change)
  const activeIndex = selectedIndex < images.length ? selectedIndex : 0;
  const activeImage = images[activeIndex];

  if (!activeImage) {
    return (
      <img
        src={FALLBACK_IMAGE}
        alt="No images available for this venue"
        className="aspect-[4/3] w-full rounded-2xl object-cover sm:aspect-[16/7]"
      />
    );
  }

  const hasMultiple = images.length > 1;
  // Wrap around: next on the last image goes to the first, and back again
  const showPrevious = () =>
    setSelectedIndex((activeIndex - 1 + images.length) % images.length);
  const showNext = () => setSelectedIndex((activeIndex + 1) % images.length);

  const arrowClass =
    "absolute top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-neutral-900 shadow cursor-pointer transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <div className="space-y-3">
      <div className="relative">
        <img
          src={activeImage.url}
          alt={activeImage.alt || `Venue photo ${activeIndex + 1}`}
          fetchPriority="high"
          onError={handleImageError}
          className="aspect-[4/3] w-full rounded-2xl object-cover sm:aspect-[16/7]"
        />
        {/* Show navigation arrows and image counter if there are multiple images */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous photo"
              className={`${arrowClass} left-3`}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next photo"
              className={`${arrowClass} right-3`}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <p
              className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white"
              aria-live="polite"
            >
              {activeIndex + 1} / {images.length}
            </p>
          </>
        )}
      </div>

      {hasMultiple && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              aria-label={`Show photo ${index + 1} of ${images.length}`}
              aria-pressed={activeIndex === index}
              onClick={() => setSelectedIndex(index)}
              className={`shrink-0 cursor-pointer rounded-lg focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  activeIndex === index
                    ? "ring-2 ring-accent"
                    : "opacity-70 hover:opacity-100"
                }`}
            >
              <img
                src={image.url}
                alt=""
                loading="lazy"
                onError={handleImageError}
                className="h-16 w-24 rounded-lg object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
