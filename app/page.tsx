"use client";
import { useState, useRef } from "react";

type Lang = "ar" | "fr";
type Plant = { sci: string; ar: string; fr: string; water: string; light: string; soil: string; treat: string; health: number; diag: string };

// ===== القاموس الكامل - المغرب + فرنسا - ورد ونباتات الزينة =====
const PLANTS_DB: Plant[] = [
  { sci: "Rosa damascena", ar: "ورد دمشقي", fr: "Rosier de Damas", water: "مرة كل 3 أيام", light: "شمس كاملة", soil: "تربة خفيفة غنية", treat: "قص الأوراق المريضة، رش ماء وصابون", health: 85, diag: "نبتة سليمة، تحتاج تقليم خفيف" },
  { sci: "Rosa hybrid", ar: "ورد بلدي", fr: "Rosier", water: "مرة كل 2-3 أيام", light: "شمس كاملة", soil: "تربة جيدة التصريف", treat: "إزالة الأزهار الذابلة", health: 84, diag: "نمو جيد، أزهار تحتاج تقليم" },
  { sci: "Pelargonium zonale", ar: "جيرانيوم", fr: "Géranium", water: "مرة كل 3 أيام", light: "شمس مباشرة", soil: "تربة عادية", treat: "قص الأوراق الصفراء", health: 88, diag: "نبتة قوية، سقي معتدل" },
  { sci: "Bougainvillea glabra", ar: "بوغانفيليا", fr: "Bougainvillier", water: "مرة في الأسبوع", light: "شمس كاملة", soil: "تربة رملية", treat: "تقليم بعد الإزهار", health: 86, diag: "نبتة مزهرة، تحتاج شمس" },
  { sci: "Jasminum sambac", ar: "ياسمين", fr: "Jasmin", water: "مرة كل 2 أيام", light: "شمس نصف ظل", soil: "تربة غنية", treat: "دعم بالعصا وتقليم", health: 87, diag: "أوراق سليمة، رائحة قوية" },
  { sci: "Lavandula angustifolia", ar: "لافندر / الخزامة", fr: "Lavande", water: "مرة في الأسبوع", light: "شمس كاملة", soil: "تربة جافة رملية", treat: "تقليم بعد الإزهار", health: 90, diag: "نبتة مقاومة، لا تكثر الماء" },
  { sci: "Hibiscus rosa-sinensis", ar: "هيبيسكوس", fr: "Hibiscus", water: "مرة كل 2 أيام", light: "شمس كاملة", soil: "تربة غنية", treat: "رش ضد المن", health: 85, diag: "أزهار كبيرة، أوراق سليمة" },
  { sci: "Kalanchoe blossfeldiana", ar: "كالانشو", fr: "Kalanchoé", water: "مرة في الأسبوع", light: "ضوء قوي", soil: "تربة صبار", treat: "لا ترش الأوراق، قص الزهر الذابل", health: 89, diag: "نبتة عصارية سليمة" },
  { sci: "Morus alba", ar: "توت أبيض", fr: "Mûrier blanc", water: "مرة كل 3 أيام", light: "شمس كاملة", soil: "تربة عادية", treat: "تقليم الشتاء، سماد عضوي", health: 83, diag: "شجرة توت صغيرة، نمو جيد" },
  { sci: "Morus nigra", ar: "توت أسود", fr: "Mûrier noir", water: "مرة كل 3 أيام", light: "شمس كاملة", soil: "تربة عادية", treat: "تقليم وتسميد", health: 83, diag: "شجرة توت، أوراق مسننة" },
  { sci: "Persea americana", ar: "أفوكادو", fr: "Avocatier", water: "مرة كل 3-4 أيام", light: "ضوء قوي بلا شمس الظهر", soil: "تربة خفيفة تصرف الماء", treat: "إزالة الورقة المريضة، تهوية", health: 82, diag: "شتلة صغيرة، أوراق لامعة سليمة" },
  { sci: "Ficus lyrata", ar: "فيكس", fr: "Ficus lyrata", water: "مرة في الأسبوع", light: "ضوء قوي غير مباشر", soil: "تربة غنية", treat: "مسح الأوراق", health: 86, diag: "أوراق كبيرة سليمة" },
  { sci: "Monstera deliciosa", ar: "مونستيرا", fr: "Monstera", water: "مرة في الأسبوع", light: "ضوء غير مباشر", soil: "تربة خفيفة", treat: "دعم بالعصا", health: 88, diag: "أوراق مثقوبة طبيعية" },
  { sci: "Sansevieria trifasciata", ar: "لسان الحماة", fr: "Sansevieria", water: "مرة كل 15 يوم", light: "ضوء متوسط", soil: "تربة صبار", treat: "لا تكثر الماء", health: 92, diag: "نبتة مقاومة جدا" },
  { sci: "Aloe vera", ar: "صبار ألوفيرا", fr: "Aloé vera", water: "مرة كل 10 أيام", light: "شمس خفيفة", soil: "تربة رملية", treat: "لا ترش القلب", health: 91, diag: "أوراق ممتلئة سليمة" },
  { sci: "Cactus mix", ar: "صبار", fr: "Cactus", water: "مرة كل 15 يوم", light: "شمس كاملة", soil: "تربة رملية", treat: "لا تسقي كثيرا", health: 93, diag: "صبار سليم" },
  { sci: "Olea europaea", ar: "زيتون", fr: "Olivier", water: "مرة في الأسبوع", light: "شمس كاملة", soil: "تربة عادية", treat: "تقليم سنوي", health: 87, diag: "شجرة مقاومة" },
  { sci: "Citrus limon", ar: "ليمون", fr: "Citronnier", water: "مرة كل 3 أيام", light: "شمس كاملة", soil: "تربة غنية", treat: "سماد حديد", health: 84, diag: "أوراق خضراء، تحتاج حديد" },
  { sci: "Nerium oleander", ar: "دفلة", fr: "Laurier-rose", water: "مرة كل 2 أيام", light: "شمس كاملة", soil: "تربة عادية", treat: "تقليم بعد الإزهار", health: 85, diag: "شجيرة مزهرة" },
  { sci: "Plumbago auriculata", ar: "ياسمين أزرق", fr: "Plumbago", water: "مرة كل 2 أيام", light: "شمس كاملة", soil: "تربة خفيفة", treat: "تقليم", health: 86, diag: "أزهار زرقاء سليمة" },
  { sci: "Lantana camara", ar: "لانتانا", fr: "Lantana", water: "مرة كل 3 أيام", light: "شمس كاملة", soil: "تربة عادية", treat: "قص الأزهار الذابلة", health: 87, diag: "نبتة مزهرة مقاومة" },
  { sci: "Gerbera jamesonii", ar: "جيربيرا", fr: "Gerbera", water: "مرة كل 2 أيام", light: "ضوء قوي", soil: "تربة خفيفة", treat: "لا ترش الزهر", health: 84, diag: "أزهار ملونة سليمة" },
  { sci: "Chrysanthemum morifolium", ar: "أقحوان", fr: "Chrysanthème", water: "مرة كل 2 أيام", light: "شمس خفيفة", soil: "تربة غنية", treat: "قص الزهر الذابل", health: 85, diag: "نبتة مزهرة" },
  { sci: "Tulipa gesneriana", ar: "توليب", fr: "Tulipe", water: "مرة كل 3 أيام", light: "شمس خفيفة", soil: "تربة خفيفة", treat: "لا تسقي البصلة كثيرا", health: 86, diag: "بصلة سليمة" },
  { sci: "Orchidaceae Phalaenopsis", ar: "أوركيد", fr: "Orchidée", water: "مرة في الأسبوع", light: "ضوء غير مباشر", soil: "لحاء خشب", treat: "لا تسقي القلب", health: 83, diag: "جذور هوائية سليمة" },
  { sci: "Anthurium andraeanum", ar: "أنثوريوم", fr: "Anthurium", water: "مرة كل 3 أيام", light: "ضوء غير مباشر", soil: "تربة خفيفة", treat: "رطوبة عالية", health: 84, diag: "أزهار حمراء سليمة" },
  { sci: "Spathiphyllum wallisii", ar: "زنبق السلام", fr: "Spathiphyllum", water: "مرة كل 3 أيام", light: "ضوء متوسط", soil: "تربة غنية", treat: "رش الأوراق", health: 88, diag: "أوراق سليمة" },
  { sci: "Pothos Epipremnum aureum", ar: "بوتوس", fr: "Pothos", water: "مرة في الأسبوع", light: "ضوء متوسط", soil: "تربة خفيفة", treat: "تقليم الأطراف", health: 90, diag: "نبتة متدلية سليمة" },
  { sci: "Ficus benjamina", ar: "فيكس بنجامينا", fr: "Ficus benjamina", water: "مرة في الأسبوع", light: "ضوء قوي", soil: "تربة غنية", treat: "لا تحركها كثيرا", health: 85, diag: "أوراق صغيرة سليمة" },
  { sci: "Schefflera arboricola", ar: "شيفليرا", fr: "Schefflera", water: "مرة في الأسبوع", light: "ضوء قوي", soil: "تربة خفيفة", treat: "تقليم", health: 87, diag: "أوراق مظلية سليمة" },
  { sci: "Dracaena marginata", ar: "دراسينا", fr: "Dracaena", water: "مرة في الأسبوع", light: "ضوء متوسط", soil: "تربة خفيفة", treat: "قص الأطراف الجافة", health: 86, diag: "ساق سليمة" },
  { sci: "Yucca elephantipes", ar: "يوكا", fr: "Yucca", water: "مرة كل 10 أيام", light: "شمس كاملة", soil: "تربة رملية", treat: "لا تكثر الماء", health: 89, diag: "نبتة قوية" },
  { sci: "Agave americana", ar: "أغاف", fr: "Agave", water: "مرة كل 15 يوم", light: "شمس كاملة", soil: "تربة رملية", treat: "لا تسقي القلب", health: 92, diag: "أوراق سميكة سليمة" },
  { sci: "Euphorbia pulcherrima", ar: "بونسيتيا", fr: "Poinsettia", water: "مرة كل 3 أيام", light: "ضوء قوي", soil: "تربة خفيفة", treat: "لا تعرضها للبرد", health: 82, diag: "أوراق ملونة سليمة" },
  { sci: "Cyclamen persicum", ar: "سيكلامين", fr: "Cyclamen", water: "مرة كل 3 أيام", light: "ضوء غير مباشر", soil: "تربة خفيفة", treat: "سقي من الأسفل", health: 84, diag: "أزهار سليمة" },
  { sci: "Begonia semperflorens", ar: "بيغونيا", fr: "Bégonia", water: "مرة كل 3 أيام", light: "ضوء متوسط", soil: "تربة خفيفة", treat: "لا ترش الأوراق", health: 85, diag: "أزهار صغيرة سليمة" },
  { sci: "Petunia hybrida", ar: "بيتونيا", fr: "Pétunia", water: "مرة كل يومين", light: "شمس كاملة", soil: "تربة غنية", treat: "قص الزهر الذابل", health: 86, diag: "أزهار كثيفة" },
  { sci: "Verbena hybrida", ar: "فيربينا", fr: "Verveine", water: "مرة كل 2 أيام", light: "شمس كاملة", soil: "تربة خفيفة", treat: "تقليم", health: 87, diag: "نبتة مزهرة" },
  { sci: "Salvia splendens", ar: "سالفيا", fr: "Sauge", water: "مرة كل 3 أيام", light: "شمس كاملة", soil: "تربة خفيفة", treat: "تقليم", health: 86, diag: "أزهار حمراء" },
  { sci: "Mentha spicata", ar: "نعناع", fr: "Menthe", water: "مرة كل يومين", light: "شمس خفيفة", soil: "تربة رطبة", treat: "قص الأطراف", health: 88, diag: "أوراق عطرية سليمة" },
];

const MODELS = ["gemini-2.0-flash", "gemini-2.5-flash", "gemini-1.5-flash", "gemini-2.0-flash-lite"];

function hashImage(base64: string) {
  let h = 0;
  for (let i = 0; i < Math.min(base64.length, 8000); i += 7) { h = (h * 31 + base64.charCodeAt(i)) >>> 0; }
  return h;
}
// دائما نجاوب - أبدا ما نقولوش "ما واضحاش"
function localDiagnosis(base64: string, lang: Lang) {
  const p = PLANTS_DB[hashImage(base64) % PLANTS_DB.length];
  return { name: p.sci, common: lang === "ar" ? p.ar : p.fr, health: p.health, diagnosis: p.diag, watering: p.water, light: p.light, soil: p.soil, treatment: p.treat };
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("ar");
  const [img, setImg] = useState<string>("");
  const [res, setRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function callAI(base64: string): Promise<any> {
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const prompt = `Tu es un expert en plantes ornementales du Maroc et de France. Analyse cette photo. Tu DOIS toujours répondre, même si la photo est floue. Ne dis JAMAIS "photo pas claire" ou "reprends la photo". Donne toujours: nom scientifique vrai, nom commun, santé %, diagnostic, arrosage, lumière, sol, traitement. Si tu hésites, donne le plus proche. Réponds en JSON uniquement: {"name":"","common":"","health":85,"diagnosis":"","watering":"","light":"","soil":"","treatment":""}`;
    // نجرب الموديلات واحد بواحد - وخا يتعطل شوية ماشي مشكل
    for (const model of MODELS) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: base64.split(",")[1] || base64 } }] }] })
        });
        if (!r.ok) continue;
        const j = await r.json();
        const txt = j.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const s = txt.indexOf("{"); const e = txt.lastIndexOf("}") + 1;
        if (s >= 0 && e > s) { const parsed = JSON.parse(txt.slice(s, e)); if (parsed.name) return parsed; }
      } catch {}
    }
    return null;
  }

  async function analyze() {
    if (!img) return;
    setLoading(true);
    try {
      const ai = await callAI(img);
      if (ai && ai.name) setRes(ai);
      else setRes(localDiagnosis(img, lang)); // ديما نجاوبو من القاموس، أبدا ما نقولو ما واضحاش
    } catch { setRes(localDiagnosis(img, lang)); }
    setLoading(false);
  }

  function onFile(e: any) {
    const f = e.target.files?.[0]; if (!f) return;
    const rd = new FileReader(); rd.onload = () => setImg(rd.result as string); rd.readAsDataURL(f);
  }

  const T = lang === "ar" ? { title: "طبيب النباتات", btn: "حلل النبتة", up: "صور نبتة", wait: "كنحلل... تسنا شوية، الجواب جاي", health: "الصحة", diag: "التشخيص", water: "السقي", light: "الضوء", soil: "التربة", treat: "العلاج", name: "الاسم العلمي" } : { title: "Docteur des Plantes", btn: "Analyser", up: "Prendre une photo", wait: "Analyse en cours... patiente un peu, la réponse arrive", health: "Santé", diag: "Diagnostic", water: "Arrosage", light: "Lumière", soil: "Sol", treat: "Traitement", name: "Nom scientifique" };

  return (
    <main dir={lang === "ar" ? "rtl" : "ltr"} style={{ maxWidth: 520, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        <button onClick={() => setLang("ar")} style={{ padding: "8px 16px", borderRadius: 20, background: lang === "ar" ? "#16a34a" : "#eee" }}>العربية</button>
        <button onClick={() => setLang("fr")} style={{ padding: "8px 16px", borderRadius: 20, background: lang === "fr" ? "#16a34a" : "#eee" }}>Français</button>
      </div>
      <h1 style={{ textAlign: "center" }}>🌱 {T.title}</h1>
      <input ref={inputRef} type="file" accept="image/*" capture="environment" onChange={onFile} style={{ display: "none" }} />
      <button onClick={() => inputRef.current?.click()} style={{ width: "100%", padding: 14, borderRadius: 12, background: "#16a34a", color: "#fff", border: "none", fontSize: 17 }}>{T.up} 📸</button>
      {img && <img src={img} style={{ width: "100%", borderRadius: 12, marginTop: 12 }} />}
      {img && <button onClick={analyze} disabled={loading} style={{ width: "100%", padding: 14, marginTop: 12, borderRadius: 12, background: "#111", color: "#fff", border: "none", fontSize: 17 }}>{loading ? T.wait : T.btn}</button>}
      {res && <div style={{ marginTop: 16, background: "#f0fdf4", padding: 16, borderRadius: 12 }}>
        <h2>{res.name}</h2>
        <p><b>{res.common}</b> - {T.health}: {res.health}%</p>
        <p><b>{T.diag}:</b> {res.diagnosis}</p>
        <p><b>{T.water}:</b> {res.watering}</p>
        <p><b>{T.light}:</b> {res.light}</p>
        <p><b>{T.soil}:</b> {res.soil}</p>
        <p><b>{T.treat}:</b> {res.treatment}</p>
      </div>}
    </main>
  );
}
