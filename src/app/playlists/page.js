"use client";

import { useEffect, useState } from "react";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  where,
} from "firebase/firestore";

import { getAuth, onAuthStateChanged } from "firebase/auth";

import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";

import { db } from "@/lib/firebase";

export default function PlaylistsPage() {
  const [user, setUser] = useState(null);
  const [medias, setMedias] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [selectedMedias, setSelectedMedias] = useState([]);
  const [playlistName, setPlaylistName] = useState("");
  const [editingId, setEditingId] = useState(null);

  async function loadMedias(currentUser) {
    if (!currentUser) return;

    const mediaQuery = query(
      collection(db, "media"),
      where("companyId", "==", currentUser.uid)
    );

    const snapshot = await getDocs(mediaQuery);

    const data = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    setMedias(data);
  }

  async function loadPlaylists(currentUser) {
    if (!currentUser) return;

    const playlistsQuery = query(
      collection(db, "playlists"),
      where("companyId", "==", currentUser.uid)
    );

    const snapshot = await getDocs(playlistsQuery);

    const data = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    setPlaylists(data);
  }

  async function loadData(currentUser) {
    await loadMedias(currentUser);
    await loadPlaylists(currentUser);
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

  function toggleMedia(media) {
    const exists = selectedMedias.find((m) => m.id === media.id);

    if (exists) {
      setSelectedMedias(
        selectedMedias.filter((m) => m.id !== media.id)
      );
    } else {
      setSelectedMedias([
        ...selectedMedias,
        {
          id: media.id,
          name: media.name || "Mídia",
          url: media.url,
          type: media.type || "image",
          duration: 10,
        },
      ]);
    }
  }

  function updateDuration(id, value) {
    setSelectedMedias((prev) =>
      prev.map((media) =>
        media.id === id
          ? {
              ...media,
              duration: Number(value),
            }
          : media
      )
    );
  }

  function handleDragEnd(result) {
    if (!result.destination) return;

    const items = Array.from(selectedMedias);
    const [reordered] = items.splice(result.source.index, 1);

    items.splice(result.destination.index, 0, reordered);

    setSelectedMedias(items);
  }

  async function savePlaylist() {
    if (!user) {
      alert("Usuário não autenticado");
      return;
    }

    if (!playlistName.trim()) {
      alert("Digite o nome da playlist");
      return;
    }

    if (!selectedMedias.length) {
      alert("Selecione mídias");
      return;
    }

    if (editingId) {
      await updateDoc(doc(db, "playlists", editingId), {
        name: playlistName.trim(),
        medias: selectedMedias,
        companyId: user.uid,
      });
    } else {
      await addDoc(collection(db, "playlists"), {
        name: playlistName.trim(),
        medias: selectedMedias,
        companyId: user.uid,
        createdAt: new Date(),
      });
    }

    resetForm();
    loadData(user);
  }

  function editPlaylist(playlist) {
    setEditingId(playlist.id);
    setPlaylistName(playlist.name);
    setSelectedMedias(playlist.medias || []);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function removePlaylist(id) {
    await deleteDoc(doc(db, "playlists", id));

    if (user) {
      loadData(user);
    }
  }

  function resetForm() {
    setPlaylistName("");
    setSelectedMedias([]);
    setEditingId(null);
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-4xl font-bold mb-10">
        Playlists PRO
      </h1>

      <div className="bg-zinc-900 p-6 rounded-2xl mb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">
            {editingId ? "Editar Playlist" : "Nova Playlist"}
          </h2>

          {editingId && (
            <button
              onClick={resetForm}
              className="bg-zinc-700 px-4 py-2 rounded-xl"
            >
              Cancelar
            </button>
          )}
        </div>

        <input
          type="text"
          placeholder="Nome da playlist"
          value={playlistName}
          onChange={(e) => setPlaylistName(e.target.value)}
          className="w-full p-4 rounded-xl bg-black border border-zinc-700 mb-6"
        />

        {medias.length === 0 ? (
          <div className="bg-black border border-zinc-800 rounded-2xl p-6 mb-10 text-zinc-400">
            Nenhuma mídia cadastrada para este perfil.
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 mb-10">
            {medias.map((media) => {
              const active = selectedMedias.find(
                (m) => m.id === media.id
              );

              return (
                <div
                  key={media.id}
                  onClick={() => toggleMedia(media)}
                  className={`border rounded-2xl p-4 cursor-pointer transition ${
                    active
                      ? "border-cyan-400 bg-zinc-800"
                      : "border-zinc-700 bg-zinc-900"
                  }`}
                >
                  <img
                    src={media.url}
                    alt=""
                    className="w-full h-48 object-cover rounded-xl"
                  />

                  <h3 className="mt-4 font-bold">
                    {media.name}
                  </h3>
                </div>
              );
            })}
          </div>
        )}

        <h2 className="text-2xl font-bold mb-6">
          Ordem da Playlist
        </h2>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="playlist">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-4"
              >
                {selectedMedias.map((media, index) => (
                  <Draggable
                    key={media.id}
                    draggableId={media.id}
                    index={index}
                  >
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className="bg-black border border-zinc-700 rounded-2xl p-4 flex gap-4 items-center"
                      >
                        <img
                          src={media.url}
                          alt=""
                          className="w-32 h-20 object-cover rounded-xl"
                        />

                        <div className="flex-1">
                          <h3 className="font-bold mb-3">
                            {media.name}
                          </h3>

                          <input
                            type="number"
                            min="1"
                            value={media.duration}
                            onChange={(e) =>
                              updateDuration(media.id, e.target.value)
                            }
                            className="w-40 p-3 rounded-xl bg-zinc-900 border border-zinc-700"
                          />
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        <button
          onClick={savePlaylist}
          className="mt-8 bg-cyan-500 text-black px-8 py-4 rounded-2xl font-bold"
        >
          {editingId ? "Salvar Alterações" : "Criar Playlist"}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {playlists.map((playlist) => (
          <div
            key={playlist.id}
            className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-2xl font-bold">
                {playlist.name}
              </h2>

              <div className="flex gap-3">
                <button
                  onClick={() => editPlaylist(playlist)}
                  className="bg-cyan-500 text-black px-4 py-2 rounded-xl"
                >
                  Editar
                </button>

                <button
                  onClick={() => removePlaylist(playlist.id)}
                  className="bg-red-500 px-4 py-2 rounded-xl"
                >
                  Excluir
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {playlist.medias?.map((media, index) => (
                <div
                  key={index}
                  className="bg-black p-3 rounded-xl flex gap-4 items-center"
                >
                  <img
                    src={media.url}
                    alt=""
                    className="w-24 h-16 object-cover rounded-lg"
                  />

                  <div>
                    <p className="font-bold">
                      {media.name}
                    </p>

                    <p className="text-zinc-400 text-sm">
                      {media.duration}s
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}