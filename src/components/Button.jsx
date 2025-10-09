const base =
  "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition shadow-sm " +
  "focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed";

const variants = {
  primary:       "bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500",
  secondary:     "bg-slate-800 text-white hover:bg-slate-900 focus:ring-slate-700",
  subtle:        "bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 focus:ring-slate-300",
  dangerSubtle:  "bg-danger-50 text-rose-700 border border-danger-100 hover:bg-danger-100 focus:ring-danger-200",
  danger:        "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500",
};

export default function Button({ as: As = "button", variant = "primary", className = "", children, ...props }) {
  return <As className={`${base} ${variants[variant]} ${className}`} {...props}>{children}</As>;
}
