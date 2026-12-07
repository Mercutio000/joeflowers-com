// Kept free of production data so the browser scripts can import it without bundling every photo description.

export const thumbnailWidths = [320, 640] as const;
export const thumbnailSrcSet = (thumb: string) => thumbnailWidths.map((width) => `${thumb}-${width}.webp ${width}w`).join(", ");
export const thumbnailFallback = (thumb: string) => `${thumb}-${thumbnailWidths[thumbnailWidths.length - 1]}.webp`;

// Grid cells are about 230px wide on large screens and 250-350px below that; one column fills the page on phones.
export const thumbnailSizes = "(min-width: 1280px) 230px, (min-width: 480px) 270px, calc(100vw - 4rem)";

export type GalleryPhoto = { src: string; alt: string };

/** Sent on `document` as an `open-photo` CustomEvent to show a photo full screen. `focusFor` finds the thumbnail to refocus when the viewer closes. */
export type OpenPhotoDetail = {
  photos: readonly GalleryPhoto[];
  index: number;
  focusFor: (index: number) => HTMLElement | null;
};
