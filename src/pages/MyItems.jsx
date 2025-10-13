// src/pages/MyItems.jsx

import { useEffect, useState } from "react";
import Card from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import { Pencil, Trash2, Monitor, Tablet } from "lucide-react";
import Modal from "../components/Modal.jsx";

import {
  loadItems, saveItems, createLocalItem, deleteLocalItem, updateLocalItem,
  loadOwners, addOwner
} from "../lib/store.js";

export default function MyItems() {
  // Sample data - i fremtiden kan dette hentes fra localStorage eller API
  const [items, setItems] = useState([]);
  const [owners, setOwners] = useState([]);

  // form
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [owner, setOwner] = useState("");


  function persist(next) { setItems(next); saveItems(next); }

  function remove(id) {
    const next = deleteLocalItem(id);
    setItems(next);
    setToast("Slettet 🗑️");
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

  useEffect(() => {
    setItems(loadItems());
    const os = loadOwners();
    setOwners(os);
    if (os[0]) setOwner(os[0]);
  }, []);


  // edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editOwner, setEditOwner] = useState("");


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

  const getIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'pc':
        return <Monitor size={20} className="text-blue-600" />;
      case 'tablet':
        return <Tablet size={20} className="text-green-600" />;
      default:
        return <Monitor size={20} className="text-gray-600" />;
    }
  };


  useEffect(() => {
    const items = loadItems();
    setItems(items)

    const owners = loadOwners();
    setOwners(owners)
  }, [])

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'aktiv':
        return 'bg-green-100 text-green-800';
      case 'inaktiv':
        return 'bg-red-100 text-red-800';
      case 'vedlikehold':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  console.log("items: ", items)
  return (
    <>
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Mine eiendeler</h1>
          <div className="text-sm text-gray-600">
            Totalt: {items.length} enheter
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-2 font-medium text-gray-700">Utstyr</th>
                <th className="text-left py-3 px-2 font-medium text-gray-700">ID</th>
                <th className="text-left py-3 px-2 font-medium text-gray-700">Modell</th>
                <th className="text-left py-3 px-2 font-medium text-gray-700">Serienummer</th>
                <th className="text-left py-3 px-2 font-medium text-gray-700">Lokasjon</th>
                <th className="text-left py-3 px-2 font-medium text-gray-700">Status</th>
                <th className="text-left py-3 px-2 font-medium text-gray-700">Handlinger</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-2">
                    <div className="flex items-center gap-3">
                      {getIcon(item.type)}
                      <div>
                        <div className="font-medium text-gray-900">{item.name}</div>
                        <div className="text-sm text-gray-500">{item.type}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2">
                    <span className="font-mono text-sm text-blue-600">{item.id}</span>
                  </td>
                  <td className="py-4 px-2 text-gray-700">{item.model}</td>
                  <td className="py-4 px-2">
                    <span className="font-mono text-sm text-gray-600">{item.serialNumber}</span>
                  </td>
                  <td className="py-4 px-2 text-gray-700">{item.location}</td>
                  <td className="py-4 px-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-4 px-2">
                    <div className="flex gap-1">
                      <Button variant="subtle" className="px-2 py-1 text-xs">
                        <Pencil size={12} />
                      </Button>
                      <Button variant="dangerSubtle" className="px-2 py-1 text-xs">
                        <Trash2 size={12} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {items.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">Ingen eiendeler registrert.</p>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-3">Sammendrag</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-xl">
            <div className="text-2xl font-bold text-blue-600">{items.filter(i => i.type === 'PC').length}</div>
            <div className="text-sm text-blue-700">PC-er</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-xl">
            <div className="text-2xl font-bold text-green-600">{items.filter(i => i.type === 'Tablet').length}</div>
            <div className="text-sm text-green-700">Nettbrett</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-xl">
            <div className="text-2xl font-bold text-gray-600">{items.filter(i => i.status === 'Aktiv').length}</div>
            <div className="text-sm text-gray-700">Aktive</div>
          </div>
        </div>
      </Card>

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
          <input className="mt-1 w-full rounded-xl border p-3" value={editTitle} onChange={e => setEditTitle(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-600">Kode</label>
            <input className="mt-1 w-full rounded-xl border p-3" value={editCode} onChange={e => setEditCode(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-600">Eier</label>
            <select className="mt-1 w-full rounded-xl border p-3" value={editOwner} onChange={e => setEditOwner(e.target.value)}>
              {owners.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
      </Modal>

    </>
  );
}