import React from 'react';

export function isVideoMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('data:video/')) return true;
  return /\.(webm|mp4|mov|ogg)(\?.*)?$/i.test(url);
}

interface MediaPreviewProps {
  url: string;
  alt: string;
  className?: string;
  controls?: boolean;
}

export const MediaPreview: React.FC<MediaPreviewProps> = ({
  url,
  alt,
  className = 'w-full h-48 object-cover',
  controls = false,
}) => {
  if (isVideoMediaUrl(url)) {
    return (
      <video
        src={url}
        controls={controls}
        muted={!controls}
        playsInline
        preload="metadata"
        className={`${className} bg-slate-950`}
      />
    );
  }

  return <img src={url} alt={alt} loading="lazy" className={className} />;
};
