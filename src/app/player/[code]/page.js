"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export default function PlayerPage() {
  const params = useParams();
  const code = params.code;

  const [medias, setMedias] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const [activePlaylistName, setActivePlaylistName] = useState("");
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    let unsubscribePlaylist;
    let heartbeat;
    let scheduleChecker;

    async function getActivePlaylistId(screenDocId, screenData) {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5);

      const schedulesQuery = query(
        collection(db, "schedules"),
        where("screenId", "==", screenDocId),
        where("active", "==", true)
      );

      const schedulesSnap = await getDocs(schedulesQuery);

      const schedules = schedulesSnap.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      const activeSchedule = schedules.find((schedule) => {
        return (
          currentTime >= schedule.startTime &&
          currentTime <= schedule.endTime
        );
      });

      if (activeSchedule) {
        return activeSchedule.playlistId;
      }

      return screenData.playlistId || "";
    }

    async function loadPlaylistById(playlistId) {
      if (!playlistId) {
        setMedias([]);
        setActivePlaylistName("");
        return;
      }

      if (unsubscribePlaylist) {
        unsubscribePlaylist();
      }

      const playlistRef = doc(db, "playlists", playlistId);

      unsubscribePlaylist = onSnapshot(playlistRef, (docSnap) => {
        if (!docSnap.exists()) return;

        const playlist = docSnap.data();
        const mediasData = playlist.medias || [];

        setActivePlaylistName(playlist.name || "Playlist");
        setMedias(mediasData);

        setCurrentIndex((prev) => {
          if (prev >= mediasData.length) return 0;
          return prev;
        });
      });
    }

    async function initPlayer() {
      try {
        const screenQuery = query(
          collection(db, "screens"),
          where("code", "==", code)
        );

        const screenSnap = await getDocs(screenQuery);

        if (screenSnap.empty) {
          console.log("Tela não encontrada");
          return;
        }

        const screenDoc = screenSnap.docs[0];
        const screenData = screenDoc.data();
        const screenRef = doc(db, "screens", screenDoc.id);

        await updateDoc(screenRef, {
          status: "online",
          lastSeen: serverTimestamp(),
        });

        heartbeat = setInterval(async () => {
          await updateDoc(screenRef, {
            status: "online",
            lastSeen: serverTimestamp(),
          });
        }, 15000);

        async function refreshSchedule() {
          const playlistId = await getActivePlaylistId(
            screenDoc.id,
            screenData
          );

          await loadPlaylistById(playlistId);
        }

        await refreshSchedule();

        scheduleChecker = setInterval(() => {
          refreshSchedule();
        }, 30000);
      } catch (error) {
        console.log(error);
      }
    }

    if (code) {
      initPlayer();
    }

    return () => {
      if (unsubscribePlaylist) unsubscribePlaylist();
      if (heartbeat) clearInterval(heartbeat);
      if (scheduleChecker) clearInterval(scheduleChecker);
    };
  }, [code]);

  useEffect(() => {
    if (!showControls) return;

    const timer = setTimeout(() => {
      setShowControls(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, [showControls]);

  useEffect(() => {
    if (!medias.length) return;

    const media = medias[currentIndex] || medias[0];

    if (!media) return;
    if (media.type === "video") return;

    const duration = media.duration || 10;

    const timer = setTimeout(() => {
      nextMedia();
    }, duration * 1000);

    return () => clearTimeout(timer);
  }, [currentIndex, medias]);

  function nextMedia() {
    setFade(false);

    setTimeout(() => {
      setCurrentIndex((prev) => {
        if (prev + 1 >= medias.length) return 0;
        return prev + 1;
      });

      setFade(true);
    }, 500);
  }

  function enterFullscreen() {
    const element = document.documentElement;

    if (element.requestFullscreen) {
      element.requestFullscreen();
    }
  }

  function exitFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  }

  function handleMouseMove() {
    setShowControls(true);
  }

  if (!medias.length) {
    return (
      <div className="w-screen h-screen bg-black flex flex-col items-center justify-center text-white">
        <div className="w-20 h-20 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-8"></div>

        <h1 className="text-3xl font-bold">
          Aguardando playlist ativa...
        </h1>
      </div>
    );
  }

  const media = medias[currentIndex] || medias[0];

  if (!media) return null;

  return (
    <div
      onMouseMove={handleMouseMove}
      className="w-screen h-screen bg-black overflow-hidden relative"
    >
      {media.type === "image" && (
        <img
          src={media.url}
          alt=""
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            fade ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {media.type === "video" && (
        <video
          src={media.url}
          autoPlay
          muted
          playsInline
          onEnded={nextMedia}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            fade ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      <div
        className={`absolute top-6 right-6 bg-green-500/20 border border-green-400 text-green-300 px-4 py-2 rounded-2xl backdrop-blur-md transition-opacity duration-500 ${
          showControls ? "opacity-100" : "opacity-0"
        }`}
      >
        ● AO VIVO
      </div>

      <div
        className={`absolute top-6 left-6 bg-cyan-500/20 border border-cyan-400 text-cyan-300 px-4 py-2 rounded-2xl backdrop-blur-md transition-opacity duration-500 ${
          showControls ? "opacity-100" : "opacity-0"
        }`}
      >
        🕒 {activePlaylistName}
      </div>

      <div
        className={`absolute bottom-6 right-6 bg-black/60 backdrop-blur-md px-5 py-3 rounded-2xl text-white text-sm border border-white/10 transition-opacity duration-500 ${
          showControls ? "opacity-100" : "opacity-0"
        }`}
      >
        Neuromark Display PRO
      </div>

      <div
        className={`absolute bottom-6 left-6 flex gap-3 transition-opacity duration-500 ${
          showControls ? "opacity-100" : "opacity-0"
        }`}
      >
        <button
          onClick={enterFullscreen}
          className="bg-cyan-500 hover:bg-cyan-400 text-black px-5 py-3 rounded-2xl font-bold shadow-lg"
        >
          ⛶ Tela Cheia
        </button>

        <button
          onClick={exitFullscreen}
          className="bg-white/10 hover:bg-white/20 text-white px-5 py-3 rounded-2xl font-bold border border-white/20"
        >
          Sair
        </button>
      </div>
    </div>
  );
}