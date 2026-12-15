"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const SAMPLE_LECTURE = `1-MAVZU: AXBOROT XAVFSIZLIGI VA KRIPTOGRAFIYA ASOSLARI.
Axborot xavfsizligi — bu ma'lumotlarning maxfiyligi (Confidentiality), yaxlitligi (Integrity) va foydalanish mumkinligini (Availability) ta'minlashga qaratilgan chora-tadbirlar majmuidir. Ushbu uch tamoyil fanda CIA triadasi deb ataladi.
Maxfiylik — axborotga faqat ruxsat etilgan shaxslar kira olishini kafolatlaydi va bunga shifrlash (kriptografiya) hamda autentifikatsiya orayli erishiladi.
Yaxlitlik — ma'lumotlarning uzatish yoki saqlash jarayonida ruxsatsiz o'zgartirilmasligini anglatadi. Buni tekshirish uchun xesh-funksiyalar (SHA-256) va raqamli imzolardan foydalaniladi.
Foydalanish mumkinligi — qonuniy foydalanuvchilar kerakli vaqtda tizim va ma'lumotlardan uzluksiz foydalana olishini ta'minlaydi (masalan, DDoS hujumlardan himoya).
Kriptografiya ikki asosiy turga bo'linadi: Simmetrik shifrlash (AES — ma'lumotni shifrlash va deshifrlash uchun bitta umumiy kalit ishlatiladi, tez ishlaydi) va Asimmetrik shifrlash (RSA — ochiq va yopiq kalitlar juftligidan foydalaniladi, kalit almashish muammosini hal qiladi).`;

export default function PlatformPage() {
  const [role, setRole] = useState("student"); // "student" | "teacher"
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Student states
  const [activeTab, setActiveTab] = useState("summary");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [flippedCards, setFlippedCards] = useState({});

  // Teacher & Live Exam states
  const [examDuration, setExamDuration] = useState(3); // minutes
  const [examMode, setExamMode] = useState(false);
  const [examAnswers, setExamAnswers] = useState({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);
  const [tabWarnings, setTabWarnings] = useState(0);

  // Countdown timer for Live Exam
  useEffect(() => {
    if (!examMode || examSubmitted) return;
    if (timeLeft <= 0) {
      setExamSubmitted(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [examMode, examSubmitted, timeLeft]);

  // Anti-cheating tab switch detector
  useEffect(() => {
    if (!examMode || examSubmitted) return;
    const onVisibilityChange = () => {
      if (document.hidden) {
        setTabWarnings((prev) => prev + 1);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [examMode, examSubmitted]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setText(String(event.target?.result || ""));
    };
    reader.readAsText(file);
  };

  const handleGenerate = async () => {
    setError("");
    setLoading(true);
    setSelectedAnswers({});
    setFlippedCards({});
    setExamMode(false);
    setExamSubmitted(false);

    try {
      const res = await fetch("/api/sessiya", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xatolik yuz berdi");
      setResult(data);
      setActiveTab("summary");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteQuestion = (indexToRemove) => {
    setResult((prev) => ({
      ...prev,
      quiz: prev.quiz.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const startLiveExam = () => {
    setExamAnswers({});
    setExamSubmitted(false);
    setTabWarnings(0);
    setTimeLeft(examDuration * 60);
    setExamMode(true);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const studentCorrect = result?.quiz
    ? result.quiz.filter((q, idx) => selectedAnswers[idx] === q.correctIndex).length
    : 0;

  const examCorrect = result?.quiz
    ? result.quiz.filter((q, idx) => examAnswers[idx] === q.correctIndex).length
    : 0;

  // LIVE EXAM FULL VIEW (QUIZIFY MODE)
  if (examMode && result) {
    const percentage = Math.round((examCorrect / result.quiz.length) * 100);
    return (
      <div className="min-h-screen bg-black text-white p-4 md:p-8">
        <div className="max-w-3xl mx-auto bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4 mb-6">
            <div>
              <span className="text-xs text-pink-400 font-semibold uppercase">
                Rasmiy Nazorat Imtihoni
              </span>
              <h1 className="text-lg font-bold">{result.title}</h1>
            </div>
            <div className="flex items-center gap-3">
              {tabWarnings > 0 && (
                <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/40 px-3 py-1.5 rounded-lg font-medium">
                  ⚠️ Oynadan chiqish: {tabWarnings} marta
                </span>
              )}
              <span className="text-sm font-mono bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-lg text-purple-400 font-bold">
                ⏱ {formatTime(timeLeft)}
              </span>
            </div>
          </div>

          {!examSubmitted ? (
            <div className="space-y-6">
              {result.quiz.map((q, qIdx) => (
                <div key={qIdx} className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-3">
                  <p className="text-sm font-medium">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setExamAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                        }
                        className={`text-left p-3 rounded-lg border text-xs transition cursor-pointer ${
                          examAnswers[qIdx] === oIdx
                            ? "bg-purple-600/20 border-purple-500 text-white"
                            : "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-600"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex justify-between items-center pt-4">
                <button
                  type="button"
                  onClick={() => setExamMode(false)}
                  className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  ← Ustoz paneliga qaytish
                </button>
                <button
                  type="button"
                  onClick={() => setExamSubmitted(true)}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 font-semibold text-sm cursor-pointer"
                >
                  Imtihonni yakunlash
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 space-y-4">
              <div className="text-4xl">{percentage >= 70 ? "🏆" : "📊"}</div>
              <h2 className="text-2xl font-bold">Imtihon yakunlandi!</h2>
              <p className="text-zinc-400 text-sm">
                Natija: <strong className="text-white">{examCorrect} / {result.quiz.length}</strong> ({percentage}%)
              </p>
              <div className="inline-block px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
                Anti-cheating holati:{" "}
                {tabWarnings === 0 ? (
                  <span className="text-emerald-400 font-semibold">Toza (qoidabuzarlik yo‘q)</span>
                ) : (
                  <span className="text-red-400 font-semibold">{tabWarnings} marta boshqa oynaga o‘tildi</span>
                )}
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => setExamMode(false)}
                  className="px-6 py-2.5 rounded-xl bg-white text-black font-semibold text-sm cursor-pointer"
                >
                  Boshqaruv paneliga qaytish
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-purple-500 selection:text-white">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
              SessiyaAI
            </span>
            <span className="text-[11px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-full border border-zinc-700">
              AI Platforma
            </span>
          </Link>

          {/* Role Switcher */}
          <div className="flex items-center bg-zinc-900 p-1 rounded-xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                role === "student"
                  ? "bg-purple-600 text-white shadow"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              👨‍🎓 Talaba rejimi
            </button>
            <button
              type="button"
              onClick={() => setRole("teacher")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                role === "teacher"
                  ? "bg-pink-600 text-white shadow"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              👨‍🏫 Ustoz rejimi
            </button>
          </div>

          <Link href="/" className="text-xs text-zinc-400 hover:text-white transition">
            ← Bosh sahifa
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Chap panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h1 className="text-base font-semibold">
                {role === "student" ? "Ma’ruza konspektini yuklang" : "Imtihon uchun ma’ruza matni"}
              </h1>
              <div className="flex items-center gap-2">
                <label className="text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 px-2.5 py-1.5 rounded-lg cursor-pointer transition">
                  📄 .TXT fayl
                  <input type="file" accept=".txt,.md" onChange={handleFileUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => setText(SAMPLE_LECTURE)}
                  className="text-xs bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 border border-purple-500/30 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                >
                  ⚡ Namuna
                </button>
              </div>
            </div>

            <textarea
              rows={12}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ma'ruza matnini shu yerga tashlang yoki .txt fayl yuklang..."
              className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition"
            />

            {error && (
              <div className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !text.trim()}
              className="mt-4 w-full py-3.5 px-6 rounded-xl font-semibold text-sm bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-lg shadow-purple-500/20 cursor-pointer"
            >
              {loading
                ? "AI tahlil qilmoqda..."
                : role === "student"
                ? "🚀 Imtihonga tayyorlash"
                : "🛠 Nazorat testlarini yaratish"}
            </button>
          </div>
        </div>

        {/* O'ng panel */}
        <div className="lg:col-span-7">
          {!result && !loading && (
            <div className="h-full min-h-[420px] bg-zinc-950 border border-zinc-800 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl mb-4">
                {role === "student" ? "🎓" : "👨‍🏫"}
              </div>
              <h2 className="text-lg font-semibold text-zinc-200">
                {role === "student"
                  ? "Talaba rejimi: Tezkor tayyorgarlik"
                  : "Ustoz rejimi: AI Imtihon Konstruktori"}
              </h2>
              <p className="text-sm text-zinc-400 max-w-md mt-2">
                {role === "student"
                  ? "Chap tomonda 'Namuna' tugmasini bosing va 10 soniyada konspekt, mashq testi hamda bilet savollarini oling."
                  : "Ma'ruza matnini kiriting — AI sizga javob kalitli test bazasini tuzadi va taymerli onlayn imtihon yaratib beradi."}
              </p>
            </div>
          )}

          {loading && (
            <div className="h-full min-h-[420px] bg-zinc-950 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center p-8 text-center">
              <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-sm text-zinc-300 font-medium">
                Ma’ruza tahlil qilinmoqda, akademik materiallar tuzilmoqda...
              </p>
            </div>
          )}

          {result && !loading && role === "student" && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl">
              <div className="mb-5">
                <span className="text-xs uppercase tracking-wider text-purple-400 font-semibold">
                  Talaba kabineti
                </span>
                <h2 className="text-xl font-bold mt-1">{result.title}</h2>
              </div>

              <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4 mb-6">
                <button
                  onClick={() => setActiveTab("summary")}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    activeTab === "summary" ? "bg-white text-black" : "bg-zinc-900 text-zinc-400"
                  }`}
                >
                  📌 Qisqa konspekt ({result.summary?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab("quiz")}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    activeTab === "quiz" ? "bg-white text-black" : "bg-zinc-900 text-zinc-400"
                  }`}
                >
                  ✅ Mashq testi ({result.quiz?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab("flashcards")}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    activeTab === "flashcards" ? "bg-white text-black" : "bg-zinc-900 text-zinc-400"
                  }`}
                >
                  🗂 Bilet savollari ({result.flashcards?.length || 0})
                </button>
              </div>

              {activeTab === "summary" && (
                <ul className="space-y-3">
                  {result.summary?.map((item, idx) => (
                    <li
                      key={idx}
                      className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 text-sm text-zinc-200 flex gap-3"
                    >
                      <span className="text-purple-400 font-bold">{idx + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === "quiz" && (
                <div className="space-y-5">
                  <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 flex justify-between text-xs">
                    <span className="text-zinc-300">O‘zlashtirish ko‘rsatkichi:</span>
                    <span className="font-bold text-purple-400">
                      {studentCorrect} / {result.quiz?.length} to‘g‘ri
                    </span>
                  </div>

                  {result.quiz?.map((q, qIdx) => {
                    const userChoice = selectedAnswers[qIdx];
                    const isAnswered = userChoice !== undefined;
                    return (
                      <div key={qIdx} className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2.5">
                        <p className="font-medium text-sm">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          {q.options.map((opt, oIdx) => {
                            let btnStyle = "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-600";
                            if (isAnswered) {
                              if (oIdx === q.correctIndex) {
                                btnStyle = "bg-emerald-500/15 border-emerald-500 text-emerald-300";
                              } else if (oIdx === userChoice) {
                                btnStyle = "bg-red-500/15 border-red-500 text-red-300";
                              }
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                className={`text-left p-3 rounded-lg border text-xs transition cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {isAnswered && (
                          <p className="text-xs text-zinc-400 pt-1">💡 {q.explanation}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === "flashcards" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.flashcards?.map((card, idx) => {
                    const isFlipped = !!flippedCards[idx];
                    return (
                      <div
                        key={idx}
                        onClick={() => setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                        className="p-5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-purple-500/50 transition cursor-pointer min-h-[150px] flex flex-col justify-between"
                      >
                        <span className="text-[11px] uppercase text-zinc-500">
                          {isFlipped ? "✅ Javob" : "❓ Bilet savoli (Bosing)"}
                        </span>
                        <p className="text-sm font-medium text-zinc-100 my-2">
                          {isFlipped ? card.back : card.front}
                        </p>
                        <span className="text-xs text-purple-400">#{idx + 1}-bilet</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* USTOZ REJIMI PANELI */}
          {result && !loading && role === "teacher" && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-pink-400 font-semibold">
                    O‘qituvchi nazorat paneli
                  </span>
                  <h2 className="text-lg font-bold mt-0.5">{result.title}</h2>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={examDuration}
                    onChange={(e) => setExamDuration(Number(e.target.value))}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value={2}>2 daqiqa</option>
                    <option value={5}>5 daqiqa</option>
                    <option value={10}>10 daqiqa</option>
                  </select>
                  <button
                    type="button"
                    onClick={startLiveExam}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 font-semibold text-xs cursor-pointer shadow-lg shadow-pink-500/20"
                  >
                    🎯 Taymerli Imtihonni Boshlash
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-zinc-400">
                  AI tuzgan savollar bazasi ({result.quiz?.length} ta savol). Keraksiz savolni o‘chirishingiz mumkin:
                </p>
                {result.quiz?.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                          {q.difficulty || "O'rta"}
                        </span>
                        {result.quiz.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteQuestion(idx)}
                            className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            O‘chirish
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`text-xs px-3 py-1.5 rounded-lg border ${
                            oIdx === q.correctIndex
                              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                              : "bg-zinc-950 border-zinc-800 text-zinc-400"
                          }`}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}