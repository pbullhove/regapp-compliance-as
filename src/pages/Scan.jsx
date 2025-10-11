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
  const [engine, setEngine] = useState(""); // "BD" | "ZX" | ""

  const videoRef = useRef(null);
  const zxingReaderRef = useRef(null);
  const zxingControlsRef = useRef(null);
  const rafRef = useRef(0);
  const lastValueRef = useRef("");

  // 1) Finn kamera – prioriter bakkamera
  useEffect(() => {
    (async () => {
      try {
        // Få labels + deviceId for bakkamera
        let envStream = null;
        try {
          envStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { exact: "environment" } },
            audio: false,
          });
        } catch {
          try {
            envStream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: "environment" } },
              audio: false,
            });
          } catch {}
        }

        let envDeviceId = "";
        if (envStream) {
          const track = envStream.getVideoTracks()[0];
          envDeviceId = track?.getSettings?.().deviceId || "";
          envStream.getTracks().forEach((t) => t.stop());
        }

        const all = await navigator.mediaDevices.enumerateDevices();
        const cams = all.filter((d) => d.kind === "videoinput");
        setCameras(cams);

        if (!deviceId) {
          const saved = localStorage.getItem(LAST_CAM_KEY) || "";
          const bySaved = cams.find((c) => c.deviceId === saved);
          const byEnv = envDeviceId && cams.find((c) => c.deviceId === envDeviceId);
          const byLabel = cams.find((c) => /back|rear|environment/i.test(c.label));
          const fallback = cams[0];
          const preferred = bySaved || byEnv || byLabel || fallback;
          if (preferred) setDeviceId(preferred.deviceId);
        }
      } catch (e) {
        console.warn(e);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2) Start én stream → bruk samme video for BD eller ZX
  useEffect(() => {
    if (!deviceId || !videoRef.current) return;
    localStorage.setItem(LAST_CAM_KEY, deviceId);

    let stopped = false;
    let stream;
    let failoverTimer;

    const setOnce = (val) => {
      if (!val) return;
      if (lastValueRef.current === val) return;
      lastValueRef.current = val;
      setResult(val);
      // navigator.vibrate?.(15); // valgfritt
    };

    async function startZXingFromVideo(videoEl) {
      if (stopped) return;
      setEngine("ZX");

      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
      hints.set(DecodeHintType.TRY_HARDER, true);

      const reader = new BrowserMultiFormatReader(hints, 200);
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
        setEngine("");
        lastValueRef.current = "";

        const constraints = {
          audio: false,
          video: {
            deviceId: { exact: deviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        };

        // Start stream på video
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

        // A) BarcodeDetector – kun hvis qr_code faktisk støttes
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
          setEngine("BD");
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

          // Failover til ZX hvis BD ikke treffer raskt
          failoverTimer = setTimeout(() => {
            if (!hit && !stopped) {
              cancelAnimationFrame(rafRef.current);
              startZXingFromVideo(v);
            }
          }, 2500);
          return;
        }

        // B) Ingen BD → ZX direkte fra samme video
        await startZXingFromVideo(v);
      } catch (e) {
        setCamError(e?.message || "Klarte ikke starte kamera");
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
            <span className="h-3 w-3 rounded-full bg-brand-600 inline-block" />
            Scan QR
          </h1>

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

        <div className="rounded-2xl overflow-hidden border border-slate-200 bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-[320px] object-contain bg-black"
          />
        </div>

        <p className="text-xs text-slate-500 mt-2">
          Motor: <b>{engine || "starter…"}</b>
        </p>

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
