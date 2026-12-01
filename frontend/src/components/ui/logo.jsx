export default function Logo({ size = 'md', dark = false }) {
  const sizes = {
    sm: { icon: 32, text: 'text-lg' },
    md: { icon: 40, text: 'text-xl' },
    lg: { icon: 56, text: 'text-2xl' },
  };
  const { icon, text } = sizes[size];

  return (
    <div className="flex items-center gap-2">
      {/* Icon: A stylized fabric roll / thread spool */}
      <svg width={icon} height={icon} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" rx="12" fill="url(#logo-gradient)"/>
        <path d="M14 16C14 14.8954 14.8954 14 16 14H32C33.1046 14 34 14.8954 34 16V32C34 33.1046 33.1046 34 32 34H16C14.8954 34 14 33.1046 14 32V16Z" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        <path d="M14 20H34M14 26H34M20 14V34M28 14V34" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6"/>
        <defs>
          <linearGradient id="logo-gradient" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4F46E5"/>
            <stop offset="1" stopColor="#7C3AED"/>
          </linearGradient>
        </defs>
      </svg>
      <div className="flex flex-col leading-tight">
        <span className={`font-bold tracking-tight ${text} ${dark ? 'text-white' : 'text-slate-900'}`}>
          Textile<span className="text-indigo-600">Link</span>
        </span>
        <span className={`text-[10px] uppercase tracking-widest font-medium ${dark ? 'text-slate-400' : 'text-slate-400'}`}>
          B2B Marketplace
        </span>
      </div>
    </div>
  );
}