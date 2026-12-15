import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { text } = await req.json();

    if (!text || text.trim().length < 30) {
      return NextResponse.json(
        { error: "Iltimos, kamida 30 ta belgidan iborat ma'ruza matnini kiriting." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "SIZNING_API_KALITINGIZ") {
      return NextResponse.json(
        { error: ".env.local fayliga haqiqiy GEMINI_API_KEY kiriting." },
        { status: 500 }
      );
    }

    const prompt = `Sen universitet talabalari va o'qituvchilari uchun akademik AI assistentsan. Quyidagi ma'ruza matnini chuqur tahlil qil va o'zbek tilida FAQAT quyidagi JSON tuzilmasida javob qaytar:
{
  "title": "Ma'ruzaning qisqa va aniq mavzusi",
  "summary": [
    "1-eng muhim akademik tezis (2-3 gap)",
    "2-eng muhim akademik tezis",
    "3-eng muhim akademik tezis",
    "4-eng muhim akademik tezis",
    "5-eng muhim akademik tezis"
  ],
  "quiz": [
    {
      "question": "Imtihonda tushishi mumkin bo'lgan mantiqiy test savoli?",
      "options": ["A variant", "B variant", "C variant", "D variant"],
      "correctIndex": 0,
      "difficulty": "Oson",
      "explanation": "Nima uchun bu javob to'g'ri ekanligiga 1 gapli izoh"
    }
  ],
  "flashcards": [
    {
      "front": "Og'zaki imtihon bileti savoli?",
      "back": "Talaba yodlab olishi uchun qisqa va aniq javob."
    }
  ]
}
Talablar: quiz bo'limida kamida 6 ta (difficulty qiymati "Oson", "O'rta" yoki "Qiyin" bo'lsin), flashcards bo'limida kamida 4 ta savol bo'lsin. Matn:\n\n${text}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4,
          },
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Gemini API xatoligi yuz berdi." },
        { status: 500 }
      );
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const cleanJson = rawText.replace(/^```json\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(cleanJson);

    return NextResponse.json(parsed);
  } catch (err) {
    return NextResponse.json(
      { error: "Serverda xatolik: " + err.message },
      { status: 500 }
    );
  }
}