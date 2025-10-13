// src/pages/Home.jsx

import { useState } from "react";
import Card from "../components/Card.jsx";
import Toast from "../components/Toast.jsx";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [toast, setToast] = useState("");
  const navigate = useNavigate();

  // 💡 Liste over kort - enklere å utvide senere
  const actions = [
    {
      title: "Registrer ny eiendel",
      desc: "Legg til nytt utstyr i systemet",
      path: "register-item",
    },
    {
      title: "Overføre et eierskap til en annen",
      desc: "Overfør eierskap av registrert utstyr",
      path: "transfer-ownership",
    },
    {
      title: "Se mine eiendeler",
      desc: "Se og administrer ditt registrerte utstyr",
      path: "my-items",
    },
  ];

  return (
    <>
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Velkommen til QuickTag
          </h1>
          <p className="text-gray-600">Velg hva du vil gjøre</p>
        </div>

        <div className="space-y-4">
          {actions.map(({ title, desc, path }) => (
            <Card
              key={path}
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => navigate(path)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {title}
                  </h3>
                  <p className="text-sm text-gray-600">{desc}</p>
                </div>
                <ArrowRight size={20} className="text-gray-400" />
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Toast open={!!toast} onClose={() => setToast("")}>
        {toast}
      </Toast>
    </>
  );
}
