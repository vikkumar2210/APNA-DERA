import { Link } from 'react-router-dom';

const VARIANTS = {
  primary:
    'bg-[#14A38B] text-white hover:bg-[#108974] focus-visible:ring-[#14A38B] shadow-sm',
  navy:
    'bg-[#0B2A44] text-white hover:bg-[#133D61] focus-visible:ring-[#0B2A44] shadow-sm',
  secondary:
    'bg-white text-[#0B2A44] border border-[#CBD6E2] hover:border-[#0B2A44] hover:bg-[#F5F8FA] focus-visible:ring-[#0B2A44]',
  outlineWhite:
    'bg-white/10 text-white border border-white/30 hover:bg-white/20 focus-visible:ring-white',
  ghost:
    'bg-transparent text-[#0B2A44] hover:bg-[#EBF1F6] focus-visible:ring-[#0B2A44]',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  type = 'button',
  className = '',
  fullWidth = false,
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
    VARIANTS[variant] || VARIANTS.primary
  } ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
