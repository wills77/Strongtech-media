import { useState } from 'react';

interface ArticleMediaProps {
  src?: string;
  alt: string;
  categoryName?: string;
  className?: string;
  aspectClass?: string;
}

export function ArticleMedia({
  src,
  alt,
  categoryName,
  className = '',
  aspectClass = 'aspect-[16/10]',
}: ArticleMediaProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={`relative overflow-hidden bg-slate-900 ${aspectClass} ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full flex flex-col justify-end p-6 bg-gradient-to-br from-[#0A1628] via-[#132645] to-[#1D4ED8]/70 text-white">
          <p className="text-[11px] uppercase tracking-widest text-blue-200/90 mb-2">
            {categoryName || 'STRONG MEDIATECH'}
          </p>
          <p className="font-serif text-lg leading-snug line-clamp-2 text-white/95">
            {alt}
          </p>
        </div>
      )}
    </div>
  );
}
