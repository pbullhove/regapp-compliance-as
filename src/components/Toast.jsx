import { useEffect } from "react";

export default function Toast({ open, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, 1600);
    return () => clearTimeout(t);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed bottom-4 inset-x-0 flex justify-center z-50">
      <div className="px-4 py-3 rounded-xl bg-black text-white shadow">
        {children}
      </div>
    </div>
  );
}
