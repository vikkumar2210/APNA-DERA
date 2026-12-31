/**
 * APNA DERA Logo Component
 * --------------------------------------------------------------------------
 * NOTE: No official logo file was found in the workspace (`c:\Users\HP\dera`)
 * when scaffolding Step 01. To use your exact provided APNA DERA logo without
 * redesigning it:
 *   1. Place your logo image at `src/assets/apna-dera-logo.png` (or `.svg`).
 *   2. Import it here and return `<img src={apnaDeraLogo} alt="APNA DERA" className={...} />`.
 * Everything in the Navbar, Footer, and Auth pages already renders this single component.
 */
export default function Logo({ variant = 'light', size = 'md', showTagline = false }) {
  const isDarkBg = variant === 'dark';
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };
  const titleSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="14"
          fill={isDarkBg ? '#14A38B' : '#0B2A44'}
        />
        <path
          d="M32 14L14 29.5H19V47C19 48.1046 19.8954 49 21 49H43C44.1046 49 45 48.1046 45 47V29.5H50L32 14Z"
          fill="#FFFFFF"
        />
        <path
          d="M27 49V37C27 35.3431 28.3431 34 30 34H34C35.6569 34 37 35.3431 37 37V49H27Z"
          fill={isDarkBg ? '#0B2A44' : '#14A38B'}
        />
        <circle cx="32" cy="25" r="3.5" fill={isDarkBg ? '#0B2A44' : '#14A38B'} />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`${titleSizes[size]} font-extrabold tracking-tight ${
            isDarkBg ? 'text-white' : 'text-[#0B2A44]'
          }`}
        >
          APNA <span className="text-[#14A38B]">DERA</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              isDarkBg ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Patna · Room Rentals
          </span>
        )}
      </span>
    </span>
  );
}
