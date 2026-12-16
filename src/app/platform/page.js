"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Slack } from "lucide-react";
import { BackgroundBeams } from "@/components/ui/background-beams";

const SAMPLE_LECTURE = `1-MAVZU: AXBOROT XAVFSIZLIGI VA KRIPTOGRAFIYA ASOSLARI.
Axborot xavfsizligi — bu ma'lumotlarning maxfiyligi (Confidentiality), yaxlitligi (Integrity) va foydalanish mumkinligini (Availability) ta'minlashga qaratilgan chora-tadbirlar majmuidir. Ushbu uch tamoyil fanda CIA triadasi deb ataladi.
Maxfiylik — axborotga faqat ruxsat etilgan shaxslar kira olishini kafolatlaydi va bunga shifrlash (kriptografiya) hamda autentifikatsiya orayli erishiladi.
Yaxlitlik — ma'lumotlarning uzatish yoki saqlash jarayonida ruxsatsiz o'zgartirilmasligini anglatadi. Buni tekshirish uchun xesh-funksiyalar (SHA-256) va raqamli imzolardan foydalaniladi.
Foydalanish mumkinligi — qonuniy foydalanuvchilar kerakli vaqtda tizim va ma'lumotlardan uzluksiz foydalana olishini ta'minlaydi (masalan, DDoS hujumlardan himoya).
Kriptografiya ikki asosiy turga bo'linadi: Simmetrik shifrlash (AES — ma'lumotni shifrlash va deshifrlash uchun bitta umumiy kalit ishlatiladi, tez ishlaydi) va Asimmetrik shifrlash (RSA — ochiq va yopiq kalitlar juftligidan foydalaniladi, kalit almashish muammosini hal qiladi).`;

const TARIX_LECTURE = `1-MAVZU: O'ZBEKISTON TARIXI — QADIMGI VA O'RTA ASRLAR.
O'zbekiston hududi insoniyatning eng qadimgi yashash maskanlaridan biri bo'lib, so'nggi paleolit davridan boshlab turar-joylar paydo bo'lgan. Qadimgi davrda Baqtriya va Xorazm davlatlari yetakchi o'rin egallagan, Afrigidlar sulolasi Buxoro atrofida davlat barpo etgan.
VII-VIII asrlarda arablar bosqini va islom dinining tarqalishi mintaqa hayotida tub o'zgarishlar keltirib chiqardi. Somoniylar davlati (819-999) amudaryo va sirdaryo oralig'ida gullab-yashnadi, bu davrda fan va madaniyat yuksalishiga erishildi.
Qoraxoniylar (999-1212) davrida Samarqand ilm-fan markaziga aylandi. Muhammad al-Xorazmiy algebra fanini, Ulug'bek esa astronomiya va riyoziyotchilikni rivojlantirdi. Ulug'bek rasadxonasi o'sha davrning eng yuksak ilmiy yutug'i hisoblanadi.
Amir Temur davri (1370-1405) mintaqani dunyodagi eng qudratli davlatlardan biriga aylantirdi. Temuriylar davlati poytaxti Samarqand bo'lib, u yerda Registon maydoni, Go'ri Amir majmuasi va Shohizinda qurilgan.
Shayboniylar (1500-1598) va Ashtarxoniylar (1599-1756) davrlarida Buxoro xonligi qaror topdi. XVIII asrda Buxoro amirligi mustaqil davlat sifatida shakllandi, lekin mintaqa asta-sekin Rossiya imperiyasi ta'siriga tushib qoldi. 1865-1868 yillardagi urushlar natijasida Toshkent, Samarqand va Buxoro Rossiya qo'li ostiga o'tdi.`;

const FALSAFA_LECTURE = `1-MAVZU: BILISH NAZARIYASI VA HAQIQAT MUAMMOSI.
Falsafa — bilim, mavjudot va tafakkurning eng umumiy asoslarini o'rganadigan fan. Epistemologiya (bilish nazariyasi) haqiqatni qanday bilib olishimiz va qaysi bilim ishonchli ekanligini tadqiq qiladi.
Bilish nazariyasidagi asosiy oqimlar: Empirizm (bilim tajribadan kelib chiqadi — Jon Lok, Devyd Gyum), Ratsionalizm (bilim aql va mantiq orqali hosil bo'ladi — Dekart, Leybnits) va Pragmatizm (haqiqat amaliy foydalilik bilan o'lchanadi — Uilyam Jeyms).
Haqiqat tushunchasi falsafada doimiy bahs mavzusidir. Korrespanz nazariyasiga ko'ra, bilim haqiqatga mos kelganda to'g'ri hisoblanadi; muvofiqlik nazariyasiga ko'ra esa bilish o'z ichida mantiqiy izchil bo'lishi kifoya.
Skeptitsizm — har qanday bilimni shubha ostiga oluvchi yondashuv bo'lib, falsafa tarixida muhim o'rin tutadi (Pyrron, Dekartning "Shubhalanuvchi" metodik shubhalari).
Zamonaviy kognitiv fanga ko'ra, inson miyasi olamni model sifatida quradi va bu model haqiqiylikka yaqinlik darajasi bilan baholanadi — bu falsafiy relativizm va realizm o'rtasidagi murosani aks ettiradi.`;

const SUBJECT_PRESETS = [
  { id: "kiber", label: "🛡️ Kiberxavfsizlik", text: SAMPLE_LECTURE },
  { id: "tarix", label: "🏛️ Tarix", text: TARIX_LECTURE },
  { id: "falsafa", label: "📚 Falsafa", text: FALSAFA_LECTURE },
];

const scoreBadge = (percentage) => {
  if (percentage >= 70) {
    return { label: "✓ Muvaffaqiyatli", className: "border-emerald-400/40 bg-emerald-500/10 text-emerald-300" };
  }
  if (percentage >= 50) {
    return { label: "⚠️ Qoniqarli", className: "border-amber-400/40 bg-amber-500/10 text-amber-300" };
  }
  return { label: "❌ Past natija", className: "border-red-400/40 bg-red-500/10 text-red-300" };
};

const MissedQuestionsList = ({ quiz, answers }) => {
  const missed = (quiz || [])
    .map((q, idx) => ({ q, idx, chosen: answers?.[idx] }))
    .filter(({ q, chosen }) => chosen !== q.correctIndex);

  if (missed.length === 0) {
    return (
      <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-200">
        🎉 Barcha savollarga to‘g‘ri javob berdingiz!
      </p>
    );
  }

  return (
    <div className="space-y-3 text-left">
      <p className="text-sm font-semibold text-amber-200">
        ❌ Xato qilingan savollar ({missed.length} ta):
      </p>
      {missed.map(({ q, idx, chosen }) => (
        <div key={idx} className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-sm font-semibold text-white">
            {idx + 1}. {q.question}
          </p>
          <p className="mt-2 text-sm text-red-300">
            Sizning javobingiz: {chosen === undefined ? "— (javob berilmagan)" : (q.options?.[chosen] ?? "—")}
          </p>
          <p className="mt-1 text-sm text-emerald-300">
            To‘g‘ri javob: {answerLetter(q.correctIndex)}) {q.options?.[q.correctIndex] ?? "—"}
          </p>
          {q.explanation && (
            <p className="mt-1.5 text-xs text-zinc-400">💡 {q.explanation}</p>
          )}
        </div>
      ))}
    </div>
  );
};

const answerLetter = (index) =>
  Number.isInteger(index) ? String.fromCharCode(65 + index) : "-";

const downloadTextFile = (filename, content) => {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const fileNameFor = (title, suffix) => {
  const base = String(title || "sessiyaai")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "sessiyaai"}-${suffix}.txt`;
};

const buildStudentText = (data) => {
  const lines = [
    data.title || "SessiyaAI konspekti",
    "=".repeat(64),
    "",
    "QISQA KONSPEKT",
    "-".repeat(64),
  ];

  (data.summary || []).forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item}`);
  });

  lines.push("", "MASHQ TESTI", "-".repeat(64));
  (data.quiz || []).forEach((q, idx) => {
    lines.push(`${idx + 1}. ${q.question}`);
    (q.options || []).forEach((opt, optIdx) => {
      const correct = optIdx === q.correctIndex ? "  <- to'g'ri javob" : "";
      lines.push(`   ${answerLetter(optIdx)}) ${opt}${correct}`);
    });
    if (q.explanation) lines.push(`   Izoh: ${q.explanation}`);
    lines.push("");
  });

  lines.push("BILET KARTOCHKALARI", "-".repeat(64));
  (data.flashcards || []).forEach((card, idx) => {
    lines.push(`${idx + 1}-bilet`);
    lines.push(`Savol: ${card.front}`);
    lines.push(`Javob: ${card.back}`);
    lines.push("");
  });

  return lines.join("\n");
};

const buildTeacherText = (data) => {
  const quiz = data.quiz || [];
  const lines = [
    data.title || "SessiyaAI nazorat testi",
    "=".repeat(64),
    "",
    "TEST SAVOLLARI",
    "-".repeat(64),
  ];

  quiz.forEach((q, idx) => {
    lines.push(`${idx + 1}. ${q.question}`);
    (q.options || []).forEach((opt, optIdx) => {
      lines.push(`   ${answerLetter(optIdx)}) ${opt}`);
    });
    lines.push("");
  });

  lines.push("JAVOB KALITI", "-".repeat(64));
  quiz.forEach((q, idx) => {
    const correctText = q.options?.[q.correctIndex] ?? "";
    lines.push(`${idx + 1}. ${answerLetter(q.correctIndex)} — ${correctText}`);
    if (q.explanation) lines.push(`   Izoh: ${q.explanation}`);
  });

  return lines.join("\n");
};

const handleSpotlightMove = (event) => {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
};

const cardSpotlightStyle = {
  background:
    "radial-gradient(500px circle at var(--spot-x, 50%) var(--spot-y, -20%), rgba(255, 255, 255, 0.05), transparent 70%)",
};

const PlatformAmbientBackground = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute inset-0 bg-[#09090b]" />
    <div className="absolute -top-32 left-1/2 h-[24rem] w-[46rem] -translate-x-1/2 rounded-full bg-white/5 blur-3xl" />
    <div className="absolute bottom-[-8rem] right-[-8rem] h-96 w-96 rounded-full bg-white/[0.03] blur-3xl" />
    <BackgroundBeams className="pointer-events-none opacity-60" />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
  </div>
);

const previewCards = [
  {
    icon: "📌",
    title: "Qisqa konspekt",
    desc: "Asosiy tezislar, 5 bandli xulosa va tezkor takrorlash materiallari.",
  },
  {
    icon: "✅",
    title: "Mashq testi",
    desc: "Variantli savollar, to‘g‘ri javoblar va har biriga qisqa izoh.",
  },
  {
    icon: "🗂",
    title: "Bilet savollari",
    desc: "Og‘zaki imtihon uchun 3D flip-card formatida savol-javoblar.",
  },
];

const GenerationPreview = ({ role }) => {
  const isStudent = role === "student";
  return (
    <div className="flex h-full min-h-[560px] flex-col justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_80px_-24px_rgba(255,255,255,0.15)] backdrop-blur-xl">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05] text-2xl">
          {isStudent ? "🎓" : "👨‍🏫"}
        </div>
        <h2 className="text-xl font-bold text-white md:text-2xl">
          {isStudent ? "Talaba rejimi: Tezkor tayyorgarlik" : "Ustoz rejimi: AI Imtihon Konstruktori"}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-base text-zinc-400">
          {isStudent
            ? "SessiyaAI ma’ruza matnidan quyidagi akademik materiallarni bir necha soniyada tayyorlaydi."
            : "SessiyaAI test bazasi, javob kaliti va taymerli anti-cheating imtihonini birlashtiradi."}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {previewCards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.1 }}
            className="cursor-default rounded-xl border border-white/10 bg-zinc-900/50 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-white/25 hover:bg-zinc-900/80"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-xl">
              {card.icon}
            </div>
            <h3 className="mb-2 text-base font-bold text-white">{card.title}</h3>
            <p className="text-sm text-zinc-400">{card.desc}</p>
            <div className="mt-5 space-y-2.5">
              <div className="h-1.5 w-4/5 rounded-full bg-white/10" />
              <div className="h-1.5 w-3/5 rounded-full bg-white/10" />
              <div className="h-1.5 w-2/3 rounded-full bg-white/10" />
            </div>
          </motion.div>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-zinc-500">
        Chap tomondagi fan presetlari bilan darhol sinab ko‘ring.
      </p>
    </div>
  );
};

const loaderSteps = [
  "Ma’ruza tahlil qilinmoqda...",
  "Testlar tuzilmoqda...",
  "Biletlar tayyorlanmoqda...",
];

const AIGenerationLoader = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % loaderSteps.length), 1600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex h-full min-h-[560px] flex-col justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_80px_-24px_rgba(255,255,255,0.15)] backdrop-blur-xl">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05]">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">AI material tayyorlanmoqda</h2>
            <p className="mt-1 text-sm text-zinc-500">SessiyaAI ma’ruza matnini tahlil qilmoqda</p>
          </div>
        </div>

        <div className="space-y-5">
          {loaderSteps.map((label, idx) => {
            const done = idx < step;
            const active = idx === step;
            return (
              <div key={label} className="flex items-center gap-4">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                    done
                      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                      : active
                      ? "border-white/40 bg-white/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-zinc-500"
                  }`}
                >
                  {done ? "✓" : idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className={active ? "font-semibold text-white" : done ? "text-zinc-200" : "text-zinc-500"}>
                      {label}
                    </span>
                    <span className="text-xs text-zinc-600">
                      {done ? "Tayyor" : active ? "Jarayonda" : "Kutilmoqda"}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className={`h-full ${done ? "bg-emerald-400" : "bg-gradient-to-r from-white/30 to-white/70"}`}
                      animate={{ width: done ? "100%" : active ? "65%" : "0%" }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const difficultyClass = (difficulty) => {
  if (difficulty === "Oson") {
    return "border-emerald-400/40 bg-emerald-500/10 text-emerald-300";
  }
  if (difficulty === "Qiyin") {
    return "border-amber-400/40 bg-amber-500/10 text-amber-300";
  }
  return "border-white/15 bg-white/[0.06] text-zinc-300";
};

export default function PlatformPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("student"); // "student" | "teacher"
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [quizFinished, setQuizFinished] = useState(false);
  const [copiedText, setCopiedText] = useState("");
  const fileInputRef = useRef(null);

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

  // Auth guard: localStorage sessiya_user -> /kirish
  useEffect(() => {
    const raw = localStorage.getItem("sessiya_user");
    if (!raw) {
      router.replace("/kirish");
      return;
    }
    try {
      const saved = JSON.parse(raw);
      setUser(saved);
      setRole(saved.role === "teacher" || saved.role === "Ustoz" ? "teacher" : "student");
    } catch {
      router.replace("/kirish");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("sessiya_user");
    router.push("/");
  };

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
    setTabWarnings(0);
    setQuizFinished(false);
    setCopiedText("");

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

  const handleDownloadStudent = () => {
    if (!result) return;
    downloadTextFile(fileNameFor(result.title, "konspekt"), buildStudentText(result));
  };

  const handleDownloadTeacher = () => {
    if (!result) return;
    downloadTextFile(fileNameFor(result.title, "test-javob-kaliti"), buildTeacherText(result));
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

  const handleCopyText = async (kind) => {
    if (!result) return;
    const content = kind === "teacher" ? buildTeacherText(result) : buildStudentText(result);
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = content;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiedText(kind);
    setTimeout(() => setCopiedText(""), 2000);
  };

  const studentCorrect = result?.quiz
    ? result.quiz.filter((q, idx) => selectedAnswers[idx] === q.correctIndex).length
    : 0;

  const examCorrect = result?.quiz
    ? result.quiz.filter((q, idx) => examAnswers[idx] === q.correctIndex).length
    : 0;

  const quizTotal = result?.quiz?.length || 0;
  const quizPercent = quizTotal ? Math.round((studentCorrect / quizTotal) * 100) : 0;
  const quizBadge = scoreBadge(quizPercent);

  if (!user) {
    return <div className="min-h-screen bg-[#09090b]" />;
  }

  // Live exam full view (SessiyaAI)
  if (examMode && result) {
    const percentage = Math.round((examCorrect / result.quiz.length) * 100);
    const examBadge = scoreBadge(percentage);
    return (
      <div className="relative min-h-screen bg-[#09090b] p-4 text-white md:p-8">
        <PlatformAmbientBackground />
        <div
          onMouseMove={handleSpotlightMove}
          className="group relative z-10 mx-auto max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_80px_-24px_rgba(255,255,255,0.15)] backdrop-blur-xl md:p-8"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={cardSpotlightStyle}
          />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-7">
            <div>
              <span className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Rasmiy Nazorat Imtihoni
              </span>
              <h1 className="mt-1 text-xl font-bold">{result.title}</h1>
            </div>
            <div className="flex items-center gap-3">
              {tabWarnings > 0 && (
                <span className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-sm font-medium text-amber-200">
                  ⚠️ Oynadan chiqish: {tabWarnings} marta
                </span>
              )}
              <span className="rounded-lg border border-white/15 bg-zinc-900 px-3 py-1.5 font-mono text-base font-bold text-white">
                ⏱ {formatTime(timeLeft)}
              </span>
            </div>
          </div>

          {!examSubmitted && tabWarnings > 0 && (
            <div className="mb-7 rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
              ⚠️ Anti-cheating ogohlantirishi: imtihon oynasidan {tabWarnings} marta chiqdingiz. Bu qoidabuzarlik yakuniy natijada qayd etiladi.
            </div>
          )}

          {!examSubmitted ? (
            <div className="space-y-6">
              {result.quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-base font-semibold">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 gap-2.5">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setExamAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                        }
                        className={`cursor-pointer rounded-lg border p-3.5 text-left text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                          examAnswers[qIdx] === oIdx
                            ? "border-white/60 bg-white/10 text-white"
                            : "border-white/10 bg-zinc-900 text-zinc-200 hover:border-white/40 hover:bg-zinc-800"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setExamMode(false)}
                  className="cursor-pointer rounded-lg border border-white/15 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0"
                >
                  ← Ustoz paneliga qaytish
                </button>
                <button
                  type="button"
                  onClick={() => setExamSubmitted(true)}
                  className="cursor-pointer rounded-xl bg-white px-6 py-3 text-base font-semibold text-black transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-200 active:translate-y-0"
                >
                  Imtihonni yakunlash
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5 py-8 text-center">
              <div className="text-5xl">{percentage >= 70 ? "🏆" : "📊"}</div>
              <h2 className="text-2xl font-bold">Imtihon yakunlandi!</h2>
              <p className="text-base text-zinc-400">
                Natija: <strong className="text-white">{examCorrect} / {result.quiz.length}</strong> ({percentage}%)
              </p>
              <div className="flex justify-center">
                <span className={`inline-block rounded-xl border px-4 py-2 text-sm font-bold ${examBadge.className}`}>
                  {examBadge.label}
                </span>
              </div>
              <div className="inline-block rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-zinc-300">
                Oynadan chiqishlar soni:{" "}
                <span className={tabWarnings === 0 ? "font-semibold text-emerald-300" : "font-semibold text-amber-300"}>
                  {tabWarnings}
                </span>
                {tabWarnings > 0 && (
                  <span className="text-amber-300"> — anti-cheating qoidabuzarligi qayd etildi</span>
                )}
              </div>
              <div className="mx-auto max-w-2xl">
                <MissedQuestionsList quiz={result.quiz} answers={examAnswers} />
              </div>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setExamMode(false)}
                  className="cursor-pointer rounded-xl bg-white px-6 py-3 text-base font-semibold text-black transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-200 active:translate-y-0"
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
    <div className="relative min-h-screen bg-[#09090b] text-white selection:bg-white selection:text-black">
      <PlatformAmbientBackground />
      <header className="sticky top-5 z-20 px-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#09090b]/70 px-5 py-3 shadow-[0_0_50px_-20px_rgba(255,255,255,0.25)] backdrop-blur-xl">
          <Link
            href="/"
            className="flex items-center gap-1 rounded-lg border-2 border-white p-1.5 text-xl font-bold text-white"
          >
            SessiyaAI <Slack className="h-5 w-5" />
          </Link>

          {/* Workspace status pill (read-only) */}
          <div className="flex items-center rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-2.5">
            <span className="text-base font-semibold text-white">
              {role === "teacher" ? "👨‍🏫 Ustoz nazorat paneli" : "🎓 Talaba kabineti"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <span className="hidden items-center whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white sm:inline-flex">
                👤 {user.name} · {role === "teacher" ? "Ustoz" : "Talaba"}
              </span>
            )}
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="h-10 cursor-pointer whitespace-nowrap rounded-lg border border-white/15 bg-zinc-900 px-4 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0"
              >
                Chiqish
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push("/")}
              className="h-10 cursor-pointer whitespace-nowrap rounded-lg border border-white/15 bg-zinc-900 px-4 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0"
            >
              ← Bosh sahifa
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-8 px-6 py-8 lg:grid-cols-12">
        {/* Chap panel */}
        <div className="h-full lg:col-span-5">
          <div
            onMouseMove={handleSpotlightMove}
            className="group relative flex h-full min-h-[560px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_60px_-15px_rgba(255,255,255,0.12)] backdrop-blur-xl"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={cardSpotlightStyle}
            />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-xl font-bold">
                {role === "student" ? "Ma’ruza konspektini yuklang" : "Imtihon uchun ma’ruza matni"}
              </h1>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 cursor-pointer whitespace-nowrap rounded-lg border border-white/15 bg-zinc-900 px-3 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0"
                >
                  📄 .TXT fayl
                </button>
                <button
                  type="button"
                  onClick={() => setText("")}
                  className="h-9 cursor-pointer whitespace-nowrap rounded-lg border border-white/15 bg-zinc-900 px-3 text-sm font-medium text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 hover:text-white active:translate-y-0"
                >
                  Tozalash
                </button>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-3 gap-2.5">
              {SUBJECT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setText(preset.text)}
                  className="h-11 w-full cursor-pointer whitespace-nowrap rounded-lg border border-white/15 bg-zinc-900 px-3 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-zinc-800 active:translate-y-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <textarea
              rows={12}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ma'ruza matnini shu yerga tashlang yoki .txt fayl yuklang..."
              className="min-h-[340px] w-full flex-1 resize-y rounded-xl border border-white/10 bg-white/[0.04] p-4 text-base leading-relaxed text-zinc-100 placeholder-zinc-500 transition focus:border-white/40 focus:outline-none"
            />
            <div className="mt-2 text-xs text-zinc-500">
              {text.trim().length} / 30+ belgi
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !text.trim()}
              className="mt-5 w-full cursor-pointer rounded-xl bg-white px-6 py-4 text-base font-semibold text-black transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40 active:translate-y-0"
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
        <div className="h-full lg:col-span-7">
          {!result && !loading && <GenerationPreview role={role} />}

          {loading && <AIGenerationLoader />}

          {result && !loading && role === "student" && (
            <div
              onMouseMove={handleSpotlightMove}
              className="group relative flex h-full min-h-[560px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_60px_-15px_rgba(255,255,255,0.12)] backdrop-blur-xl"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={cardSpotlightStyle}
              />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Talaba kabineti
                  </span>
                  <h2 className="mt-1 text-2xl font-bold">{result.title}</h2>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadStudent}
                    className="cursor-pointer rounded-xl border border-white/15 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0"
                  >
                    📥 Konspektni yuklab olish
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyText("student")}
                    className={`cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                      copiedText === "student"
                        ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                        : "border-white/15 bg-zinc-900 text-white hover:bg-zinc-800"
                    }`}
                  >
                    {copiedText === "student" ? "✓ Nusxalandi" : "📋 Nusxalash"}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4 mb-6">
                {[
                  ["summary", `📌 Qisqa konspekt (${result.summary?.length || 0})`],
                  ["quiz", `✅ Mashq testi (${result.quiz?.length || 0})`],
                  ["flashcards", `🗂 Bilet savollari (${result.flashcards?.length || 0})`],
                ].map(([tab, label]) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                      activeTab === tab
                        ? "bg-white text-black"
                        : "border border-white/15 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex-1">
                {activeTab === "summary" && (
                  <motion.ul
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: {},
                      visible: { transition: { staggerChildren: 0.06 } },
                    }}
                    className="space-y-3"
                  >
                    {result.summary?.map((item, idx) => (
                      <motion.li
                        key={idx}
                        variants={{
                          hidden: { opacity: 0, y: 14 },
                          visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
                        }}
                        className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-5 text-base text-zinc-200"
                      >
                        <span className="font-bold text-zinc-400">{idx + 1}.</span>
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                )}

                {activeTab === "quiz" && !quizFinished && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm">
                      <span className="text-zinc-300">O‘zlashtirish ko‘rsatkichi:</span>
                      <span className="font-bold text-emerald-300">
                        {studentCorrect} / {result.quiz?.length} to‘g‘ri
                      </span>
                    </div>

                    {result.quiz?.map((q, qIdx) => {
                      const userChoice = selectedAnswers[qIdx];
                      const isAnswered = userChoice !== undefined;
                      return (
                        <motion.div
                          key={qIdx}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: qIdx * 0.04 }}
                          className="space-y-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-5"
                        >
                          <p className="text-base font-semibold">
                            {qIdx + 1}. {q.question}
                          </p>
                          <div className="grid grid-cols-1 gap-2.5">
                            {q.options.map((opt, oIdx) => {
                              let btnStyle = "border-white/10 bg-zinc-900 text-zinc-200 hover:border-white/30 hover:bg-zinc-800";
                              if (isAnswered) {
                                if (oIdx === q.correctIndex) {
                                  btnStyle = "border-emerald-400/60 bg-emerald-500/15 text-emerald-100";
                                } else if (oIdx === userChoice) {
                                  btnStyle = "border-red-400/50 bg-red-500/10 text-red-200";
                                }
                              }
                              return (
                                <motion.button
                                  key={oIdx}
                                  type="button"
                                  whileHover={{ scale: 1.01 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                  className={`cursor-pointer rounded-lg border p-3.5 text-left text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${btnStyle}`}
                                >
                                  {opt}
                                </motion.button>
                              );
                            })}
                          </div>
                          {isAnswered && (
                            <motion.p
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="pt-1 text-sm text-zinc-400"
                            >
                              💡 {q.explanation}
                            </motion.p>
                          )}
                        </motion.div>
                      );
                    })}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <span className="text-sm text-zinc-500">
                        {Object.keys(selectedAnswers).length} / {result.quiz?.length} javob berildi
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuizFinished(true)}
                        disabled={!result.quiz?.length}
                        className="cursor-pointer rounded-xl bg-white px-6 py-3 text-base font-semibold text-black transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40 active:translate-y-0"
                      >
                        ✅ Mashq testini yakunlash
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "quiz" && quizFinished && (
                  <div className="space-y-5 py-4 text-center">
                    <div className="text-5xl">{quizPercent >= 70 ? "🏆" : quizPercent >= 50 ? "📊" : "📚"}</div>
                    <h3 className="text-2xl font-bold">Test yakunlandi!</h3>
                    <p className="text-base text-zinc-400">
                      Natija: <strong className="text-white">{studentCorrect} / {result.quiz?.length}</strong> ({quizPercent}%)
                    </p>
                    <div className="flex justify-center">
                      <span className={`inline-block rounded-xl border px-4 py-2 text-sm font-bold ${quizBadge.className}`}>
                        {quizBadge.label}
                      </span>
                    </div>
                    <div className="mx-auto max-w-2xl">
                      <MissedQuestionsList quiz={result.quiz} answers={selectedAnswers} />
                    </div>
                    <div className="pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setQuizFinished(false);
                          setSelectedAnswers({});
                        }}
                        className="cursor-pointer rounded-xl border border-white/15 bg-zinc-900 px-6 py-3 text-base font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0"
                      >
                        ↺ Qayta topshirish
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "flashcards" && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {result.flashcards?.map((card, idx) => {
                      const isFlipped = !!flippedCards[idx];
                      return (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 18 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: idx * 0.05 }}
                          className="h-[230px] cursor-pointer"
                          style={{ perspective: 1200 }}
                          onClick={() => setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                        >
                          <motion.div
                            className="relative h-full w-full"
                            style={{ transformStyle: "preserve-3d" }}
                            animate={{ rotateY: isFlipped ? 180 : 0 }}
                            transition={{ duration: 0.6, ease: "easeInOut" }}
                          >
                            <div
                              className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl"
                              style={{ backfaceVisibility: "hidden" }}
                            >
                              <span className="text-xs font-semibold uppercase text-zinc-500">
                                ❓ Bilet savoli (Bosing)
                              </span>
                              <p className="my-2 text-base font-medium text-zinc-100">
                                {card.front}
                              </p>
                              <span className="text-sm text-zinc-400">#{idx + 1}-bilet</span>
                            </div>
                            <div
                              className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-white/20 bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950 p-6 backdrop-blur-xl"
                              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                            >
                              <span className="text-xs font-semibold uppercase text-zinc-300">
                                ✅ Javob
                              </span>
                              <p className="my-2 text-base font-medium text-white">
                                {card.back}
                              </p>
                              <span className="text-sm text-zinc-400">#{idx + 1}-bilet</span>
                            </div>
                          </motion.div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* USTOZ REJIMI PANELI */}
          {result && !loading && role === "teacher" && (
            <div
              onMouseMove={handleSpotlightMove}
              className="group relative h-full min-h-[560px] space-y-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_60px_-15px_rgba(255,255,255,0.12)] backdrop-blur-xl"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={cardSpotlightStyle}
              />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <span className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    O‘qituvchi nazorat paneli
                  </span>
                  <h2 className="mt-1 text-xl font-bold">{result.title}</h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadTeacher}
                    className="cursor-pointer rounded-xl border border-white/15 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0"
                  >
                    📥 Testni yuklab olish
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyText("teacher")}
                    className={`cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                      copiedText === "teacher"
                        ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                        : "border-white/15 bg-zinc-900 text-white hover:bg-zinc-800"
                    }`}
                  >
                    {copiedText === "teacher" ? "✓ Nusxalandi" : "📋 Nusxalash"}
                  </button>
                  <select
                    value={examDuration}
                    onChange={(e) => setExamDuration(Number(e.target.value))}
                    className="cursor-pointer rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-sm text-white"
                  >
                    <option value={2}>2 daqiqa</option>
                    <option value={3}>3 daqiqa</option>
                    <option value={5}>5 daqiqa</option>
                    <option value={10}>10 daqiqa</option>
                  </select>
                  <button
                    type="button"
                    onClick={startLiveExam}
                    className="cursor-pointer rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-200 active:translate-y-0"
                  >
                    🎯 Taymerli Imtihonni Boshlash
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                <p className="text-sm text-zinc-400">
                  AI tuzgan savollar bazasi ({result.quiz?.length} ta savol). Keraksiz savolni o‘chirishingiz mumkin:
                </p>
                {result.quiz?.map((q, idx) => (
                  <div key={idx} className="space-y-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-base font-semibold">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${difficultyClass(q.difficulty || "O'rta")}`}>
                          {q.difficulty || "O'rta"}
                        </span>
                        {result.quiz.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteQuestion(idx)}
                            className="cursor-pointer rounded-md px-2 py-1 text-sm text-red-400 transition-all duration-200 hover:-translate-y-0.5 hover:text-red-300 active:translate-y-0"
                          >
                            O‘chirish
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`rounded-lg border px-3.5 py-2 text-sm ${
                            oIdx === q.correctIndex
                              ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                              : "border-white/10 bg-zinc-900 text-zinc-400"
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
