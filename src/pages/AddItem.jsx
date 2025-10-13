
export default function AddItem() {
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


    }
    
    return <div> Additem Placeholder </div>
}