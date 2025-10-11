// src/pages/MyItems.jsx

import { useState } from "react";
import AppShell from "../components/AppShell.jsx";
import Card from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import { Pencil, Trash2, Monitor, Tablet } from "lucide-react";

export default function MyItems() {
  // Sample data - i fremtiden kan dette hentes fra localStorage eller API
  const [items] = useState([
    {
      id: "PC-2024-001",
      name: "Dell OptiPlex 7090",
      type: "PC",
      model: "OptiPlex 7090 MT",
      serialNumber: "DXKG9X3",
      owner: "meg",
      location: "Kontor 101",
      purchaseDate: "2024-01-15",
      status: "Aktiv"
    },
    {
      id: "TAB-2024-015",
      name: "iPad Pro 12.9",
      type: "Tablet", 
      model: "iPad Pro 12.9-inch (6th gen)",
      serialNumber: "DMQP8KL2WX",
      owner: "meg",
      location: "Mobil",
      purchaseDate: "2024-03-20",
      status: "Aktiv"
    }
  ]);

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

  return (
    <AppShell title="Mine eiendeler">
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
    </AppShell>
  );
}