

import { useEffect,useState} from "react";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import {
  loadItems
} from "../lib/store.js";
import BackButton from "../components/BackButton.jsx";



export default function TransferOwnership() { // Transfer ownership component
    const predefinedOwners = [
      { value: "A. Skjeldemann", label: "A. Skjeldemann" },
      { value: "E. Lundemann", label: "E. Lundemann" },
      { value: "H. Bulldozer", label: "H. Bulldozer" },
      { value: "P. Bulldog", label: "P. Bulldog" }
    ];

    const [items, setItems] = useState([])
    
    const [selectedDevice, setSelectedDevice] = useState("");
    const [selectedRecipient, setSelectedRecipient] = useState("");
    const [transferInProgress, setTransferInProgress] = useState(false);
    const [transferMessage, setTransferMessage] = useState("");
    
    // Check if transfer button should be enabled
    useEffect(() => {
        const items = loadItems(); 
        setItems(items); 
    }, [])

    const canTransfer = selectedDevice && selectedRecipient && !transferInProgress;
    
    // Handle transfer initiation
    const initiateTransfer = () => {
      if (!canTransfer) return;
      
      const device = items.find(item => item.id === selectedDevice);
      const deviceName = device?.title || "Uten navn";
      
      setTransferInProgress(true);
      setTransferMessage(
        `Overførelse startet. ${selectedRecipient} har fått en forespørsel om å godta ansvaret for ${deviceName}. Når han/hun godtar overførsel av eierskapet er overførselen gjennomført.`
      );
      
      // Reset form fields after a short delay to ensure message is displayed
      setTimeout(() => {
        setSelectedDevice("");
        setSelectedRecipient("");
      }, 100);
    };
    
    return (
      <>
        <BackButton/>

        {items.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <h2 className="text-lg font-semibold mb-2">Ingen eiendeler å overføre</h2>
              <p className="text-gray-600 mb-4">Du må først registrere noen eiendeler før du kan overføre eierskap.</p>
              <Button onClick={() => setCurrentView("register")}>
                Registrer din første eiendel
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <Card className="mb-6">
              <h2 className="text-lg font-semibold mb-6">Overfør eierskap</h2>
              
              <div className="space-y-6">
                {/* Device selection */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Eiendel:
                  </label>
                  <select
                    className="w-full rounded-xl border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={selectedDevice}
                    onChange={(e) => setSelectedDevice(e.target.value)}
                    disabled={transferInProgress}
                  >
                    <option value="">Velg eiendel...</option>
                    {items.map((device) => (
                      <option key={device.id} value={device.id}>
                        {device.title || "Uten navn"} 
                        {device.code && ` (${device.code})`}
                        {" - Nåværende eier: " + device.owner}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Recipient selection */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Overfør til person:
                  </label>
                  <select
                    className="w-full rounded-xl border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={selectedRecipient}
                    onChange={(e) => setSelectedRecipient(e.target.value)}
                    disabled={transferInProgress}
                  >
                    <option value="">Velg mottaker...</option>
                    {predefinedOwners.map((owner) => (
                      <option key={owner.value} value={owner.value}>
                        {owner.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Transfer button */}
                <div className="flex justify-end">
                  <Button 
                    onClick={initiateTransfer}
                    disabled={!canTransfer}
                    className={!canTransfer ? "opacity-50 cursor-not-allowed" : ""}
                  >
                    {transferInProgress ? "Sender forespørsel..." : "Overfør"}
                  </Button>
                </div>
              </div>
            </Card>

            {/* Transfer status message */}
            {transferMessage && (
              <Card className="border-blue-200 bg-blue-50">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="font-medium text-blue-900 mb-1">Overførelse i gang</h3>
                    <p className="text-sm text-blue-700">{transferMessage}</p>
                  </div>
                </div>
              </Card>
            )}
          </>
        )}


    </>
    );
  };