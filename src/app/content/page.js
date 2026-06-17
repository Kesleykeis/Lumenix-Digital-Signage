"use client";

import { useEffect, useState } from "react";

import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

import { auth, db } from "@/lib/firebase";

export default function ContentPage() {
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState("image");

  const [mediaList, setMediaList] = useState([]);

  async function loadMedia(currentUser) {
    if (!currentUser) return;

    const mediaQuery = query(
      collection(db, "media"),
      where("companyId", "==", currentUser.uid)
    );

    const snapshot = await getDocs(mediaQuery);

    const list = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    setMediaList(list);
  }

  async function createMedia() {
    if (!user) {
      alert("Usuário não autenticado");
      return;
    }

    if (!name.trim() || !url.trim()) {
      alert("Preencha todos os campos");
      return;
    }

    await addDoc(collection(db, "media"), {
      name: name.trim(),
      url: url.trim(),
      type,
      companyId: user.uid,
      createdAt: serverTimestamp(),
    });

    setName("");
    setUrl("");

    loadMedia(user);
  }

  async function removeMedia(id) {
    const confirmDelete = confirm(
      "Deseja realmente excluir esta mídia?"
    );

    if (!confirmDelete) return;

    await deleteDoc(doc(db, "media", id));

    loadMedia(user);
  }

  function copyUrl(text) {
    navigator.clipboard.writeText(text);
    alert("URL copiada!");
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        loadMedia(currentUser);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.22),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.15),transparent_35%)]"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px]"></div>

      <div className="relative z-10 p-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-cyan-300 tracking-[0.35em] text-sm mb-3">
              MEDIA LIBRARY
            </p>

            <h1 className="text-5xl font-black">
              Conteúdo
            </h1>

            <p className="text-zinc-400 mt-3">
              Cadastre links públicos de imagens e vídeos para usar nas playlists.
            </p>
          </div>

          <a
            href="/dashboard"
            className="bg-white/10 hover:bg-white/20 border border-white/10 px-5 py-3 rounded-2xl"
          >
            Voltar ao Dashboard
          </a>
        </div>

        <div className="bg-zinc-950/90 border border-cyan-400/20 rounded-3xl p-6 mb-10 shadow-[0_0_80px_rgba(34,211,238,0.08)]">
          <h2 className="text-2xl font-bold mb-6">
            Nova mídia
          </h2>

          <div className="grid gap-4">
            <input
              type="text"
              placeholder="Nome da mídia"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-black border border-zinc-700 focus:border-cyan-400 outline-none rounded-2xl px-4 py-4"
            />

            <input
              type="text"
              placeholder="Link público da imagem ou vídeo"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="bg-black border border-zinc-700 focus:border-cyan-400 outline-none rounded-2xl px-4 py-4"
            />

            <p className="text-zinc-500 text-sm">
              Use links diretos terminando em .jpg, .png, .webp, .gif ou .mp4.
            </p>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="bg-black border border-zinc-700 focus:border-cyan-400 outline-none rounded-2xl px-4 py-4"
            >
              <option value="image">Imagem</option>
              <option value="video">Vídeo</option>
            </select>

            <button
              onClick={createMedia}
              className="bg-cyan-500 hover:bg-cyan-400 transition text-black font-black py-4 rounded-2xl"
            >
              Adicionar Mídia
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-3xl font-black">
              Biblioteca
            </h2>

            <p className="text-zinc-500 mt-2">
              {mediaList.length} mídia(s) cadastrada(s)
            </p>
          </div>

          <a
            href="/playlists"
            className="bg-cyan-500 text-black px-5 py-3 rounded-2xl font-bold"
          >
            Criar Playlist
          </a>
        </div>

        {mediaList.length === 0 ? (
          <div className="bg-zinc-950/90 border border-white/10 rounded-3xl p-10 text-center">
            <p className="text-2xl font-bold mb-3">
              Nenhuma mídia cadastrada
            </p>

            <p className="text-zinc-500">
              Adicione seu primeiro link público para começar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {mediaList.map((media) => (
              <div
                key={media.id}
                className="bg-zinc-950/90 border border-white/10 hover:border-cyan-400/50 transition rounded-3xl overflow-hidden"
              >
                <div className="relative h-56 bg-black">
                  {media.type === "image" ? (
                    <img
                      src={media.url}
                      alt={media.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={media.url}
                      className="w-full h-full object-cover"
                      controls
                    />
                  )}

                  <div className="absolute top-4 right-4 bg-black/70 border border-white/10 backdrop-blur-md px-3 py-2 rounded-xl text-xs uppercase">
                    {media.type}
                  </div>
                </div>

                <div className="p-5">
                  <h2 className="text-2xl font-black mb-2">
                    {media.name}
                  </h2>

                  <p className="text-zinc-500 text-sm truncate mb-5">
                    {media.url}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => copyUrl(media.url)}
                      className="bg-white/10 hover:bg-white/20 border border-white/10 py-3 rounded-2xl font-bold"
                    >
                      Copiar URL
                    </button>

                    <button
                      onClick={() => removeMedia(media.id)}
                      className="bg-red-500 hover:bg-red-400 text-white py-3 rounded-2xl font-bold"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}