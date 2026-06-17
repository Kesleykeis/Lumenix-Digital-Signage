"use client";

import { useEffect, useState } from "react";

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
} from "firebase/firestore";

import { getAuth, onAuthStateChanged } from "firebase/auth";

import { db } from "@/lib/firebase";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [screenName, setScreenName] = useState("");
  const [screens, setScreens] = useState([]);
  const [playlists, setPlaylists] = useState([]);

  async function loadData(currentUser) {
    if (!currentUser) return;

    const screensQuery = query(
      collection(db, "screens"),
      where("companyId", "==", currentUser.uid)
    );

    const screensSnapshot = await getDocs(screensQuery);

    setScreens(
      screensSnapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))
    );

    const playlistsQuery = query(
      collection(db, "playlists"),
      where("companyId", "==", currentUser.uid)
    );

    const playlistsSnapshot = await getDocs(playlistsQuery);

    setPlaylists(
      playlistsSnapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))
    );
  }

  async function createScreen() {
    if (!user) return;

    if (!screenName.trim()) {
      alert("Digite o nome da tela");
      return;
    }

    const code =
      Math.random().toString(36).substring(2, 6).toUpperCase() +
      "-" +
      Math.random().toString(36).substring(2, 6).toUpperCase();

    await addDoc(collection(db, "screens"), {
      name: screenName.trim(),
      code,
      companyId: user.uid,
      playlistId: "",
      createdAt: new Date(),
      status: "offline",
    });

    setScreenName("");
    loadData(user);
  }

  async function connectPlaylist(screenId, playlistId) {
    await updateDoc(doc(db, "screens", screenId), {
      playlistId,
    });

    loadData(user);
  }

  async function removeScreen(screenId) {
    const confirmDelete = confirm("Deseja realmente excluir esta tela?");

    if (!confirmDelete) return;

    await deleteDoc(doc(db, "screens", screenId));

    loadData(user);
  }

  function getStatus(screen) {
    if (!screen.lastSeen) return "offline";

    const lastSeen = screen.lastSeen.toDate();
    const now = new Date();
    const diff = (now - lastSeen) / 1000;

    return diff <= 30 ? "online" : "offline";
  }

  function getPlaylistName(id) {
    return playlists.find((playlist) => playlist.id === id)?.name || "Sem playlist";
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

  useEffect(() => {
    const interval = setInterval(() => {
      if (user) {
        loadData(user);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user]);

  const onlineCount = screens.filter((screen) => getStatus(screen) === "online").length;

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.25),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.18),transparent_35%)]"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px]"></div>

      <div className="relative z-10 flex min-h-screen">
        <aside className="w-80 border-r border-cyan-400/20 bg-black/60 backdrop-blur-xl p-6 hidden lg:flex flex-col">
          <div className="mb-10">
            <div className="text-4xl font-black tracking-widest text-cyan-300">
              LUMENIX
            </div>
            <p className="text-zinc-500 mt-2">
              Digital Signage Command Center
            </p>
          </div>

          <nav className="space-y-4">
            <a href="/dashboard" className="block bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 p-4 rounded-2xl">
              📺 Central de Telas
            </a>

            <a href="/content" className="block bg-white/5 border border-white/10 hover:border-cyan-400/60 p-4 rounded-2xl transition">
              🎬 Conteúdo
            </a>

            <a href="/playlists" className="block bg-white/5 border border-white/10 hover:border-cyan-400/60 p-4 rounded-2xl transition">
              📋 Playlists
            </a>

            <a href="/schedule" className="block bg-white/5 border border-white/10 hover:border-cyan-400/60 p-4 rounded-2xl transition">
              🗓️ Agendamento
            </a>
          </nav>

          <div className="mt-auto bg-white/5 border border-white/10 rounded-3xl p-5">
            <p className="text-sm text-zinc-400 mb-2">Conta conectada</p>
            <p className="font-bold truncate">{user?.email || "Carregando..."}</p>
          </div>
        </aside>

        <main className="flex-1 p-6 lg:p-10 overflow-auto">
          <header className="mb-10">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div>
                <p className="text-cyan-300 tracking-[0.35em] text-sm mb-3">
                  REALTIME DISPLAY SAAS
                </p>

                <h1 className="text-5xl lg:text-7xl font-black leading-none">
                  Painel de Controle
                </h1>

                <p className="text-zinc-400 mt-5 max-w-2xl">
                  Controle TVs, playlists, campanhas e horários em tempo real com uma central cinematográfica.
                </p>
              </div>

              <div className="flex gap-3">
                <a href="/content" className="bg-white text-black px-5 py-4 rounded-2xl font-bold">
                  + Mídia
                </a>

                <a href="/playlists" className="bg-cyan-500 text-black px-5 py-4 rounded-2xl font-bold">
                  + Playlist
                </a>
              </div>
            </div>
          </header>

          <section className="grid md:grid-cols-4 gap-4 mb-10">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
              <p className="text-zinc-400">Telas</p>
              <h2 className="text-4xl font-black mt-2">{screens.length}</h2>
            </div>

            <div className="bg-green-500/10 border border-green-400/30 rounded-3xl p-6">
              <p className="text-green-300">Online</p>
              <h2 className="text-4xl font-black mt-2">{onlineCount}</h2>
            </div>

            <div className="bg-red-500/10 border border-red-400/30 rounded-3xl p-6">
              <p className="text-red-300">Offline</p>
              <h2 className="text-4xl font-black mt-2">{screens.length - onlineCount}</h2>
            </div>

            <div className="bg-cyan-500/10 border border-cyan-400/30 rounded-3xl p-6">
              <p className="text-cyan-300">Playlists</p>
              <h2 className="text-4xl font-black mt-2">{playlists.length}</h2>
            </div>
          </section>

          <section className="grid md:grid-cols-4 gap-4 mb-10">
            <a href="/content" className="group bg-zinc-950/80 border border-white/10 hover:border-cyan-400 rounded-3xl p-6 transition">
              <div className="text-4xl mb-4">🎬</div>
              <h3 className="text-xl font-bold">Conteúdo</h3>
              <p className="text-zinc-500 mt-2">Cadastrar imagens e vídeos</p>
            </a>

            <a href="/playlists" className="group bg-zinc-950/80 border border-white/10 hover:border-cyan-400 rounded-3xl p-6 transition">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-xl font-bold">Playlists</h3>
              <p className="text-zinc-500 mt-2">Editar ordem e duração</p>
            </a>

            <a href="/schedule" className="group bg-zinc-950/80 border border-white/10 hover:border-cyan-400 rounded-3xl p-6 transition">
              <div className="text-4xl mb-4">🗓️</div>
              <h3 className="text-xl font-bold">Agendamento</h3>
              <p className="text-zinc-500 mt-2">Programar por horário</p>
            </a>

            <a href="/login" className="group bg-zinc-950/80 border border-white/10 hover:border-cyan-400 rounded-3xl p-6 transition">
              <div className="text-4xl mb-4">👤</div>
              <h3 className="text-xl font-bold">Conta</h3>
              <p className="text-zinc-500 mt-2">Acesso e autenticação</p>
            </a>
          </section>

          <section className="bg-zinc-950/80 border border-cyan-400/20 rounded-3xl p-6 mb-10 shadow-[0_0_80px_rgba(34,211,238,0.08)]">
            <h2 className="text-2xl font-bold mb-5">Nova Tela</h2>

            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                placeholder="Ex: TV Recepção, TV Caixa, TV Vitrine..."
                value={screenName}
                onChange={(e) => setScreenName(e.target.value)}
                className="flex-1 p-4 rounded-2xl bg-black border border-zinc-700 focus:border-cyan-400 outline-none"
              />

              <button
                onClick={createScreen}
                className="bg-cyan-500 hover:bg-cyan-400 transition text-black px-8 py-4 rounded-2xl font-black"
              >
                Criar Tela
              </button>
            </div>
          </section>

          <section>
            <h2 className="text-3xl font-black mb-6">Telas conectadas</h2>

            {screens.length === 0 ? (
              <div className="bg-zinc-950/80 border border-white/10 rounded-3xl p-10 text-center">
                <p className="text-2xl font-bold mb-3">Nenhuma tela cadastrada</p>
                <p className="text-zinc-500">
                  Crie sua primeira tela para gerar um código e abrir o player.
                </p>
              </div>
            ) : (
              <div className="grid xl:grid-cols-2 gap-6">
                {screens.map((screen) => {
                  const status = getStatus(screen);

                  return (
                    <div
                      key={screen.id}
                      className="bg-zinc-950/90 border border-white/10 rounded-3xl p-6 hover:border-cyan-400/50 transition"
                    >
                      <div className="flex items-start justify-between gap-4 mb-6">
                        <div>
                          <h3 className="text-3xl font-black">{screen.name}</h3>
                          <p className="text-zinc-500 mt-2">
                            Playlist: {getPlaylistName(screen.playlistId)}
                          </p>
                        </div>

                        <div
                          className={`px-4 py-2 rounded-2xl text-sm font-bold ${
                            status === "online"
                              ? "bg-green-500/20 text-green-300 border border-green-400"
                              : "bg-red-500/20 text-red-300 border border-red-400"
                          }`}
                        >
                          {status === "online" ? "🟢 ONLINE" : "🔴 OFFLINE"}
                        </div>
                      </div>

                      <div className="bg-black border border-cyan-400/20 rounded-2xl p-4 mb-5">
                        <p className="text-zinc-500 text-sm mb-1">Código do Player</p>
                        <p className="text-2xl font-black tracking-widest text-cyan-300">
                          {screen.code}
                        </p>
                      </div>

                      <select
                        value={screen.playlistId || ""}
                        onChange={(e) => connectPlaylist(screen.id, e.target.value)}
                        className="w-full p-4 rounded-2xl bg-black border border-zinc-700 focus:border-cyan-400 outline-none mb-5"
                      >
                        <option value="">Nenhuma playlist</option>

                        {playlists.map((playlist) => (
                          <option key={playlist.id} value={playlist.id}>
                            {playlist.name}
                          </option>
                        ))}
                      </select>

                      <div className="grid md:grid-cols-3 gap-3">
                        <a
                          href={`/player/${screen.code}`}
                          target="_blank"
                          className="block text-center bg-cyan-500 hover:bg-cyan-400 transition text-black py-4 rounded-2xl font-black"
                        >
                          Abrir Player
                        </a>

                        <a
                          href="/schedule"
                          className="block text-center bg-white/10 hover:bg-white/20 transition text-white py-4 rounded-2xl font-bold border border-white/10"
                        >
                          Agendar
                        </a>

                        <button
                          onClick={() => removeScreen(screen.id)}
                          className="block text-center bg-red-500 hover:bg-red-400 transition text-white py-4 rounded-2xl font-black"
                        >
                          Excluir Tela
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}