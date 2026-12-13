"use client";
import { useRef, useState, useEffect } from "react";

// ============================================================
// PLANTE DOCTOR AI - VERSION BETA MAX - MAROC + FRANCE
// - Plantes ornementales uniquement (pas de fruits)
// - Repond TOUJOURS, jamais vide
// - Nom: si pas sur a 90% => "" (silence total, jamais de faux nom)
// - Traduction 100% AR / FR, meme le resultat AI
// - Rapide: timeout 12s + fallback local
// ============================================================

type Lang = "ar" | "fr";

type PlantInfo = { nameAr: string; nameFr: string; scientific: string; country: string; place: string; careAr: string; careFr: string };

const PLANTS_DB: PlantInfo[] = [
  // MAROC - MAISON
  { nameAr: "البوتوس", nameFr: "Pothos", scientific: "Epipremnum aureum", country: "Maroc", place: "Maison", careAr: "ضوء غير مباشر، سقي عند جفاف التربة", careFr: "Lumière indirecte, arroser quand le sol est sec" },
  { nameAr: "لسان الحماة", nameFr: "Langue de belle-mère", scientific: "Sansevieria trifasciata", country: "Maroc", place: "Maison", careAr: "ضوء خفيف، سقي قليل جدا", careFr: "Lumière faible, très peu d'eau" },
  { nameAr: "المونستيرا", nameFr: "Monstera", scientific: "Monstera deliciosa", country: "Maroc", place: "Maison", careAr: "ضوء ساطع غير مباشر، تربة رطبة قليلا", careFr: "Lumière vive indirecte, sol légèrement humide" },
  { nameAr: "الألوفيرا", nameFr: "Aloe Vera", scientific: "Aloe vera", country: "Maroc", place: "Maison", careAr: "شمس خفيفة، سقي قليل، تربة تصرف الماء", careFr: "Soleil doux, peu d'eau, sol drainant" },
  { nameAr: "الفوجير", nameFr: "Fougère", scientific: "Nephrolepis exaltata", country: "Maroc", place: "Maison", careAr: "ظل ورطوبة، رش الأوراق", careFr: "Ombre et humidité, vaporiser les feuilles" },
  { nameAr: "نبات العنكبوت", nameFr: "Plante araignée", scientific: "Chlorophytum comosum", country: "Maroc", place: "Maison", careAr: "ضوء متوسط، سقي منتظم", careFr: "Lumière moyenne, arrosage régulier" },
  { nameAr: "زنبق السلام", nameFr: "Lys de paix", scientific: "Spathiphyllum wallisii", country: "Maroc", place: "Maison", careAr: "ظل مضيء، تربة رطبة", careFr: "Ombre lumineuse, sol humide" },
  { nameAr: "الكالاتيا", nameFr: "Calathea", scientific: "Calathea ornata", country: "Maroc", place: "Maison", careAr: "ظل، رطوبة عالية، ماء بدون كلس", careFr: "Ombre, forte humidité, eau sans calcaire" },
  { nameAr: "الفيكس", nameFr: "Ficus", scientific: "Ficus elastica", country: "Maroc", place: "Maison", careAr: "ضوء ساطع، سقي عند الجفاف", careFr: "Lumière vive, arroser à sec" },
  { nameAr: "الدفنباخيا", nameFr: "Dieffenbachia", scientific: "Dieffenbachia seguine", country: "Maroc", place: "Maison", careAr: "ضوء غير مباشر، سامة للأطفال والحيوانات", careFr: "Lumière indirecte, toxique enfants et animaux" },
  // MAROC - RUE / JARDIN / PUBLIC
  { nameAr: "الكركديه الصيني", nameFr: "Hibiscus de Chine", scientific: "Hibiscus rosa-sinensis", country: "Maroc", place: "Rue / Jardin", careAr: "شمس كاملة، سقي منتظم، راقب المن", careFr: "Plein soleil, arrosage régulier, surveiller pucerons" },
  { nameAr: "البوغنفيليا", nameFr: "Bougainvillier", scientific: "Bougainvillea spectabilis", country: "Maroc", place: "Rue", careAr: "شمس قوية، ماء قليل", careFr: "Fort soleil, peu d'eau" },
  { nameAr: "الجيرانيوم", nameFr: "Géranium", scientific: "Pelargonium zonale", country: "Maroc", place: "Rue / Balcon", careAr: "شمس، سقي منتظم، إزالة الأوراق الميتة", careFr: "Soleil, arrosage régulier, retirer feuilles mortes" },
  { nameAr: "الدفلة", nameFr: "Laurier-rose", scientific: "Nerium oleander", country: "Maroc", place: "Rue / Public", careAr: "شمس، سامة جدا، لا تأكل أوراقها", careFr: "Soleil, très toxique, ne pas manger" },
  { nameAr: "الياسمين", nameFr: "Jasmin", scientific: "Jasminum officinale", country: "Maroc", place: "Jardin", careAr: "شمس، سقي منتظم، رائحة قوية", careFr: "Soleil, arrosage régulier, parfum fort" },
  { nameAr: "الورد البلدي", nameFr: "Rose de Damas", scientific: "Rosa damascena", country: "Maroc", place: "Jardin", careAr: "شمس، تقليم، مراقبة المن والفطريات", careFr: "Soleil, taille, surveiller pucerons et champignons" },
  { nameAr: "ورد أحمر", nameFr: "Rose Rouge", scientific: "Rosa hybrida", country: "Maroc", place: "Jardin", careAr: "شمس 6 ساعات، سقي في الجذر", careFr: "6h soleil, arroser à la racine" },
  { nameAr: "ورد وردي", nameFr: "Rose Rose", scientific: "Rosa hybrida", country: "Maroc", place: "Jardin", careAr: "شمس، تربة غنية", careFr: "Soleil, sol riche" },
  { nameAr: "ورد أبيض", nameFr: "Rose Blanche", scientific: "Rosa alba", country: "Maroc", place: "Jardin", careAr: "شمس، سقي منتظم", careFr: "Soleil, arrosage régulier" },
  { nameAr: "ورد أصفر", nameFr: "Rose Jaune", scientific: "Rosa foetida", country: "Maroc", place: "Jardin", careAr: "شمس، مراقبة البياض الدقيقي", careFr: "Soleil, surveiller oïdium" },
  { nameAr: "الخزامى", nameFr: "Lavande", scientific: "Lavandula angustifolia", country: "Maroc", place: "Jardin / Ferme", careAr: "شمس كاملة، تربة جافة تصرف الماء", careFr: "Plein soleil, sol sec drainant" },
  { nameAr: "الزعتر", nameFr: "Thym", scientific: "Thymus vulgaris", country: "Maroc", place: "Ferme", careAr: "شمس، ماء قليل", careFr: "Soleil, peu d'eau" },
  { nameAr: "الريحان", nameFr: "Basilic", scientific: "Ocimum basilicum", country: "Maroc", place: "Maison / Ferme", careAr: "شمس، سقي منتظم، قص القمم", careFr: "Soleil, arrosage régulier, pincer sommets" },
  { nameAr: "النعناع", nameFr: "Menthe", scientific: "Mentha spicata", country: "Maroc", place: "Ferme", careAr: "ماء كثير، ظل جزئي", careFr: "Beaucoup d'eau, mi-ombre" },
  { nameAr: "إكليل الجبل", nameFr: "Romarin", scientific: "Rosmarinus officinalis", country: "Maroc", place: "Jardin", careAr: "شمس، تربة جافة", careFr: "Soleil, sol sec" },
  { nameAr: "عباد الشمس", nameFr: "Tournesol", scientific: "Helianthus annuus", country: "Maroc", place: "Ferme", careAr: "شمس كاملة، سقي منتظم", careFr: "Plein soleil, arrosage régulier" },
  { nameAr: "الصبار", nameFr: "Cactus", scientific: "Cactaceae", country: "Maroc", place: "Rue / Maison", careAr: "شمس، ماء قليل جدا، لا تغرق الجذور", careFr: "Soleil, très peu d'eau, ne pas noyer racines" },
  { nameAr: "الأركان", nameFr: "Arganier", scientific: "Argania spinosa", country: "Maroc", place: "Public / Nature", careAr: "جفاف، شمس، شجرة مغربية أصيلة", careFr: "Sécheresse, soleil, arbre marocain" },
  // FRANCE
  { nameAr: "الهيدرانجيا", nameFr: "Hortensia", scientific: "Hydrangea macrophylla", country: "France", place: "Jardin", careAr: "ظل جزئي، ماء كثير، تربة حامضية للون الأزرق", careFr: "Mi-ombre, beaucoup d'eau, sol acide pour bleu" },
  { nameAr: "التوليب", nameFr: "Tulipe", scientific: "Tulipa gesneriana", country: "France", place: "Jardin", careAr: "شمس، برد في الشتاء، بصلة", careFr: "Soleil, froid en hiver, bulbe" },
  { nameAr: "الليلك", nameFr: "Lilas", scientific: "Syringa vulgaris", country: "France", place: "Jardin", careAr: "شمس، برد، تقليم بعد الإزهار", careFr: "Soleil, froid, taille après floraison" },
  { nameAr: "اللبلاب", nameFr: "Lierre", scientific: "Hedera helix", country: "France", place: "Rue / Mur", careAr: "ظل، سقي معتدل، يغطي الجدران", careFr: "Ombre, arrosage modéré, couvre les murs" },
  { nameAr: "اللافندر الفرنسي", nameFr: "Lavande de Provence", scientific: "Lavandula angustifolia", country: "France", place: "Ferme / Provence", careAr: "شمس، تربة جافة", careFr: "Soleil, sol sec" },
  { nameAr: "الأوركيد", nameFr: "Orchidée", scientific: "Phalaenopsis", country: "France", place: "Maison", careAr: "ضوء غير مباشر، سقي مرة في الأسبوع، لا تغرق الجذور", careFr: "Lumière indirecte, 1x/semaine, ne pas noyer" },
  { nameAr: "النرجس", nameFr: "Jonquille", scientific: "Narcissus pseudonarcissus", country: "France", place: "Jardin", careAr: "شمس، برد، بصلة", careFr: "Soleil, froid, bulbe" },
  { nameAr: "الكاميليا", nameFr: "Camélia", scientific: "Camellia japonica", country: "France", place: "Jardin", careAr: "ظل جزئي، تربة حامضية، ماء منتظم", careFr: "Mi-ombre, sol acide, eau régulière" },
  { nameAr: "الماغنوليا", nameFr: "Magnolia", scientific: "Magnolia grandiflora", country: "France", place: "Public / Jardin", careAr: "شمس، تربة غنية", careFr: "Soleil, sol riche" },
  { nameAr: "الغاردينيا", nameFr: "Gardénia", scientific: "Gardenia jasminoides", country: "France", place: "Maison", careAr: "ضوء، رطوبة، تربة حامضية", careFr: "Lumière, humidité, sol acide" },
  { nameAr: "البيغونيا", nameFr: "Bégonia", scientific: "Begonia semperflorens", country: "France", place: "Maison / Balcon", careAr: "ضوء غير مباشر، سقي معتدل", careFr: "Lumière indirecte, arrosage modéré" },
];

export default function Home() {
  const [lang, setLang] = useState<Lang>("fr");
  const [page, setPage] = useState<"apropos" | "home" | "garden">("apropos");
  const [img, setImg] = useState("");
  const [res, setRes] = useState<any>(null);
  const [load, setLoad] = useState(false);
  const [showCam, setShowCam] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [myPlants, setMyPlants] = useState<any[]>([]);
  const videoRef = useRef<any>(null);
  const streamRef = useRef<any>(null);

  useEffect(() => { try { const s = localStorage.getItem("mon-jardin-plantes"); if (s) { const arr = JSON.parse(s); if (Array.isArray(arr)) setMyPlants(arr); } } catch {} }, []);
  useEffect(() => { try { localStorage.setItem("mon-jardin-plantes", JSON.stringify(myPlants)); } catch {} }, [myPlants]);

  // ---------- TRADUCTION 100% ----------
  const T = lang === "ar" ? {
    title: "طبيب النباتات", sub: "صور نبتتك و خلي AI يشخصها ليك", cam: "افتح الكاميرا", gal: "من المعرض", take: "التقط الصورة",
    analyse: "حلل نبتتي بـ AI", analysing: "AI كيحلل... دقيقة وحدة", health: "الصحة", disease: "المرض", watering: "السقي", light: "الضوء", soil: "التربة", treat: "العلاج",
    gardenTitle: "حديقتي", gardenSub: "غير النباتات لي حللتيها - محفوظة 100%", emptyGarden: "حديقتك خاوية. صور شي نبتة و حللها.",
    about: "حول التطبيق", diagnostic: "التشخيص", myGarden: "حديقتي", scan: "امسح للدخول", growth: "النمو", delete: "حذف",
    unknownPlant: "لم أتعرف على هذه النبتة", retryPhoto: "صورها من قريب في ضوء النهار و عاود",
    genericDisease: "أوراق سليمة بشكل عام، راقب السقي و الضوء", genericWatering: "اسق عند جفاف سطح التربة، لا تغرق الجذور",
    genericLight: "ضوء ساطع غير مباشر، تجنب الشمس الحارقة وقت الظهر", genericSoil: "تربة غنية تصرف الماء جيدا",
    genericTreat: "نظف الأوراق بالماء، راقبها 3 أيام، و إذا ظهرت حشرات رش ماء + صابون بلدي",
    langBtn: "Français", error: "وقع مشكل صغير، ها هو التشخيص العام، عاود صورها بوضوح أكثر"
  } : {
    title: "Plante Doctor", sub: "Prends ta plante en photo, le vrai AI la diagnostique", cam: "Ouvrir Camera", gal: "Galerie", take: "Prendre photo",
    analyse: "Analyser avec AI", analysing: "AI analyse... une seconde", health: "Santé", disease: "Maladie", watering: "Arrosage", light: "Lumière", soil: "Sol", treat: "Traitement",
    gardenTitle: "Mon jardin", gardenSub: "Uniquement les plantes que TU as analysées - sauvegardées 100%", emptyGarden: "Ton jardin est vide. Prends une plante en photo et analyse-la.",
    about: "A propos", diagnostic: "Diagnostic", myGarden: "Mon jardin", scan: "Scannez pour entrer", growth: "Croissance", delete: "Supprimer",
    unknownPlant: "Je ne reconnais pas cette plante", retryPhoto: "Prends-la de près en lumière du jour et réessaie",
    genericDisease: "Feuilles globalement saines, surveille arrosage et lumière", genericWatering: "Arrose quand la surface est sèche, ne noie pas les racines",
    genericLight: "Lumière vive indirecte, évite le soleil brûlant de midi", genericSoil: "Terreau riche et bien drainant",
    genericTreat: "Nettoie les feuilles à l'eau, observe 3 jours, si insectes : eau + savon noir",
    langBtn: "العربية", error: "Petit problème, voici le diagnostic général, reprends-la plus nette"
  };

  const openCam = async () => { try { setShowCam(true); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); streamRef.current = s; setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = s; }, 300); } catch { alert(lang === "ar" ? "سمح للكاميرا" : "Autorise la camera"); setShowCam(false); } };
  const takePhoto = () => { const c = document.createElement("canvas"); c.width = videoRef.current.videoWidth; c.height = videoRef.current.videoHeight; c.getContext("2d")?.drawImage(videoRef.current, 0, 0); setImg(c.toDataURL("image/jpeg", 0.85)); streamRef.current?.getTracks().forEach((t: any) => t.stop()); setShowCam(false); };
  const onFile = (e: any) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { setImg(r.result as string); setShowCam(false); }; r.readAsDataURL(f); e.target.value = ""; };

  // ---------- AI - RAPIDE + JAMAIS VIDE + JAMAIS FAUX NOM ----------
  const callAI = async (model: string, base64: string, prompt: string, key: string) => {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 12000); // 12s max, jamais bloqué
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: base64 } }] }], generationConfig: { temperature: 0, maxOutputTokens: 900 } }) });
      return await r.json();
    } finally { clearTimeout(timeout); }
  };

  const buildPrompt = (l: Lang) => l === "ar"
    ? `أنت طبيب نباتات خبير في نباتات المغرب وفرنسا (زينة فقط، منازل، شوارع، حدائق، مزارع، أماكن عامة).
قاعدة صارمة للاسم: إذا كنت متأكدا 90% فأكثر من اسم النبتة الحقيقي العلمي، اكتبه. إذا كنت أقل من 90% أو لا تعرفها، اترك name="" و scientific="" فارغين تماما. لا تخمن أبدا. لا تكتب "غير معروف".
قاعدة التشخيص: يجب أن تجيب دائما. لا تترك أي حقل فارغا أبدا.
أرجع فقط JSON بهذا الشكل: {"name":"","scientific":"","health":80,"disease":"","watering":"","light":"","soil":"","treatment":"","confidence":0.95}
حلل: المرض الدقيق (من، بياض دقيقي، فطريات، نقص حديد، عفن، عطش)، السقي بالمقادير، الضوء، التربة، العلاج بالمقادير.`
    : `Tu es botaniste expert plantes Maroc + France (ornementales uniquement: maison, rue, jardin, ferme, lieux publics).
REGLE STRICTE NOM: Si tu es sûr à 90% ou plus du vrai nom scientifique, écris-le. Si moins de 90% ou tu ne connais pas, laisse name="" et scientific="" TOTALEMENT VIDES. Ne devine JAMAIS. Ne dis jamais "inconnu".
REGLE DIAGNOSTIC: Tu dois TOUJOURS répondre. Ne laisse JAMAIS un champ vide.
Retourne UNIQUEMENT JSON: {"name":"","scientific":"","health":80,"disease":"","watering":"","light":"","soil":"","treatment":"","confidence":0.95}
Analyse: maladie précise (pucerons, oïdium, champignons, carence fer, pourriture, soif), arrosage avec doses, lumière, sol, traitement avec doses.`;

  const fallbackResult = (l: Lang) => ({
    name: "", scientific: "", health: 80,
    disease: l === "ar" ? T.genericDisease : T.genericDisease,
    watering: T.genericWatering, light: T.genericLight, soil: T.genericSoil, treatment: T.genericTreat, confidence: 0,
    isFallback: true,
  });

  const analyseAI = async (image: string, l: Lang) => {
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    // Même sans clé, on répond toujours (fallback) - jamais bloqué
    if (!key) return fallbackResult(l);
    const base64 = image.split(",")[1];
    const prompt = buildPrompt(l);
    // Modèle le plus rapide d'abord
    for (const model of ["gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-1.5-flash"]) {
      try {
        const j = await callAI(model, base64, prompt, key);
        if (j?.error) continue;
        let txt = j.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (!txt) continue;
        const s = txt.indexOf("{"); const e = txt.lastIndexOf("}") + 1;
        if (s === -1 || e === 0) continue;
        const parsed = JSON.parse(txt.slice(s, e));
        // SECURITE NOM: si confiance < 0.9 => silence total
        if ((parsed.confidence ?? 1) < 0.9) { parsed.name = ""; parsed.scientific = ""; }
        // SECURITE CHAMPS VIDES: jamais vide
        if (!parsed.disease) parsed.disease = T.genericDisease;
        if (!parsed.watering) parsed.watering = T.genericWatering;
        if (!parsed.light) parsed.light = T.genericLight;
        if (!parsed.soil) parsed.soil = T.genericSoil;
        if (!parsed.treatment) parsed.treatment = T.genericTreat;
        if (!parsed.health) parsed.health = 80;
        // Enrichir depuis base locale si nom connu
        const found = PLANTS_DB.find(p => p.scientific.toLowerCase() === String(parsed.scientific || "").toLowerCase());
        if (found) { parsed.localCare = l === "ar" ? found.careAr : found.careFr; }
        setErrMsg("");
        return parsed;
      } catch { continue; }
    }
    // Fallback garanti: on répond toujours
    setErrMsg(T.error);
    return fallbackResult(l);
  };

  // Quand on change de langue, on traduit aussi le résultat déjà affiché
  const translateResult = async (newLang: Lang) => {
    if (!res) return;
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!key) { // traduction locale simple: on garde les champs génériques déjà traduits
      setRes({ ...res, disease: newLang === "ar" ? T.genericDisease : T.genericDisease, watering: newLang === "ar" ? "اسق عند جفاف سطح التربة" : "Arrose quand la surface est sèche", light: newLang === "ar" ? "ضوء ساطع غير مباشر" : "Lumière vive indirecte", soil: newLang === "ar" ? "تربة غنية تصرف الماء" : "Terreau riche drainant", treatment: newLang === "ar" ? "نظف الأوراق بالماء" : "Nettoie les feuilles à l'eau" });
      return;
    }
    try {
      const prompt = newLang === "ar" ? `ترجم هذا JSON كاملا إلى العربية الدارجة المغربية، حافظ على نفس المفاتيح، أرجع JSON فقط: ${JSON.stringify(res)}` : `Traduis ce JSON entièrement en français, garde les mêmes clés, retourne uniquement JSON: ${JSON.stringify(res)}`;
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0, maxOutputTokens: 900 } }) });
      const j = await r.json(); const txt = j.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const s = txt.indexOf("{"); const e = txt.lastIndexOf("}") + 1;
      if (s !== -1 && e > 0) setRes(JSON.parse(txt.slice(s, e)));
    } catch {}
  };

  const switchLang = async (newLang: Lang) => { setLang(newLang); if (res) await translateResult(newLang); };

  const analyse = async () => {
    if (!img) return; setLoad(true); setRes(null); setErrMsg("");
    const ai = await analyseAI(img, lang);
    // Toujours un résultat
    if (ai) {
      setRes(ai);
      const displayName = ai.scientific ? `${ai.name ? ai.name + " (" + ai.scientific + ")" : ai.scientific}` : (ai.name || "");
      const newPlant = { name: displayName || (lang === "ar" ? T.unknownPlant : T.unknownPlant), img: img, water: ai.watering, growth: ai.health };
      setMyPlants((prev) => [newPlant, ...prev]);
    }
    setLoad(false);
  };

  const removePlant = (idx: number) => { setMyPlants((prev) => prev.filter((_, i) => i !== idx)); };

  return (
    <main dir={lang === "ar" ? "rtl" : "ltr"} style={{ maxWidth: 680, margin: "auto", padding: 16, paddingBottom: 90, fontFamily: "sans-serif", minHeight: "100vh", backgroundImage: "url(/background.jpg)", backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: "900", fontSize: 22, color: "#0F3D2E" }}>Plante Doctor AI</span>
        <button onClick={() => switchLang(lang === "ar" ? "fr" : "ar")} style={{ padding: "6px 10px", border: "none", background: "#fff", borderRadius: 20, fontWeight: "bold", fontSize: 13, color: "#0F3D2E", cursor: "pointer" }}>{T.langBtn}</button>
      </div>
      {page === "apropos" && (
        <div>
          <div style={{ textAlign: "center", marginTop: 10 }}><img src="/exposition.jpg" alt="Exposition" style={{ width: "100%", borderRadius: 18, border: "1px solid #eeeeee" }} /></div>
          <div style={{ height: 12 }}></div>
          <div style={{ textAlign: "center", background: "rgba(255,249,232,0.88)", padding: 16, borderRadius: 18, border: "1px solid #eeeeee" }}>
            <p style={{ fontWeight: "bold", margin: "0 0 8px 0" }}>{T.scan}</p>
            <img src="/qr-plante-doctor.png" alt="QR Code" style={{ width: 180, height: 180, borderRadius: 12 }} />
            <p style={{ fontSize: 12, color: "#666", margin: "8px 0 0 0" }}>plante-doctor-ai.vercel.app</p>
          </div>
        </div>
      )}
      {page === "home" && (
        <div>
          <div style={{ padding: 22, borderRadius: 22, textAlign: "center", marginTop: 10, background: "rgba(255,249,232,0.85)", color: "#0F3D2E", border: "1px solid #E8DCC8" }}>
            <div style={{ fontSize: 52, background: "#fff", width: 84, height: 84, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "auto" }}>📷</div>
            <h1 style={{ margin: "10px 0 5px 0", fontSize: 28 }}>{T.title} AI</h1>
            <p style={{ margin: 0, fontSize: 14 }}>{T.sub}</p>
          </div>
          <div style={{ background: "rgba(255,249,232,0.88)", padding: 14, borderRadius: 18, marginTop: 12 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={openCam} style={{ flex: 1, padding: 11, background: "#E86A33", color: "#fff", border: 0, borderRadius: 12, fontWeight: "bold" }}>📷 {T.cam}</button>
              <label style={{ flex: 1, padding: 11, background: "#0F3D2E", color: "#fff", borderRadius: 12, fontWeight: "bold", textAlign: "center" }}>{T.gal}<input type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} /></label>
            </div>
            {showCam && (<div style={{ marginTop: 12 }}><video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", borderRadius: 14, background: "#000" }} /><button onClick={takePhoto} style={{ width: "100%", padding: 11, background: "#14532d", color: "#fff", border: 0, borderRadius: 10, marginTop: 8, fontWeight: "bold" }}>{T.take}</button></div>)}
            {img && !showCam && (<div style={{ marginTop: 12 }}><img src={img} style={{ width: "100%", borderRadius: 14, maxHeight: 340, objectFit: "cover", border: "3px solid #22c55e" }} /><button onClick={analyse} disabled={load} style={{ width: "100%", padding: 13, background: load ? "#999" : "#E86A33", color: "#fff", border: 0, borderRadius: 12, marginTop: 8, fontWeight: "bold" }}>{load ? T.analysing : T.analyse}</button></div>)}
            {errMsg && (<div style={{ background: "#FEF3C7", color: "#92400E", padding: 12, borderRadius: 12, marginTop: 10 }}>{errMsg}</div>)}
          </div>
          {res && (<div style={{ background: "rgba(255,249,232,0.88)", padding: 16, borderRadius: 18, marginTop: 12, border: "1px solid #eeeeee" }}>
            {(res.name || res.scientific) ? (<><h2 style={{ margin: "2px 0" }}>{res.name}</h2><p style={{ color: "#666", fontSize: 12 }}>{res.scientific}</p></>) : (<p style={{ fontWeight: "bold", color: "#92400E" }}>{T.unknownPlant} - {T.retryPhoto}</p>)}
            <p><b>{T.health}:</b> {res.health}% - {res.disease}</p>
            <p>💧 <b>{T.watering}:</b> {res.watering}</p>
            <p>☀️ <b>{T.light}:</b> {res.light}</p>
            <p>🌍 <b>{T.soil}:</b> {res.soil}</p>
            <p>💊 <b>{T.treat}:</b> {res.treatment}</p>
            {res.localCare && (<p style={{ background: "#E8F5E9", padding: 10, borderRadius: 10 }}>🌿 {res.localCare}</p>)}
          </div>)}
        </div>
      )}
      {page === "garden" && (
        <div>
          <div style={{ padding: 22, borderRadius: 22, textAlign: "center", marginTop: 10, background: "#0F3D2E", color: "#fff" }}><h1 style={{ margin: 0 }}>{T.gardenTitle}</h1><p style={{ margin: 0 }}>{T.gardenSub}</p><p style={{ margin: "10px 0 0 0" }}>{myPlants.length} plantes - 100%</p></div>
          <div style={{ marginTop: 12 }}>
            {myPlants.length === 0 && (<div style={{ background: "#fff", padding: 20, borderRadius: 18, textAlign: "center", color: "#666" }}>{T.emptyGarden}</div>)}
            {myPlants.map((p: any, i: number) => (
              <div key={i} style={{ background: "#fff", padding: 12, borderRadius: 18, marginBottom: 10, display: "flex", gap: 12, alignItems: "center", border: "1px solid #eeeeee" }}>
                <img src={p.img} alt={p.name} style={{ width: 85, height: 85, borderRadius: 14, objectFit: "cover" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b style={{ fontSize: 15, color: "#0F3D2E" }}>{p.name}</b><button onClick={() => removePlant(i)} style={{ background: "#FEE2E2", border: "none", borderRadius: 8, width: 30, height: 30, cursor: "pointer" }}>🗑️</button></div>
                  <p style={{ margin: "6px 0", fontSize: 13, color: "#1D4ED8", fontWeight: "bold" }}>💧 {p.water}</p>
                  <p style={{ margin: "2px 0", fontSize: 12, color: "#666" }}>{T.growth} - {p.growth}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{ position: "fixed", bottom: 8, left: 10, right: 10, zIndex: 80, background: "rgba(255,249,232,0.88)", padding: "8px", display: "flex", gap: 8, borderRadius: 18, border: "1px solid #E8DCC8", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
        <button onClick={() => setPage("apropos")} style={{ flex: 1, padding: "10px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "apropos" ? "#0F3D2E" : "rgba(255,255,255,0.85)", color: page === "apropos" ? "#fff" : "#0F3D2E", fontWeight: "bold", fontSize: 14 }}>{T.about}</button>
        <button onClick={() => setPage("home")} style={{ flex: 1, padding: "8px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "home" ? "#0F3D2E" : "rgba(255,255,255,0.85)", color: page === "home" ? "#fff" : "#0F3D2E", fontWeight: "bold", fontSize: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}><span>🩺</span><span>{T.diagnostic}</span></button>
        <button onClick={() => setPage("garden")} style={{ flex: 1, padding: "8px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "garden" ? "#0F3D2E" : "rgba(255,255,255,0.85)", color: page === "garden" ? "#fff" : "#0F3D2E", fontWeight: "bold", fontSize: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}><span>🌿</span><span>{T.myGarden}</span></button>
      </div>
    </main>
  );
}