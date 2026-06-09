"use client";

import React, { useState } from "react";
import AvatarModal from "./AvatarModal";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";

interface ProfileAvatarProps {
  username: string;
  favoriteTeam: string;
  initialProfileImage: string;
}

export default function ProfileAvatar({ username, favoriteTeam, initialProfileImage }: ProfileAvatarProps) {
  const router = useRouter();
  const [profileImage, setProfileImage] = useState(initialProfileImage);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAvatarUpdated = (newUrl: string) => {
    setProfileImage(newUrl);
    router.refresh();
  };

  const renderAvatarContent = () => {
    if (!profileImage) {
      return (
        <span className="font-display font-black text-2xl text-zinc-950">
          {username.slice(0, 2).toUpperCase()}
        </span>
      );
    }

    if (profileImage.startsWith("template_")) {
      const isMessi = profileImage.includes("messi");
      const isRonaldo = profileImage.includes("ronaldo");
      const isNeymar = profileImage.includes("neymar");

      let imageUrl = "";
      if (isMessi) imageUrl = "/players/messi.jpg";
      else if (isRonaldo) imageUrl = "/players/ronaldo.png";
      else if (isNeymar) imageUrl = "/players/neymar.jpg";

      return <img src={imageUrl} alt={username} className="w-full h-full object-cover" />;
    }

    return <img src={profileImage} alt={username} className="w-full h-full object-cover" />;
  };

  return (
    <>
      <div 
        onClick={() => setIsModalOpen(true)}
        className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center overflow-hidden shadow-lg shadow-emerald-500/20 cursor-pointer relative group border border-emerald-500/20"
      >
        {renderAvatarContent()}
        
        {/* Hover overlay to change avatar */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Camera className="w-5 h-5 text-emerald-400" />
        </div>
      </div>

      <AvatarModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        favoriteTeam={favoriteTeam}
        onAvatarUpdated={handleAvatarUpdated}
      />
    </>
  );
}
