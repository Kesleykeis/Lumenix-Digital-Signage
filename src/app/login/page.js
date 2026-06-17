"use client";

import { useState } from "react";

import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";

import { doc, setDoc, getDoc } from "firebase/firestore";

import { auth, db } from "@/lib/firebase";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function createUserStructure(user, customName = "") {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        name: customName || user.displayName || "Cliente",
        email: user.email,
        companyId: user.uid,
        role: "client",
      });

      await setDoc(doc(db, "companies", user.uid), {
        name: customName || user.displayName || "Minha Empresa",
        plan: "basic",
        screenLimit: 3,
        active: true,
      });
    }
  }

  async function loginGoogle() {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      await createUserStructure(result.user);

      window.location.href = "/dashboard";
    } catch (error) {
      console.error(error);
      alert("Erro ao entrar com Google");
    }
  }

  async function loginEmail() {
    try {
      if (!email || !password) {
        alert("Preencha email e senha");
        return;
      }

      const result = await signInWithEmailAndPassword(auth, email, password);

      await createUserStructure(result.user);

      window.location.href = "/dashboard";
    } catch (error) {
      console.error(error);
      alert("Erro ao entrar. Verifique email e senha.");
    }
  }

  async function registerEmail() {
    try {
      if (!name || !email || !password) {
        alert("Preencha nome, email e senha");
        return;
      }

      const result = await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(result.user, {
        displayName: name,
      });

      await createUserStructure(result.user, name);

      window.location.href = "/dashboard";
    } catch (error) {
      console.error(error);
      alert("Erro ao criar conta. Verifique os dados.");
    }
  }

  async function resetPassword() {
    try {
      if (!email) {
        alert("Digite seu email primeiro");
        return;
      }

      await sendPasswordResetEmail(auth, email);

      alert("Enviamos um link de recuperação para seu email.");
    } catch (error) {
      console.error(error);
      alert("Erro ao enviar recuperação de senha.");
    }
  }

  return (
    <div className="min-h-screen bg-black text-white grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-cyan-950 via-black to-black border-r border-zinc-800">
        <div>
          <h1 className="text-5xl font-bold mb-6">
            LUMENIX
          </h1>

          <p className="text-2xl text-zinc-200 max-w-xl leading-relaxed">
            Transforme qualquer TV em uma central inteligente de comunicação, anúncios e campanhas em tempo real.
          </p>
        </div>

        <div className="grid gap-4 text-zinc-300">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            ⚡ Atualização em tempo real nas telas
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            📺 Gestão de múltiplas TVs por cliente
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            🗓️ Playlists com agendamento automático
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            🟢 Monitoramento online/offline das telas
          </div>
        </div>

        <p className="text-zinc-500 text-sm">
          Digital Signage SaaS • Realtime • Multi-screen
        </p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-3xl font-bold mb-2">
            {mode === "login" ? "Entrar" : "Criar conta"}
          </h2>

          <p className="text-zinc-400 mb-8">
            {mode === "login"
              ? "Acesse seu painel de telas."
              : "Crie sua conta para começar."}
          </p>

          {mode === "register" && (
            <input
              type="text"
              placeholder="Nome ou empresa"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-black border border-zinc-700 rounded-2xl px-4 py-4 mb-4 outline-none focus:border-cyan-400"
            />
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-black border border-zinc-700 rounded-2xl px-4 py-4 mb-4 outline-none focus:border-cyan-400"
          />

          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-black border border-zinc-700 rounded-2xl px-4 py-4 mb-5 outline-none focus:border-cyan-400"
          />

          {mode === "login" ? (
            <button
              onClick={loginEmail}
              className="w-full bg-cyan-500 hover:bg-cyan-400 transition text-black py-4 rounded-2xl font-bold mb-4"
            >
              Entrar
            </button>
          ) : (
            <button
              onClick={registerEmail}
              className="w-full bg-cyan-500 hover:bg-cyan-400 transition text-black py-4 rounded-2xl font-bold mb-4"
            >
              Criar conta
            </button>
          )}

          <button
            onClick={loginGoogle}
            className="w-full bg-white text-black py-4 rounded-2xl font-bold mb-5"
          >
            Continuar com Google
          </button>

          {mode === "login" && (
            <button
              onClick={resetPassword}
              className="w-full text-zinc-400 hover:text-white mb-6"
            >
              Esqueci minha senha
            </button>
          )}

          <div className="border-t border-zinc-800 pt-6 text-center text-zinc-400">
            {mode === "login" ? (
              <>
                Não possui conta?{" "}
                <button
                  onClick={() => setMode("register")}
                  className="text-cyan-400 font-bold"
                >
                  Criar conta
                </button>
              </>
            ) : (
              <>
                Já possui conta?{" "}
                <button
                  onClick={() => setMode("login")}
                  className="text-cyan-400 font-bold"
                >
                  Entrar
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}