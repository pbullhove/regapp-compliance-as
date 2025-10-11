export default function Card({ children, className, onClick, ...props }) {
  const isClickable = !!onClick;
  
  return (
    <div 
      className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-5 card-hover ${className || ''}`}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(e);
        }
      } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}
