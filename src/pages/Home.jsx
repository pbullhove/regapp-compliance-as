// src/pages/Home.jsx

import { useEffect, useMemo, useState, useRef } from "react";
import AppShell from "../components/AppShell.jsx";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import Toast from "../components/Toast.jsx";
import Modal from "../components/Modal.jsx";
import { Pencil, Trash2, ArrowLeft, Search, ArrowRight } from "lucide-react";
import { BrowserMultiFormatReader } from "@zxing/browser";



import {
  loadItems, saveItems, createLocalItem, deleteLocalItem, updateLocalItem,
  loadOwners, addOwner
} from "../lib/store.js";

export default function Home() {
  // navigation state
  const [currentView, setCurrentView] = useState("landing"); // "landing", "register", "transfer", "myItems"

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
    const created = createLocalItem({ title, code, owner: "meg" });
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

  // Landing page component
  const LandingPage = () => (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Velkommen til QuickTag</h1>
        <p className="text-gray-600">Velg hva du vil gjøre</p>
      </div>
      
      <div className="space-y-4">
        <Card 
          className="p-6 hover:shadow-lg transition-shadow cursor-pointer" 
          onClick={() => setCurrentView("register")}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Registrer ny eiendel</h3>
              <p className="text-sm text-gray-600">Legg til nytt utstyr i systemet</p>
            </div>
            <ArrowRight size={20} className="text-gray-400" />
          </div>
        </Card>

        <Card 
          className="p-6 hover:shadow-lg transition-shadow cursor-pointer" 
          onClick={() => setCurrentView("transfer")}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Overføre et eierskap til en annen</h3>
              <p className="text-sm text-gray-600">Overfør eierskap av registrert utstyr</p>
            </div>
            <ArrowRight size={20} className="text-gray-400" />
          </div>
        </Card>
        
        <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setCurrentView("myItems")}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Se mine eiendeler</h3>
              <p className="text-sm text-gray-600">Se og administrer ditt registrerte utstyr</p>
            </div>
            <ArrowRight size={20} className="text-gray-400" />
          </div>
        </Card>
      </div>
    </div>
  );

  // Transfer ownership component
  const TransferOwnership = () => {
    const predefinedOwners = [
      { value: "A. Skjeldemann", label: "A. Skjeldemann" },
      { value: "E. Lundemann", label: "E. Lundemann" },
      { value: "H. Bulldozer", label: "H. Bulldozer" }
    ];
    
    const [selectedDevice, setSelectedDevice] = useState("");
    const [selectedRecipient, setSelectedRecipient] = useState("");
    const [transferInProgress, setTransferInProgress] = useState(false);
    const [transferMessage, setTransferMessage] = useState("");
    
    // Check if transfer button should be enabled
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
        <div className="mb-4">
          <Button 
            variant="subtle" 
            className="flex items-center gap-2" 
            onClick={() => setCurrentView("landing")}
          >
            <ArrowLeft size={16} />
            Tilbake
          </Button>
        </div>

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

  // Register new item component with integrated scanning
  // Register new item component with integrated scanning (stabil versjon)
  const RegisterNewItem = () => {
    const [scanResult, setScanResult] = useState("");
    const [showManualInput, setShowManualInput] = useState(false);
    const [manualId, setManualId] = useState("");
    const [scanStatus, setScanStatus] = useState("");
    const videoRef = useRef(null);
    const [cameras, setCameras] = useState([]);
    const [deviceId, setDeviceId] = useState("");
    const [camError, setCamError] = useState("");

        // --- Foto (for dokumentasjon) ---
    const [showPhotoCapture, setShowPhotoCapture] = useState(false);
    const [capturedPhotos, setCapturedPhotos] = useState([]);
    const [photoCamError, setPhotoCamError] = useState("");
    const photoVideoRef = useRef(null);
    const canvasRef = useRef(null);
    
    // refs for scanning
    const zxingReaderRef = useRef(null);
    const zxingControlsRef = useRef(null);
    const rafRef = useRef(0);
    const foundRef = useRef(false); // 🔒 lås første treff

    // --- Hent kameraer og velg bakkamera ---
    useEffect(() => {
      (async () => {
        try {
          let envStream = null;
          try {
            envStream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: "environment" } },
              audio: false,
            });
          } catch {}

          let envDeviceId = "";
          if (envStream) {
            const track = envStream.getVideoTracks()[0];
            envDeviceId = track?.getSettings?.().deviceId || "";
            envStream.getTracks().forEach((t) => t.stop());
          }

          const all = await navigator.mediaDevices.enumerateDevices();
          const cams = all.filter((d) => d.kind === "videoinput");
          setCameras(cams);

          if (cams.length > 0 && !deviceId) {
            const byEnv = envDeviceId && cams.find((c) => c.deviceId === envDeviceId);
            const byLabel = cams.find((c) => /back|rear|environment/i.test(c.label));
            const fallback = cams[0];
            const preferred = byEnv || byLabel || fallback;
            if (preferred) setDeviceId(preferred.deviceId);
          }
        } catch (e) {
          console.warn(e);
          setCamError("Kunne ikke få tilgang til kamera");
        }
      })();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // --- Start stream + scanning når deviceId er klart ---
    useEffect(() => {
      if (!deviceId || !videoRef.current) return;

      let stopped = false;
      let stream;
      let failoverTimer;

      const setOnce = (val) => {
        if (!val) return;
        if (foundRef.current) return;
        foundRef.current = true;
        const value = String(val).trim();
        console.log("QR funnet:", value);
        setScanResult(value);
        setCode(value);                // ⬅️ oppdaterer koden i registreringsskjemaet
        setScanStatus("✅ QR-kode funnet");
        // navigator.vibrate?.(15);
      };

      async function startZXing(videoEl) {
        if (stopped) return;
        setScanStatus("Scanner aktiv (ZXing) – hold QR-kode foran kameraet");
        const reader = new BrowserMultiFormatReader();
        zxingReaderRef.current = reader;
        const controls = reader.decodeFromVideoElement(videoEl, (res /*, err */) => {
          if (stopped) return;
          if (res) setOnce(res.getText());
        });
        zxingControlsRef.current = controls;
      }

      (async () => {
        try {
          setCamError("");
          foundRef.current = false;   // ny runde
          setScanResult("");
          setScanStatus("Starter kamera…");

          const constraints = {
            audio: false,
            video: {
              deviceId: { exact: deviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          };

          // Start kamera
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          const v = videoRef.current;
          v.srcObject = stream;
          v.setAttribute("playsinline", "true");
          v.muted = true;
          await v.play();
          await new Promise((r) => {
            if (v.readyState >= 2) return r();
            v.onloadedmetadata = () => r();
          });

          // BarcodeDetector? Sjekk faktisk støtte for qr_code
          let bdSupported = false;
          try {
            if ("BarcodeDetector" in window) {
              const fmts = (await window.BarcodeDetector.getSupportedFormats?.()) || [];
              bdSupported = Array.isArray(fmts) && fmts.map(String).includes("qr_code");
            }
          } catch {
            bdSupported = false;
          }

          if (bdSupported) {
            setScanStatus("Scanner aktiv – hold QR-kode foran kameraet");
            const det = new window.BarcodeDetector({ formats: ["qr_code"] });
            let hit = false;

            const loop = async () => {
              if (stopped) return;
              try {
                const codes = await det.detect(v);
                const value = codes?.[0]?.rawValue;
                if (value) {
                  hit = true;
                  setOnce(value);
                }
              } catch {}
              rafRef.current = requestAnimationFrame(loop);
            };
            rafRef.current = requestAnimationFrame(loop);

            // Fallback til ZXing hvis BD ikke treffer innen 2.5s
            failoverTimer = setTimeout(() => {
              if (!hit && !stopped && !foundRef.current) {
                cancelAnimationFrame(rafRef.current);
                startZXing(v);
              }
            }, 2500);
            return;
          }

          // Ingen BD-støtte → ZXing direkte
          await startZXing(v);
        } catch (e) {
          setCamError(e?.message || "Klarte ikke starte kamera");
          setScanStatus("");
        }
      })();

      return () => {
        stopped = true;
        clearTimeout(failoverTimer);
        cancelAnimationFrame(rafRef.current);

        try {
          zxingControlsRef.current?.stop?.();
          zxingReaderRef.current?.reset?.();
        } catch {}

        const v = videoRef.current;
        const s = v?.srcObject;
        if (s && s.getTracks) s.getTracks().forEach((t) => t.stop());
        if (v) v.srcObject = null;

        foundRef.current = false; // tilbakestill lås ved unmount
      };
    }, [deviceId]);

    // --- Manuell lagring ---
    const handleManualSave = () => {
      if (manualId.trim()) {
        const v = manualId.trim();
        setCode(v);
        setScanResult(v);
        setShowManualInput(false);
        setManualId("");
        setToast("ID lagt til manuelt");
      }
    };

    // Photo capture functions
    const startPhotoCapture = async () => {
      try {
        setPhotoCamError("");
        const constraints = {
          video: {
            facingMode: { ideal: "environment" }, // Prefer back camera
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        };
        
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        const video = photoVideoRef.current;
        if (video) {
          video.srcObject = stream;
          video.setAttribute("playsinline", "true");
          video.muted = true;
          await video.play();
          setShowPhotoCapture(true);
        }
      } catch (error) {
        setPhotoCamError("Kunne ikke starte kamera for fotografering");
        console.error("Photo camera error:", error);
      }
    };

    const stopPhotoCapture = () => {
      const video = photoVideoRef.current;
      if (video && video.srcObject) {
        const stream = video.srcObject;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        video.srcObject = null;
      }
      setShowPhotoCapture(false);
    };

    const takePhoto = () => {
      const video = photoVideoRef.current;
      const canvas = canvasRef.current;
      
      if (video && canvas) {
        const context = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Draw the video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to data URL
        const dataURL = canvas.toDataURL('image/jpeg', 0.8);
        
        // Add to captured photos
        const newPhoto = {
          id: Date.now(),
          dataURL: dataURL,
          timestamp: new Date().toLocaleString()
        };
        
        setCapturedPhotos(prev => [...prev, newPhoto]);
        setToast("Bilde tatt!");
      }
    };

    const deletePhoto = (photoId) => {
      setCapturedPhotos(prev => prev.filter(photo => photo.id !== photoId));
      setToast("Bilde slettet");
    };

return (
    <>
      <div className="mb-4">
        <Button
          variant="subtle"
          className="flex items-center gap-2"
          onClick={() => setCurrentView("landing")}
        >
          <ArrowLeft size={16} />
          Tilbake
        </Button>
      </div>

      {/* Scanner Card */}
      <Card className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Scan QR-kode</h2>
          {cameras.length > 1 && (
            <select
              className="rounded-lg border p-2 text-xs"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
            >
              {cameras.map((c) => (
                <option key={c.deviceId} value={c.deviceId}>
                  {c.label || "Kamera"}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="rounded-2xl overflow-hidden border border-slate-200 bg-black/90 mb-3">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-[320px] object-contain bg-black"
          />
        </div>

        {camError && <p className="text-sm text-red-600 mb-2">{camError}</p>}
        {scanStatus && <p className="text-sm text-blue-600 mb-2">{scanStatus}</p>}

        <div>
          <h3 className="font-medium mb-2">Resultat:</h3>
          <pre className="text-sm break-all mb-3 p-3 bg-gray-50 rounded-lg">
            {scanResult || code || "Ingen kode funnet enda."}
          </pre>
          <Button variant="subtle" onClick={() => setShowManualInput(true)}>
            Legg inn manuelt
          </Button>
        </div>
      </Card>

      {/* Manuell input */}
      {showManualInput && (
        <Card className="mb-4 border-blue-200 bg-blue-50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-blue-900">Legg inn ID manuelt</h3>
            <Button
              variant="subtle"
              onClick={() => {
                setShowManualInput(false);
                setManualId("");
              }}
            >
              Lukk
            </Button>
          </div>

          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              ID:
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Skriv inn ID..."
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleManualSave()}
              autoFocus
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="subtle"
              onClick={() => {
                setShowManualInput(false);
                setManualId("");
              }}
            >
              Avbryt
            </Button>
            <Button onClick={handleManualSave} disabled={!manualId.trim()}>
              Lagre
            </Button>
          </div>
        </Card>
      )}


        
        {/* Registration Form */}
        <Card>
          <h2 className="text-lg font-semibold mb-3">Registrer eiendel</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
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
              <label className="text-xs text-gray-600">Kode/ID</label>
              <input
                className="mt-1 w-full rounded-xl border p-3 focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                placeholder="Scannet kode vises her"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e)=>e.key==="Enter"&&save()}
              />
            </div>
          </div>

        </Card>

        {/* Photo capture section */}
        <Card>
          <h2 className="text-lg font-semibold mb-3">Ta bilder</h2>
          
          {!showPhotoCapture ? (
            <div className="text-center py-4">
              <p className="text-sm text-gray-600 mb-4">
                Ta bilder av enheten for dokumentasjon
              </p>
              <Button onClick={startPhotoCapture}>
                Aktiver kamera
              </Button>
              {photoCamError && (
                <p className="text-sm text-red-600 mt-2">{photoCamError}</p>
              )}
            </div>
          ) : (
            <div>
              {/* Camera view */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-black/90 mb-4">
                <video
                  ref={photoVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-[320px] object-contain bg-black"
                />
              </div>
              
              {/* Camera controls */}
              <div className="flex gap-2 justify-center mb-4">
                <Button onClick={takePhoto}>
                  📷 Ta bilde
                </Button>
                <Button variant="subtle" onClick={stopPhotoCapture}>
                  Lukk kamera
                </Button>
              </div>
            </div>
          )}

          {/* Captured photos */}
          {capturedPhotos.length > 0 && (
            <div className="mt-4">
              <h3 className="font-medium mb-3">
                Tatte bilder ({capturedPhotos.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {capturedPhotos.map((photo) => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.dataURL}
                      alt="Tatt bilde"
                      className="w-full h-24 object-cover rounded-lg border"
                    />
                    <button
                      onClick={() => deletePhoto(photo.id)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                    <div className="text-xs text-gray-500 mt-1">
                      {photo.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hidden canvas for photo capture */}
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </Card>

        {/* Save button at the bottom */}
        <div className="flex justify-end">
          <Button onClick={save} disabled={saving || (!title.trim() && !code.trim())}>
            {saving ? "Lagrer…" : "Lagre eiendel"}
          </Button>
        </div>
      </>
    );
  };

  // My Items component
  const MyItems = () => (
    <>
      <div className="mb-4">
        <Button 
          variant="subtle" 
          className="flex items-center gap-2" 
          onClick={() => setCurrentView("landing")}
        >
          <ArrowLeft size={16} />
          Tilbake
        </Button>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Mine eiendeler</h2>
          <div className="flex items-center gap-2">
            <Search size={16} className="text-gray-400" />
            <input
              className="rounded-xl border border-slate-300 p-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
              placeholder="Søk i mine eiendeler…"
              value={q}
              onChange={(e)=>setQ(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm mb-2">Ingen eiendeler registrert enda.</p>
            <Button 
              variant="subtle" 
              onClick={() => setCurrentView("transfer")}
            >
              Registrer din første eiendel
            </Button>
          </div>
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
    </>
  );

  return (
    <AppShell title="QuickTag" onNavigate={setCurrentView}>
      {currentView === "landing" && <LandingPage />}
      {currentView === "register" && <RegisterNewItem />}
      {currentView === "transfer" && <TransferOwnership />}
      {currentView === "myItems" && <MyItems />}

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
