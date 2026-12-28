import { useState } from 'react';
import { Flame } from 'lucide-react';

interface ArticleImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
}

export function ArticleImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  containerClassName = 'aspect-[4/3]',
  priority = false,
}: ArticleImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1C1C] via-[#141414] to-[#0A0A0A] text-[#D6D3D1] ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <Flame className="h-7 w-7 stroke-[1.25] text-[#F97316]" aria-hidden="true" />
        <span className="mt-2 px-4 text-center font-display text-sm italic text-[#D6D3D1]">
          Caderno Brasa &amp; Ofício
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#141414] ${containerClassName}`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`}
      />
    </div>
  );
}
