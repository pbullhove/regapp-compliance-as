// src/pages/Scan.jsx
import { useEffect, useRef, useState } from "react";
import AppShell from "../components/AppShell.jsx";
import Card from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import { createLocalItem } from "../lib/store.js";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";

const LAST_CAM_KEY = "entryflow_last_camera";

export default function Scan() {
  const [result, setResult] = useState("");
  const [status, setStatus] = useState("");
  const [cameras, setCameras] = useState([]);
  const [deviceId, setDeviceId] = useState(localStorage.getItem(LAST_CAM_KEY) || "");
  const [camError, setCamError] = useState("");

  const videoRef = useRef(null);
  const zxingRef = useRef(null);
  const rafRef = useRef(0);

  // 1) Finn riktig kamera – prioriter bakkamera robust
  useEffect(() => {
    (async () => {
      try {
        // a) Be først om kamera som "environment" for å få labels + faktisk back-track
        let envStream = null;
        try {
          envStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { exact: "environment" } }, // strengt først
            audio: false,
          });
        } catch {
          try {
            envStream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: "environment" } }, // mer fleksibel
              audio: false,
            });
          } catch {
            // Fortsetter uten envStream (faller tilbake senere)
          }
        }

        let envDeviceId = "";
        if (envStream) {
          const track = envStream.getVideoTracks()[0];
          const settings = track?.getSettings?.() || {};
          envDeviceId = settings.deviceId || "";
          // Stopp midlertidig stream; vi starter “ordentlig” under
          envStream.getTracks().forEach((t) => t.stop());
        }

        // b) Nå har vi labels; list enheter
        const all = await navigator.mediaDevices.enumerateDevices();
        const cams = all.filter((d) => d.kind === "videoinput");
        setCameras(cams);

        // c) Velg default deviceId i denne prioriteten:
        //    1) tidligere valgt (localStorage)
        //    2) envDeviceId (fra ekte environment-track)
        //    3) første som matcher back|rear|environment i label
        //    4) første kamera i lista
        if (!deviceId) {
          const saved = localStorage.getItem(LAST_CAM_KEY) || "";
          const bySaved = cams.find((c) => c.deviceId === saved);
          const byEnv = envDeviceId && cams.find((c) => c.deviceId === envDeviceId);
          const byLabel = cams.find((c) => /back|rear|environment/i.test(c.label));
          const fallback = cams[0];

          const preferred =
            bySaved || byEnv || byLabel || fallback;

          if (preferred) setDeviceId(preferred.deviceId);
        }
      } catch (e) {
        console.warn(e);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2) Start stream + skanning for valgt deviceId
  useEffect(() => {
    if (!deviceId || !videoRef.current) return;
    localStorage.setItem(LAST_CAM_KEY, deviceId);

    let stopped = false;
    let stream;

    (async () => {
      try {
        setCamError("");
        const constraints = {
          audio: false,
          video: {
            deviceId: { exact: deviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        };
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        const v = videoRef.current;
        v.srcObject = stream;
        v.setAttribute("playsinline", "true"); // iOS
        v.muted = true;
        await v.play();

        // A) Raskest: Native BarcodeDetector
        if ("BarcodeDetector" in window) {
          const det = new window.BarcodeDetector({ formats: ["qr_code"] });
          const loop = async () => {
            if (stopped) return;
            try {
              const codes = await det.detect(v);
              if (codes && codes[0]?.rawValue) setResult(codes[0].rawValue);
            } catch {}
            rafRef.current = requestAnimationFrame(loop);
          };
          rafRef.current = requestAnimationFrame(loop);
          return; // ikke start ZXing hvis BD kjører
        }

        // B) Fallback: ZXing
        const hints = new Map();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
        hints.set(DecodeHintType.TRY_HARDER, true);

        const reader = new BrowserMultiFormatReader(hints, 150);
        zxingRef.current = reader;

        await reader.decodeFromVideoDevice(deviceId, v, (res, err) => {
          if (res) setResult(res.getText());
          // err forekommer ofte mellom frames — ignorer
        });
      } catch (e) {
        setCamError(e?.message || "Klarte ikke starte kamera");
      }
    })();

    return () => {
      stopped = true;
      cancelAnimationFrame(rafRef.current);
      try {
        zxingRef.current?.reset();
      } catch {}
      const v = videoRef.current;
      const s = v?.srcObject;
      if (s && s.getTracks) s.getTracks().forEach((t) => t.stop());
      if (v) v.srcObject = null;
    };
  }, [deviceId]);

  function save() {
    if (!result) return;
    createLocalItem({ title: "", code: result, owner: "" });
    setStatus("Lagret 💾");
    setTimeout(() => setStatus(""), 1500);
  }

  return (
    <AppShell title="Scan QR">
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-semibold flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-brand-600 inline-block"></span>
            Scan QR
          </h1>

          {/* Behold kun nedtrekket for eksplisitt valg */}
          {cameras.length > 0 && (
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

        <div className="rounded-2xl overflow-hidden border border-slate-200 bg-black/90">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-[320px] object-contain bg-black"
          />
        </div>
        {camError && <p className="text-sm text-red-600 mt-2">{camError}</p>}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-2">Resultat</h2>
        <pre className="text-sm break-all mb-3">{result || "Ingen kode funnet enda."}</pre>
        <div className="flex gap-2">
          <Button onClick={save} disabled={!result}>
            Legg inn
          </Button>
          <Button as="a" href="/" variant="secondary">
            Tilbake
          </Button>
        </div>
        {status && <p className="mt-2 text-sm text-gray-600">{status}</p>}
      </Card>
    </AppShell>
  );
}
