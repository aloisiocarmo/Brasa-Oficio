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
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#EBE6DC] via-[#E1DACB] to-[#D6CEBE] text-[#57534E] ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <Flame className="h-7 w-7 stroke-[1.25] text-[#8A3B1B]/70" aria-hidden="true" />
        <span className="mt-2 px-4 text-center font-display text-sm italic text-[#57534E]">
          Caderno Brasa &amp; Ofício
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#EBE6DC] ${containerClassName}`}>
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
