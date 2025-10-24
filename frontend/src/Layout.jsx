// src/Layout.jsx
import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";

export default function Layout() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl p-4 space-y-4">
        <Outlet />
      </main>
      <footer className="py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} QuickTag
      </footer>
    </>
  );
}
