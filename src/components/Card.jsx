export default function Card({ children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 card-hover">
      {children}
    </div>
  );
}
