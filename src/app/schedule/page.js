"use client";

import { useEffect, useState } from "react";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
} from "firebase/firestore";

import { getAuth, onAuthStateChanged } from "firebase/auth";
import { db } from "@/lib/firebase";

export default function SchedulePage() {
  const [user, setUser] = useState(null);

  const [screens, setScreens] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [screenId, setScreenId] = useState("");
  const [playlistId, setPlaylistId] = useState("");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("18:00");

  async function loadData(currentUser) {
    if (!currentUser) return;

    const screensQuery = query(
      collection(db, "screens"),
      where("companyId", "==", currentUser.uid)
    );

    const screensSnap = await getDocs(screensQuery);

    setScreens(
      screensSnap.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))
    );

    const playlistsQuery = query(
      collection(db, "playlists"),
      where("companyId", "==", currentUser.uid)
    );

    const playlistsSnap = await getDocs(playlistsQuery);

    setPlaylists(
      playlistsSnap.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))
    );

    const schedulesQuery = query(
      collection(db, "schedules"),
      where("companyId", "==", currentUser.uid)
    );

    const schedulesSnap = await getDocs(schedulesQuery);

    setSchedules(
      schedulesSnap.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))
    );
  }

  async function createSchedule() {
    if (!user) {
      alert("Usuário não autenticado");
      return;
    }

    if (!screenId || !playlistId || !startTime || !endTime) {
      alert("Preencha todos os campos");
      return;
    }

    await addDoc(collection(db, "schedules"), {
      companyId: user.uid,
      screenId,
      playlistId,
      startTime,
      endTime,
      active: true,
      createdAt: new Date(),
    });

    setScreenId("");
    setPlaylistId("");
    setStartTime("08:00");
    setEndTime("18:00");

    loadData(user);
  }

  async function removeSchedule(id) {
    await deleteDoc(doc(db, "schedules", id));

    if (user) {
      loadData(user);
    }
  }

  function getScreenName(id) {
    return screens.find((screen) => screen.id === id)?.name || "Tela";
  }

  function getPlaylistName(id) {
    return playlists.find((playlist) => playlist.id === id)?.name || "Playlist";
  }

  useEffect(() => {
    const auth = getAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        loadData(currentUser);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-4xl font-bold mb-10">
        Agendamento de Playlists
      </h1>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mb-10">
        <div className="grid md:grid-cols-2 gap-4">
          <select
            value={screenId}
            onChange={(e) => setScreenId(e.target.value)}
            className="bg-black border border-zinc-700 rounded-xl p-4"
          >
            <option value="">Escolha a tela</option>

            {screens.map((screen) => (
              <option key={screen.id} value={screen.id}>
                {screen.name} — {screen.code}
              </option>
            ))}
          </select>

          <select
            value={playlistId}
            onChange={(e) => setPlaylistId(e.target.value)}
            className="bg-black border border-zinc-700 rounded-xl p-4"
          >
            <option value="">Escolha a playlist</option>

            {playlists.map((playlist) => (
              <option key={playlist.id} value={playlist.id}>
                {playlist.name}
              </option>
            ))}
          </select>

          <div>
            <label className="text-sm text-zinc-400">Início</label>

            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-black border border-zinc-700 rounded-xl p-4 mt-2"
            />
          </div>

          <div>
            <label className="text-sm text-zinc-400">Fim</label>

            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-black border border-zinc-700 rounded-xl p-4 mt-2"
            />
          </div>
        </div>

        <button
          onClick={createSchedule}
          className="mt-6 bg-cyan-500 text-black px-8 py-4 rounded-2xl font-bold"
        >
          Criar Agendamento
        </button>
      </div>

      <h2 className="text-3xl font-bold mb-6">
        Agendamentos Criados
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        {schedules.map((schedule) => (
          <div
            key={schedule.id}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6"
          >
            <h3 className="text-2xl font-bold mb-3">
              {getScreenName(schedule.screenId)}
            </h3>

            <p className="text-zinc-300 mb-2">
              Playlist: {getPlaylistName(schedule.playlistId)}
            </p>

            <p className="text-zinc-400 mb-5">
              Horário: {schedule.startTime} até {schedule.endTime}
            </p>

            <button
              onClick={() => removeSchedule(schedule.id)}
              className="bg-red-500 px-5 py-3 rounded-xl font-bold"
            >
              Excluir
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}