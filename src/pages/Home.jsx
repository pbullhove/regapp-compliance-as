import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell.jsx";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import Toast from "../components/Toast.jsx";
import Modal from "../components/Modal.jsx";
import { Pencil, Trash2 } from "lucide-react";


import {
  loadItems, saveItems, createLocalItem, deleteLocalItem, updateLocalItem,
  loadOwners, addOwner
} from "../lib/store.js";

export default function Home() {
  // form
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [owner, setOwner] = useState("");

  // owners
  const [owners, setOwners] = useState([]);
  const [showOwnerAdd, setShowOwnerAdd] = useState(false);
  const [newOwner, setNewOwner] = useState("");

  // list
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  // edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editOwner, setEditOwner] = useState("");

  useEffect(() => {
    setItems(loadItems());
    const os = loadOwners();
    setOwners(os);
    if (os[0]) setOwner(os[0]);
  }, []);

  function persist(next) { setItems(next); saveItems(next); }

  async function save() {
    if (saving) return;
    if (!title.trim() && !code.trim()) { setToast("Skriv tittel eller kode"); return; }
    setSaving(true);
    const created = createLocalItem({ title, code, owner });
    persist([created, ...items]);
    setTitle(""); setCode("");
    setToast("Lagret 💾");
    setSaving(false);
  }

  function remove(id) {
    const next = deleteLocalItem(id);
    setItems(next);
    setToast("Slettet 🗑️");
  }

  function openEdit(item) {
    setEditItem(item);
    setEditTitle(item.title || "");
    setEditCode(item.code || "");
    setEditOwner(item.owner || owners[0] || "");
    setEditOpen(true);
  }

  function update() {
    const next = updateLocalItem(editItem.id, {
      title: editTitle.trim(),
      code: editCode.trim(),
      owner: editOwner.trim(),
    });
    setItems(next);
    setEditOpen(false);
    setToast("Oppdatert ✏️");
  }

  function addNewOwner() {
    if (!newOwner.trim()) return;
    const next = addOwner(newOwner.trim());
    setOwners(next);
    setOwner(newOwner.trim());
    setNewOwner("");
    setShowOwnerAdd(false);
    setToast("La til eier");
  }

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return s
      ? items.filter(i =>
          (i.title || "").toLowerCase().includes(s) ||
          (i.code || "").toLowerCase().includes(s) ||
          (i.owner || "").toLowerCase().includes(s))
      : items;
  }, [items, q]);

  return (
    <AppShell title="EntryFlow">
      {/* Registrer */}
      <Card>
        <h2 className="text-lg font-semibold mb-3">Registrer utstyr</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs text-gray-600">Tittel (navn)</label>
            <input
              className="mt-1 w-full rounded-xl border p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="F.eks. Datamaskin"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e)=>e.key==="Enter"&&save()}
            />
          </div>
          <div>
            <label className="text-xs text-gray-600">Kode</label>
            <input
              className="mt-1 w-full rounded-xl border p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="F.eks. QR/seriell"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e)=>e.key==="Enter"&&save()}
            />
          </div>
          <div>
            <label className="text-xs text-gray-600">Eier</label>
            <select
              className="mt-1 w-full rounded-xl border p-3"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
            >
              {owners.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
            <button
              type="button"
              className="mt-1 text-xs text-blue-600 hover:underline"
              onClick={() => setShowOwnerAdd(v => !v)}
            >
              {showOwnerAdd ? "Skjul «Ny eier»" : "Legg til ny eier"}
            </button>
            {showOwnerAdd && (
              <div className="mt-2 flex gap-2">
                <input
                  className="flex-1 rounded-xl border p-2"
                  placeholder="Ny eier…"
                  value={newOwner}
                  onChange={(e)=>setNewOwner(e.target.value)}
                />
                <Button variant="subtle" onClick={addNewOwner}>Legg til</Button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Eller <a className="underline" href="/scan">scan QR</a> for å fylle <em>Kode</em>.
          </p>
          <Button onClick={save} disabled={saving || (!title.trim() && !code.trim())}>
            {saving ? "Lagrer…" : "Lagre"}
          </Button>
        </div>
      </Card>

      {/* Liste */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Nylige registreringer</h2>
          <input
            className="rounded-xl border border-slate-300 p-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
            placeholder="Søk…"
            value={q}
            onChange={(e)=>setQ(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-gray-500 text-sm">Ingen registreringer enda.</p>
        ) : (
          <ul className="space-y-2">
            {filtered.map((it) => (
              <li key={it.id} className="rounded-xl border p-3 bg-white">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium">
                      {it.title || <span className="text-gray-400 italic">Uten navn</span>}
                    </div>
                    <div className="text-xs text-gray-500">
                      {it.code && <>Kode: <b className="text-gray-700">{it.code}</b> · </>}
                      {it.owner && <>Eier: <b className="text-gray-700">{it.owner}</b> · </>}
                      {new Date(it.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="subtle" className="px-3 py-2 text-xs gap-1.5" onClick={() => openEdit(it)}>
                    <Pencil size={14}/> Rediger
                    </Button>
                    <Button variant="dangerSubtle" className="px-3 py-2 text-xs gap-1.5" onClick={() => remove(it.id)}>
                    <Trash2 size={14}/> Slett
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Toast */}
      <Toast open={!!toast} onClose={() => setToast("")}>{toast}</Toast>

      {/* Edit modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Rediger registrering"
        footer={
          <>
            <Button variant="subtle" onClick={() => setEditOpen(false)}>Avbryt</Button>
            <Button onClick={update}>Lagre endringer</Button>
          </>
        }
      >
        <div>
          <label className="text-xs text-gray-600">Tittel</label>
          <input className="mt-1 w-full rounded-xl border p-3" value={editTitle} onChange={e=>setEditTitle(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-600">Kode</label>
            <input className="mt-1 w-full rounded-xl border p-3" value={editCode} onChange={e=>setEditCode(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-600">Eier</label>
            <select className="mt-1 w-full rounded-xl border p-3" value={editOwner} onChange={e=>setEditOwner(e.target.value)}>
              {owners.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
