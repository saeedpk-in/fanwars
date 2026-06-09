"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { updateProfileImage } from "@/actions/profileActions";
import { X, Upload, Loader2, Award, Check } from "lucide-react";

interface AvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  favoriteTeam: string;
  onAvatarUpdated: (newUrl: string) => void;
}

const PLAYER_TEMPLATES = [
  {
    id: "template_messi",
    name: "Lionel Messi",
    desc: "The Argentine Maestro",
    bgColor: "from-sky-400 to-white",
    jerseyColor: "#75aadb",
    number: "10",
  },
  {
    id: "template_ronaldo",
    name: "Cristiano Ronaldo",
    desc: "The Portuguese Machine",
    bgColor: "from-red-500 to-green-600",
    jerseyColor: "#da291c",
    number: "7",
  },
  {
    id: "template_neymar",
    name: "Neymar Jr",
    desc: "The Brazilian Samba",
    bgColor: "from-yellow-400 to-green-500",
    jerseyColor: "#fedd00",
    number: "10",
  },
];

export default function AvatarModal({ isOpen, onClose, favoriteTeam, onAvatarUpdated }: AvatarModalProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [canvasUrl, setCanvasUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setSelectedTemplate(null);
      setImageFile(null);
      setPreviewUrl(null);
      setCanvasUrl(null);
      setError("");
    }
  }, [isOpen]);

  // Redraw canvas whenever user uploads a custom picture
  useEffect(() => {
    if (!previewUrl) return;

    const img = new Image();
    img.src = previewUrl;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const size = 300;
      canvas.width = size;
      canvas.height = size;

      // 1. Draw Flag Background based on Favorite Team
      ctx.clearRect(0, 0, size, size);
      const team = favoriteTeam.toLowerCase();

      if (team.includes("argentina")) {
        // Light blue & white stripes
        const stripe = size / 3;
        ctx.fillStyle = "#75aadb";
        ctx.fillRect(0, 0, size, stripe);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, stripe, size, stripe);
        ctx.fillStyle = "#75aadb";
        ctx.fillRect(0, stripe * 2, size, stripe);
        
        // Gold sun circle in center
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#f59e0b";
        ctx.fill();
      } else if (team.includes("brazil")) {
        // Green background, yellow diamond in middle, blue circle in center
        ctx.fillStyle = "#009c3b";
        ctx.fillRect(0, 0, size, size);

        ctx.fillStyle = "#ffdf00";
        ctx.beginPath();
        ctx.moveTo(size / 2, 25);
        ctx.lineTo(size - 25, size / 2);
        ctx.lineTo(size / 2, size - 25);
        ctx.lineTo(25, size / 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#002776";
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, 45, 0, Math.PI * 2);
        ctx.fill();

        // White stripe curve
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2 + 10, 45, Math.PI * 1.1, Math.PI * 1.8);
        ctx.stroke();
      } else if (team.includes("portugal")) {
        // Green & Red split
        ctx.fillStyle = "#00662d";
        ctx.fillRect(0, 0, size * 0.4, size);
        ctx.fillStyle = "#da291c";
        ctx.fillRect(size * 0.4, 0, size * 0.6, size);

        // Gold sphere shield in center split
        ctx.fillStyle = "#ffdf00";
        ctx.beginPath();
        ctx.arc(size * 0.4, size / 2, 35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#da291c";
        ctx.fillRect(size * 0.4 - 15, size / 2 - 15, 30, 30);
      } else if (team.includes("germany")) {
        // Black, Red, Gold horizontal stripes
        const stripe = size / 3;
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, size, stripe);
        ctx.fillStyle = "#dd0000";
        ctx.fillRect(0, stripe, size, stripe);
        ctx.fillStyle = "#ffcc00";
        ctx.fillRect(0, stripe * 2, size, stripe);
      } else if (team.includes("france")) {
        // Blue, White, Red vertical splits
        const split = size / 3;
        ctx.fillStyle = "#00209f";
        ctx.fillRect(0, 0, split, size);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(split, 0, split, size);
        ctx.fillStyle = "#e42518";
        ctx.fillRect(split * 2, 0, split, size);
      } else if (team.includes("england")) {
        // White background with Red cross
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size, size);

        ctx.fillStyle = "#da291c";
        const width = 35;
        ctx.fillRect(size / 2 - width / 2, 0, width, size);
        ctx.fillRect(0, size / 2 - width / 2, size, width);
      } else {
        // Premium gold/indigo gaming gradient fallback
        const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size * 0.7);
        grad.addColorStop(0, "#1f2937");
        grad.addColorStop(1, "#111827");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
      }

      // 2. Crop Uploaded Image into Center Circle (Simulating Background Removal)
      ctx.save();
      ctx.beginPath();
      // Draw a circular mask inside the canvas
      ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
      ctx.clip();

      // Calculate source crop to maintain aspect ratio
      const imgRatio = img.width / img.height;
      let sWidth = img.width;
      let sHeight = img.height;
      let sx = 0;
      let sy = 0;

      if (imgRatio > 1) {
        // Landscape image: clip left/right
        sWidth = img.height;
        sx = (img.width - img.height) / 2;
      } else {
        // Portrait image: clip top/bottom
        sHeight = img.width;
        sy = (img.height - img.width) / 2;
      }

      // Draw client picture in circular crop
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 8, 8, size - 16, size - 16);
      ctx.restore();

      // 3. Draw premium border overlay
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
      ctx.stroke();

      // Export canvas as data URL
      setCanvasUrl(canvas.toDataURL("image/jpeg", 0.85));
    };
  }, [previewUrl, favoriteTeam]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setSelectedTemplate(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectTemplate = (tempId: string) => {
    setSelectedTemplate(tempId);
    setImageFile(null);
    setPreviewUrl(null);
    setCanvasUrl(null);
  };

  const handleSave = async () => {
    setLoading(true);
    setError("");

    try {
      let finalAvatarData = "";

      if (selectedTemplate) {
        // Save the template key
        finalAvatarData = selectedTemplate;
      } else if (canvasUrl) {
        // Save custom canvas image
        finalAvatarData = canvasUrl;
      } else {
        setError("Please select a template or upload your own image first.");
        setLoading(false);
        return;
      }

      const res = await updateProfileImage(finalAvatarData);
      if (res.success) {
        onAvatarUpdated(res.imageUrl || finalAvatarData);
        onClose();
      } else {
        setError(res.error || "Failed to update profile picture.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const renderTemplateImage = (temp: typeof PLAYER_TEMPLATES[0]) => {
    const isMessi = temp.id.includes("messi");
    const isRonaldo = temp.id.includes("ronaldo");
    const isNeymar = temp.id.includes("neymar");

    let imageUrl = "";
    if (isMessi) imageUrl = "/players/messi.jpg";
    else if (isRonaldo) imageUrl = "/players/ronaldo.png";
    else if (isNeymar) imageUrl = "/players/neymar.jpg";

    return (
      <img
        src={imageUrl}
        alt={temp.name}
        className="w-16 h-16 rounded-full border-2 border-zinc-800 object-cover bg-zinc-950"
      />
    );
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 relative overflow-hidden flex flex-col max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 p-1 hover:bg-zinc-850 rounded-xl transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="font-display font-black text-xl text-white mb-2 uppercase tracking-tight flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-400" />
          Personalize Your Avatar
        </h3>
        <p className="text-xs text-zinc-400 mb-6">Choose a legendary player or craft your portrait with your favorite team flag.</p>

        {error && (
          <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-2 px-3 rounded-xl">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-6 pr-1">
          {/* Option 1: Player Templates */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Player Templates</h4>
            <div className="grid grid-cols-3 gap-3">
              {PLAYER_TEMPLATES.map((temp) => (
                <button
                  key={temp.id}
                  onClick={() => handleSelectTemplate(temp.id)}
                  className={`p-3 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-2 ${
                    selectedTemplate === temp.id
                      ? "bg-emerald-500/10 border-emerald-500/50"
                      : "bg-zinc-950/40 border-zinc-850 hover:border-zinc-800"
                  }`}
                >
                  {renderTemplateImage(temp)}
                  <span className="text-xs font-bold text-zinc-200 block truncate w-full">{temp.name}</span>
                  <span className="text-[9px] text-zinc-500 block leading-tight">{temp.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Option 2: Upload Custom Photo */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Or Upload Custom Portrait</h4>
            <div className="flex flex-col sm:flex-row gap-5 items-center bg-zinc-950/40 border border-zinc-850 p-4 rounded-2xl">
              {/* File drop area */}
              <label className="w-32 h-32 border-2 border-zinc-800 hover:border-emerald-500/50 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0 transition-colors relative overflow-hidden">
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-zinc-500" />
                    <span className="text-[10px] text-zinc-500 font-bold mt-2">Upload Photo</span>
                  </>
                )}
              </label>

              {/* Render canvas preview and description */}
              <div className="flex-1 text-center sm:text-left space-y-2">
                <div className="text-xs font-bold text-zinc-300">Automatic Flag Background Generator</div>
                <p className="text-[10px] text-zinc-550 leading-relaxed">
                  We will crop your face and overlay the **{favoriteTeam}** colors behind you, complete with a pitch green border overlay.
                </p>
                {previewUrl && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    Custom Portrait Prepared
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hidden Canvas for processing */}
        <canvas ref={canvasRef} className="hidden" />

        <div className="mt-6 border-t border-zinc-900 pt-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-zinc-850 hover:bg-zinc-850/50 text-zinc-300 font-bold py-3 rounded-xl text-xs transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading || (!selectedTemplate && !canvasUrl)}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-zinc-950 font-extrabold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            {loading ? "Uploading to ImageKit..." : "Apply Avatar"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
