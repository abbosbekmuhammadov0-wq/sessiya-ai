"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Slack } from "lucide-react";
import { BackgroundBeams } from "@/components/ui/background-beams";

const KirishAmbientBackground = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute inset-0 bg-[#09090b]" />
    <div className="absolute -top-32 left-1/2 h-[24rem] w-[46rem] -translate-x-1/2 rounded-full bg-purple-600/15 blur-3xl" />
    <div className="absolute bottom-[-8rem] right-[-8rem] h-96 w-96 rounded-full bg-pink-600/10 blur-3xl" />
    <BackgroundBeams className="pointer-events-none opacity-60" />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
  </div>
);

const roleOptions = [
  { id: "student", label: "🎓 Talaba" },
  { id: "teacher", label: "👨‍🏫 Ustoz" },
];

export default function KirishPage() {
  const router = useRouter();
  const [tab, setTab] = useState("signup"); // "signup" | "login"
  const [name, setName] = useState("");
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (tab === "signup") {
      if (!name.trim()) return setError("Iltimos, ism va familiyangizni kiriting");
      if (!email.trim()) return setError("Email yoki login kiriting.");
      if (!password.trim()) return setError("Parol kiriting.");

      const user = {
        name: name.trim(),
        role: role === "teacher" ? "teacher" : "student",
        login: email.trim(),
      };
      localStorage.setItem("sessiya_user", JSON.stringify(user));
      router.push("/platform");
      return;
    }

    const raw = localStorage.getItem("sessiya_user");
    if (!raw) return setError("Hisob topilmadi. Avval ro‘yxatdan o‘ting.");

    try {
      const user = JSON.parse(raw);
      if (user.login && email.trim() && user.login !== email.trim()) {
        return setError("Login mos kelmadi. Qayta urinib ko‘ring.");
      }
      router.push("/platform");
    } catch {
      setError("Saqlangan ma’lumot buzilgan. Qayta ro‘yxatdan o‘ting.");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-base text-white placeholder-zinc-500 transition focus:border-purple-400/60 focus:outline-none";
  const labelClass = "mb-1.5 block text-sm font-medium text-zinc-300";

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#09090b] px-4 py-12 text-white">
      <KirishAmbientBackground />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1 rounded-lg border-2 border-white p-1.5 text-xl font-bold text-white"
          >
            SessiyaAI <Slack className="h-5 w-5" />
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            ← Bosh sahifa
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 shadow-[0_0_80px_-24px_rgba(168,85,247,0.5)] backdrop-blur-xl md:p-8">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-400/60 to-transparent" />

          <div className="mb-6">
            <h1 className="text-2xl font-bold">Xush kelibsiz</h1>
            <p className="mt-1 text-sm text-zinc-400">
              SessiyaAI platformasiga kirish uchun hisob yarating yoki kiring.
            </p>
          </div>

          {/* Tabs */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
            {[
              ["signup", "Ro‘yxatdan o‘tish"],
              ["login", "Kirish"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setError("");
                }}
                className={`relative cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-white/10 active:translate-y-0 ${
                  tab === id ? "text-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                {tab === id && (
                  <motion.span
                    layoutId="auth-tab"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-lg shadow-white/20"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "signup" && (
              <>
                <div>
                  <label className={labelClass}>Ism va familiya</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masalan: Ali Valiyev"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Rolni tanlang</label>
                  <div className="grid grid-cols-2 gap-3">
                    {roleOptions.map((option) => {
                      const selected = role === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setRole(option.id)}
                          className={`cursor-pointer rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-white/10 active:translate-y-0 ${
                            selected
                              ? "border-purple-400 bg-purple-500/15 text-white"
                              : "border-white/10 bg-zinc-900 text-zinc-300 hover:border-white/30 hover:text-white"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div>
              <label className={labelClass}>Email yoki login</label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Parol</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-white px-6 py-3.5 text-base font-semibold text-black transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-white/10 hover:bg-zinc-200 active:translate-y-0"
            >
              {tab === "signup" ? "Ro‘yxatdan o‘tish" : "Kirish"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
