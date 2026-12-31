export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  dark = false,
  className = '',
}) {
  const isCenter = align === 'center';

  return (
    <div className={`${isCenter ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
            dark
              ? 'bg-white/10 text-[#5EEAD4]'
              : 'bg-[#E6F6F3] text-[#0E7A68]'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#14A38B]" />
          {eyebrow}
        </span>
      )}
      <h2
        className={`mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl ${
          dark ? 'text-white' : 'text-[#0B2A44]'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-3 text-sm leading-relaxed sm:text-base ${
            dark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
