import { useEffect, useRef, type CSSProperties } from 'react';
import type { ThemeAsset } from '../../theme/theme';

interface ThemeArtworkProps {
  className: string;
  nightfallAsset: ThemeAsset;
  quietStudioAsset: ThemeAsset;
  eager?: boolean;
}

function imageValue(asset: ThemeAsset) {
  if (!asset.srcSet) return `url("${asset.src}")`;

  const sources = asset.srcSet
    .split(',')
    .map((source) => {
      const [path, widthDescriptor] = source.trim().split(/\s+/);
      return { path, width: Number.parseInt(widthDescriptor, 10) };
    })
    .filter((source) => source.path && Number.isFinite(source.width))
    .sort((left, right) => left.width - right.width);
  const baseWidth = sources[0]?.width;
  if (!baseWidth || sources.length < 2) return `url("${asset.src}")`;

  return `image-set(${sources
    .map((source) => `url("${source.path}") ${source.width / baseWidth}x`)
    .join(', ')})`;
}

export function ThemeArtwork({
  className,
  nightfallAsset,
  quietStudioAsset,
  eager = false,
}: ThemeArtworkProps) {
  const artworkRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (eager) return;
    const artwork = artworkRef.current;
    if (!artwork) return;
    if (typeof IntersectionObserver === 'undefined') {
      artwork.dataset.artReady = 'true';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          artwork.dataset.artReady = 'true';
          observer.disconnect();
        }
      },
      { rootMargin: '160px' },
    );
    observer.observe(artwork);
    return () => observer.disconnect();
  }, [eager]);

  const style = {
    '--art-nightfall': imageValue(nightfallAsset),
    '--art-quiet-studio': imageValue(quietStudioAsset),
  } as CSSProperties;

  return (
    <span
      ref={artworkRef}
      className={`theme-art ${className}`}
      data-art-ready={eager ? 'true' : 'false'}
      style={style}
      aria-hidden="true"
    />
  );
}
