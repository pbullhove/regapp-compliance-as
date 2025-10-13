import { useEffect, useState, useRef } from "react";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import BackButton from "../components/BackButton.jsx";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { createLocalItem } from "../lib/store.js";
import { useNavigate } from "react-router-dom";


export default function RegisterNewItem() {
    // form
    const [title, setTitle] = useState("");
    const [code, setCode] = useState("");
    const [owner, setOwner] = useState("");

    const navigate = useNavigate(); 

    const [saving, setSaving] = useState(false);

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
      <BackButton/>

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