import { useNavigate } from "react-router-dom"
import Button from "./Button.jsx";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
    const navigate = useNavigate(); 
    return <div className="mb-4">
            <Button
              variant="subtle"
              className="flex items-center gap-2"
              onClick={() => navigate("/")}
            >
              <ArrowLeft size={16} />
              Tilbake
            </Button>
          </div>
}