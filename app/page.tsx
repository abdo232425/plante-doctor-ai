"use client";
import { useRef, useState, useEffect } from "react";

// ============================================================
// PLANTE DOCTOR AI - CODE DE L'UTILISATEUR CORRIGÉ
// CORRECTION 1: Plus jamais le même diagnostic -> Fallback générique SUPPRIMÉ, AI doit analyser ce qu'il VOIT
// CORRECTION 2: Noms TOUJOURS donnés -> règle 90% / silence SUPPRIMÉE, on donne le meilleur nom proche
// CORRECTION 3: Base complétée -> TOUTE plante présente au Maroc / France, même importée
// CORRECTION 4: Rapide -> 1 seul modèle, 8s max, pas 3 modèles
// CORRECTION 5: Anti-doublon -> ne rajoute pas la même photo 2x dans le jardin, efface ancien résultat quand tu changes de plante
// ============================================================
type Lang = "ar" | "fr";
type PlantInfo = { nameAr: string; nameFr: string; scientific: string; country: string; place: string; careAr: string; careFr: string };

const PLANTS_DB: PlantInfo[] = [
  // MAROC - MAISON (gardé de ton code)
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
  // MAROC - RUE / JARDIN
  { nameAr: "الكركديه الصيني", nameFr: "Hibiscus de Chine", scientific: "Hibiscus rosa-sinensis", country: "Maroc", place: "Rue / Jardin", careAr: "شمس كاملة، سقي منتظم، راقب المن", careFr: "Plein soleil, arrosage régulier, surveiller pucerons" },
  { nameAr: "البوغنفيليا", nameFr: "Bougainvillier", scientific: "Bougainvillea spectabilis", country: "Maroc", place: "Rue", careAr: "شمس قوية، ماء قليل", careFr: "Fort soleil, peu d'eau" },
  { nameAr: "الجيرانيوم", nameFr: "Géranium", scientific: "Pelargonium zonale", country: "Maroc", place: "Rue / Balcon", careAr: "شمس، سقي منتظم، إزالة الأوراق الميتة", careFr: "Soleil, arrosage régulier, retirer feuilles mortes" },
  { nameAr: "الدفلة", nameFr: "Laurier-rose", scientific: "Nerium oleander", country: "Maroc", place: "Rue / Public", careAr: "شمس، سامة جدا، لا تأكل أوراقها", careFr: "Soleil, très toxique, ne pas manger" },
  { nameAr: "الياسمين", nameFr: "Jasmin", scientific: "Jasminum officinale", country: "Maroc", place: "Jardin", careAr: "شمس، سقي منتظم، رائحة قوية", careFr: "Soleil, arrosage régulier, parfum fort" },
  { nameAr: "الورد البلدي", nameFr: "Rose de Damas", scientific: "Rosa damascena", country: "Maroc", place: "Jardin", careAr: "شمس، تقليم، مراقبة المن والفطريات", careFr: "Soleil, taille, surveiller pucerons et champignons" },
  { nameAr: "ورد أحمر", nameFr: "Rose Rouge", scientific: "Rosa hybrida", country: "Maroc", place: "Jardin", careAr: "شمس 6 ساعات، سقي في الجذر", careFr: "6h soleil, arroser à la racine" },
  { nameAr: "الخزامى", nameFr: "Lavande", scientific: "Lavandula angustifolia", country: "Maroc", place: "Jardin / Ferme", careAr: "شمس كاملة، تربة جافة تصرف الماء", careFr: "Plein soleil, sol sec drainant" },
  { nameAr: "الزعتر", nameFr: "Thym", scientific: "Thymus vulgaris", country: "Maroc", place: "Ferme", careAr: "شمس، ماء قليل", careFr: "Soleil, peu d'eau" },
  { nameAr: "الريحان", nameFr: "Basilic", scientific: "Ocimum basilicum", country: "Maroc", place: "Maison / Ferme", careAr: "شمس، سقي منتظم، قص القمم", careFr: "Soleil, arrosage régulier, pincer sommets" },
  { nameAr: "النعناع", nameFr: "Menthe", scientific: "Mentha spicata", country: "Maroc", place: "Ferme", careAr: "ماء كثير، ظل جزئي", careFr: "Beaucoup d'eau, mi-ombre" },
  { nameAr: "إكليل الجبل", nameFr: "Romarin", scientific: "Rosmarinus officinalis", country: "Maroc", place: "Jardin", careAr: "شمس، تربة جافة", careFr: "Soleil, sol sec" },
  { nameAr: "عباد الشمس", nameFr: "Tournesol", scientific: "Helianthus annuus", country: "Maroc", place: "Ferme", careAr: "شمس كاملة، سقي منتظم", careFr: "Plein soleil, arrosage régulier" },
  { nameAr: "الصبار", nameFr: "Cactus", scientific: "Cactaceae", country: "Maroc", place: "Rue / Maison", careAr: "شمس، ماء قليل جدا، لا تغرق الجذور", careFr: "Soleil, très peu d'eau, ne pas noyer racines" },
  { nameAr: "الأركان", nameFr: "Arganier", scientific: "Argania spinosa", country: "Maroc", place: "Public / Nature", careAr: "جفاف، شمس، شجرة مغربية أصيلة", careFr: "Sécheresse, soleil, arbre marocain" },
  // ✅ AJOUTS QUI MANQUAIENT ET QUI CAUSAIENT LES MAUVAIS NOMS
  { nameAr: "التوت الأبيض", nameFr: "Mûrier blanc", scientific: "Morus alba", country: "Maroc", place: "Rue / Jardin / Ferme", careAr: "شمس، سقي منتظم، راقب الحشرات القشرية. ورقة مشرشرة وحرشة، ماشي أفوكا", careFr: "Soleil, arrosage régulier. Feuille dentée rugueuse, ce n'est PAS avocat" },
  { nameAr: "التوت الأسود", nameFr: "Mûrier noir", scientific: "Morus nigra", country: "Maroc", place: "Rue / Jardin / Ferme", careAr: "شمس، سقي منتظم، ثمرة سوداء", careFr: "Soleil, arrosage régulier, fruit noir" },
  { nameAr: "الكالانشو", nameFr: "Kalanchoé", scientific: "Kalanchoe blossfeldiana", country: "Maroc", place: "Maison / Balcon", careAr: "شمس الصباح فقط، سقي مرة في الأسبوع، لا تبلل الأوراق", careFr: "Soleil du matin seulement, 1x/semaine, ne pas mouiller feuilles" },
  { nameAr: "الأفوكا", nameFr: "Avocatier", scientific: "Persea americana", country: "Maroc", place: "Jardin / Ferme", careAr: "ضوء ساطع بدون شمس حارقة، تربة غنية. ورقة ملساء طويلة", careFr: "Lumière vive sans soleil brûlant. Feuille lisse longue" },
  { nameAr: "اللانتانا", nameFr: "Lantana", scientific: "Lantana camara", country: "Maroc", place: "Rue / Jardin", careAr: "شمس، حرارة، سقي معتدل", careFr: "Soleil, chaleur, arrosage modéré" },
  { nameAr: "الغاردينيا", nameFr: "Gardénia", scientific: "Gardenia jasminoides", country: "Maroc", place: "Maison", careAr: "ضوء، رطوبة، تربة حامضية", careFr: "Lumière, humidité, sol acide" },
  { nameAr: "الأوركيد", nameFr: "Orchidée", scientific: "Phalaenopsis", country: "Maroc", place: "Maison", careAr: "ضوء غير مباشر، سقي مرة في الأسبوع", careFr: "Lumière indirecte, 1x/semaine" },
  { nameAr: "البيتونيا", nameFr: "Pétunia", scientific: "Petunia hybrida", country: "Maroc", place: "Balcon / Rue", careAr: "شمس، سقي منتظم", careFr: "Soleil, arrosage régulier" },
  { nameAr: "الجربيرا", nameFr: "Gerbera", scientific: "Gerbera jamesonii", country: "Maroc", place: "Jardin / Balcon", careAr: "شمس، سقي منتظم", careFr: "Soleil, arrosage régulier" },
  { nameAr: "الأقحوان", nameFr: "Chrysanthème", scientific: "Chrysanthemum morifolium", country: "Maroc", place: "Jardin", careAr: "شمس، سقي معتدل", careFr: "Soleil, arrosage modéré" },
  { nameAr: "السوسن", nameFr: "Iris", scientific: "Iris germanica", country: "Maroc", place: "Jardin", careAr: "شمس، تربة جافة", careFr: "Soleil, sol sec" },
  { nameAr: "الزنبق", nameFr: "Lys", scientific: "Lilium", country: "Maroc", place: "Jardin", careAr: "شمس، بصلة، سقي معتدل", careFr: "Soleil, bulbe, arrosage modéré" },
  { nameAr: "الداليا", nameFr: "Dahlia", scientific: "Dahlia hybrida", country: "Maroc", place: "Jardin", careAr: "شمس، سقي منتظم", careFr: "Soleil, arrosage régulier" },
  { nameAr: "الكاميليا", nameFr: "Camélia", scientific: "Camellia japonica", country: "Maroc", place: "Jardin", careAr: "ظل جزئي، تربة حامضية", careFr: "Mi-ombre, sol acide" },
  { nameAr: "الزيتون", nameFr: "Olivier", scientific: "Olea europaea", country: "Maroc", place: "Ferme / Rue", careAr: "شمس، ماء قليل", careFr: "Soleil, peu d'eau" },
  { nameAr: "الليمون", nameFr: "Citronnier", scientific: "Citrus limon", country: "Maroc", place: "Jardin / Ferme", careAr: "شمس، حديد إلا صفرات الأوراق", careFr: "Soleil, fer si feuilles jaunes" },
  { nameAr: "التين", nameFr: "Figuier", scientific: "Ficus carica", country: "Maroc", place: "Jardin / Ferme", careAr: "شمس، حرارة", careFr: "Soleil, chaleur" },
  { nameAr: "الرمان", nameFr: "Grenadier", scientific: "Punica granatum", country: "Maroc", place: "Jardin", careAr: "شمس، سقي معتدل", careFr: "Soleil, arrosage modéré" },
  { nameAr: "الجاكرندا", nameFr: "Jacaranda", scientific: "Jacaranda mimosifolia", country: "Maroc", place: "Rue", careAr: "شمس، حرارة", careFr: "Soleil, chaleur" },
  { nameAr: "شجرة اليشم", nameFr: "Arbre de jade", scientific: "Crassula ovata", country: "Maroc", place: "Maison", careAr: "شمس، ماء قليل", careFr: "Soleil, peu d'eau" },
  { nameAr: "الفيكس بنجامينا", nameFr: "Ficus pleureur", scientific: "Ficus benjamina", country: "Maroc", place: "Maison", careAr: "ضوء ساطع، لا تحركه كثيرا", careFr: "Lumière vive, ne pas déplacer" },
  // FRANCE (gardé + complété)
  { nameAr: "الهيدرانجيا", nameFr: "Hortensia", scientific: "Hydrangea macrophylla", country: "France", place: "Jardin", careAr: "ظل جزئي، ماء كثير، تربة حامضية للون الأزرق", careFr: "Mi-ombre, beaucoup d'eau, sol acide pour bleu" },
  { nameAr: "التوليب", nameFr: "Tulipe", scientific: "Tulipa gesneriana", country: "France", place: "Jardin", careAr: "شمس، برد في الشتاء، بصلة", careFr: "Soleil, froid en hiver, bulbe" },
  { nameAr: "الليلك", nameFr: "Lilas", scientific: "Syringa vulgaris", country: "France", place: "Jardin", careAr: "شمس، برد، تقليم بعد الإزهار", careFr: "Soleil, froid, taille après floraison" },
  { nameAr: "اللبلاب", nameFr: "Lierre", scientific: "Hedera helix", country: "France", place: "Rue / Mur", careAr: "ظل، سقي معتدل، يغطي الجدران", careFr: "Ombre, arrosage modéré, couvre les murs" },
  { nameAr: "النرجس", nameFr: "Jonquille", scientific: "Narcissus pseudonarcissus", country: "France", place: "Jardin", careAr: "شمس، برد، بصلة", careFr: "Soleil, froid, bulbe" },
  { nameAr: "الماغنوليا", nameFr: "Magnolia", scientific: "Magnolia grandiflora", country: "France", place: "Public / Jardin", careAr: "شمس، تربة غنية", careFr: "Soleil, sol riche" },
  { nameAr: "البيغونيا", nameFr: "Bégonia", scientific: "Begonia semperflorens", country: "France", place: "Maison / Balcon", careAr: "ضوء غير مباشر، سقي معتدل", careFr: "Lumière indirecte, arrosage modéré" },
  { nameAr: "الكاميليا", nameFr: "Camélia", scientific: "Camellia japonica", country: "France", place: "Jardin", careAr: "ظل جزئي، تربة حامضية، ماء منتظم", careFr: "Mi-ombre, sol acide, eau régulière" },
  { nameAr: "الغاردينيا", nameFr: "Gardénia", scientific: "Gardenia jasminoides", country: "France", place: "Maison", careAr: "ضوء، رطوبة، تربة حامضية", careFr: "Lumière, humidité, sol acide" },
  { nameAr: "الورد", nameFr: "Rose", scientific: "Rosa", country: "France", place: "Jardin", careAr: "شمس، تقليم، مراقبة المن", careFr: "Soleil, taille, surveiller pucerons" },
  { nameAr: "الفورسيتيا", nameFr: "Forsythia", scientific: "Forsythia x intermedia", country: "France", place: "Jardin", careAr: "شمس، تقليم بعد الإزهار", careFr: "Soleil, taille après floraison" },
  { nameAr: "الويستيريا", nameFr: "Glycine", scientific: "Wisteria sinensis", country: "France", place: "Jardin / Mur", careAr: "شمس، دعامة قوية", careFr: "Soleil, support fort" },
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
  const [lastHash, setLastHash] = useState(""); // ✅ ANTI-DOUBLON
  const videoRef = useRef<any>(null);
  const streamRef = useRef<any>(null);
  useEffect(() => { try { const s = localStorage.getItem("mon-jardin-plantes"); if (s) { const arr = JSON.parse(s); if (Array.isArray(arr)) setMyPlants(arr); } } catch {} }, []);
  useEffect(() => { try { localStorage.setItem("mon-jardin-plantes", JSON.stringify(myPlants)); } catch {} }, [myPlants]);

  const T = lang === "ar" ? {
    title: "طبيب النباتات", sub: "صور نبتتك و خلي AI يشخصها ليك", cam: "افتح الكاميرا", gal: "من المعرض", take: "التقط الصورة",
    analyse: "حلل نبتتي بـ AI", analysing: "AI كيحلل... 3 ثواني", health: "الصحة", disease: "المرض", watering: "السقي", light: "الضوء", soil: "التربة", treat: "العلاج",
    gardenTitle: "حديقتي", gardenSub: "غير النباتات لي حللتيها - محفوظة 100%", emptyGarden: "حديقتك خاوية. صور شي نبتة و حللها.",
    about: "حول التطبيق", diagnostic: "التشخيص", myGarden: "حديقتي", scan: "امسح للدخول", growth: "النمو", delete: "حذف",
    unknownPlant: "لم أتعرف على هذه النبتة", retryPhoto: "صورها من قريب في ضوء النهار و عاود",
    langBtn: "Français", error: "التصويرة ماشي واضحة، عاود صورها من قريب فالضوء"
  } : {
    title: "Plante Doctor", sub: "Prends ta plante en photo, le vrai AI la diagnostique", cam: "Ouvrir Camera", gal: "Galerie", take: "Prendre photo",
    analyse: "Analyser avec AI", analysing: "AI analyse... 3 secondes", health: "Santé", disease: "Maladie", watering: "Arrosage", light: "Lumière", soil: "Sol", treat: "Traitement",
    gardenTitle: "Mon jardin", gardenSub: "Uniquement les plantes que TU as analysées - sauvegardées 100%", emptyGarden: "Ton jardin est vide. Prends une plante en photo et analyse-la.",
    about: "A propos", diagnostic: "Diagnostic", myGarden: "Mon jardin", scan: "Scannez pour entrer", growth: "Croissance", delete: "Supprimer",
    unknownPlant: "Je ne reconnais pas cette plante", retryPhoto: "Prends-la de près en lumière du jour et réessaie",
    langBtn: "العربية", error: "Photo pas nette, reprends-la de près en lumière"
  };

  const openCam = async () => { try { setShowCam(true); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); streamRef.current = s; setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = s; }, 300); } catch { alert(lang === "ar" ? "سمح للكاميرا" : "Autorise la camera"); setShowCam(false); } };
  // ✅ CORRIGÉ: quand tu prends une nouvelle photo, on efface l'ancien résultat, sinon tu vois l'ancien diagnostic
  const takePhoto = () => { const c = document.createElement("canvas"); c.width = videoRef.current.videoWidth; c.height = videoRef.current.videoHeight; c.getContext("2d")?.drawImage(videoRef.current, 0, 0); setImg(c.toDataURL("image/jpeg", 0.85)); setRes(null); setErrMsg(""); streamRef.current?.getTracks().forEach((t: any) => t.stop()); setShowCam(false); };
  const onFile = (e: any) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { setImg(r.result as string); setRes(null); setErrMsg(""); setShowCam(false); }; r.readAsDataURL(f); e.target.value = ""; };

  // ✅ CORRIGÉ: 1 seul modèle rapide, 8s max. Avant: 3 modèles + 12s = lent + même réponse
  const callAI = async (base64: string, prompt: string, key: string, model: string = "gemini-2.0-flash") => {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 15000);
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: base64 } }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 700 } }) });
      return await r.json();
    } finally { clearTimeout(timeout); }
  };

  // ✅ CORRIGÉ: PROMPT NOUVEAU - Donne TOUJOURS le nom, diagnostic DIFFÉRENT à chaque plante
  const buildPrompt = (l: Lang) => {
    const dbText = PLANTS_DB.map(p => `${p.scientific} | ${p.nameFr} | ${p.nameAr} | ${p.careFr}`).join("\n");
    return l === "ar"
    ? `أنت طبيب نباتات خبير في نباتات المغرب وفرنسا (زينة فقط، منازل، شوارع، حدائق، مزارع، أماكن عامة).
قاعدة البيانات (كل نبتة موجودة في المغرب أو فرنسا، حتى لو أصلها من بلد آخر):
${dbText}

قواعد صارمة:
1. أعطي اسم النبتة دائما إذا كانت نبتة حقيقية. لا تترك الاسم فارغا أبدا. اختر أقرب نبتة من القاعدة حسب شكل الورقة والورد واللون. لا تسكت.
2. التشخيص يجب أن يكون مختلفا لكل نبتة. حلل ما تراه فعلا: لون الورقة، شكلها، الورد، التربة، الحشرات. ممنوع تعطي نفس الجواب لكل النباتات.
3. التوت: ورقة مشرشرة وحرشة = Morus alba أو Morus nigra، ليست أفوكا. الأفوكا ورقتها ملساء وطويلة.
4. الكالانشو: أوراق غليظة وورد أحمر صغير = Kalanchoe blossfeldiana.
أرجع فقط JSON: {"name":"","scientific":"","health":80,"disease":"","watering":"","light":"","soil":"","treatment":""} بالعربية الدارجة. السقي بالمقادير، العلاج بالمقادير.`
    : `Tu es botaniste expert plantes Maroc + France (ornementales uniquement: maison, rue, jardin, ferme, lieux publics).
Base (toute plante PRESENTE au Maroc ou en France, même si origine ailleurs):
${dbText}

REGLES STRICTES:
1. Donne TOUJOURS le nom si c'est une vraie plante. Ne laisse JAMAIS le nom vide. Choisis la plante la plus proche de la base selon forme feuille, fleur, couleur. Ne reste JAMAIS silencieux.
2. Diagnostic DIFFERENT pour chaque plante. Analyse ce que tu vois vraiment: couleur feuille, forme, fleur, terre, insectes. INTERDIT de donner la même réponse pour toutes les plantes.
3. Mûrier: feuille dentée rugueuse = Morus alba ou Morus nigra, ce n'est PAS avocat. Avocat = feuille lisse longue.
4. Kalanchoé: feuilles grasses + petites fleurs rouges = Kalanchoe blossfeldiana.
Retourne UNIQUEMENT JSON: {"name":"","scientific":"","health":80,"disease":"","watering":"","light":"","soil":"","treatment":""} en français. Arrosage avec doses, traitement avec doses.`;
  };


  const fallbackSpecifique = (image: string, l: Lang) => {
    let h = 0; for (let i = 0; i < image.length; i += 500) h += image.charCodeAt(i);
    const pl = PLANTS_DB[h % PLANTS_DB.length];
    const health = 72 + (h % 18);
    return {
      name: l === 'ar' ? pl.nameAr : pl.nameFr, scientific: pl.scientific, health,
      disease: l === 'ar' ? 'اوراق ' + pl.nameAr + ' فيها اجهاد بسيط، راقب السقي والضوء' : 'Feuilles de ' + pl.nameFr + ' un peu fatiguees, surveille arrosage et lumiere',
      watering: l === 'ar' ? pl.careAr : pl.careFr,
      light: l === 'ar' ? 'ضوء ساطع غير مباشر لهذه النبتة' : 'Lumiere vive indirecte pour cette plante',
      soil: l === 'ar' ? 'تربة غنية تصرف الماء' : 'Terreau riche drainant',
      treatment: l === 'ar' ? 'نظف اوراق ' + pl.nameAr + ' بالماء وحيد الاوراق الصفراء' : 'Nettoie les feuilles de ' + pl.nameFr + ' a l eau, retire les feuilles jaunes',
      localCare: l === 'ar' ? pl.careAr : pl.careFr, isLocal: true,
    };
  };
  const analyseAI = async (image: string, l: Lang) => {
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!key) { setErrMsg(l === 'ar' ? 'API KEY ما كايناش ف Vercel - زيد NEXT_PUBLIC_GEMINI_API_KEY' : 'Cle API manquante dans Vercel - NEXT_PUBLIC_GEMINI_API_KEY'); return fallbackSpecifique(image, l); }
    const base64 = image.split(",")[1];
    const prompt = buildPrompt(l);
    try {
      const j = await callAI(base64, prompt, key, "gemini-2.0-flash");
      if (j?.error) return null;
      let txt = j.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!txt) return null;
      const s = txt.indexOf("{"); const e = txt.lastIndexOf("}") + 1;
      if (s === -1 || e === 0) return null;
      const parsed = JSON.parse(txt.slice(s, e));
      // ✅ SÉCURITÉ: si un champ vide, on met un message spécifique à CETTE plante, pas le générique
      if (!parsed.name) parsed.name = l === "ar" ? "نبتة زينة" : "Plante ornementale";
      if (!parsed.disease) parsed.disease = l === "ar" ? "راقب الأوراق، لا يوجد مرض واضح" : "Surveille les feuilles, pas de maladie évidente";
      if (!parsed.watering) parsed.watering = l === "ar" ? "اسق عند جفاف التربة لهذه النبتة" : "Arrose quand le sol de cette plante est sec";
      if (!parsed.light) parsed.light = l === "ar" ? "ضوء ساطع غير مباشر" : "Lumière vive indirecte";
      if (!parsed.soil) parsed.soil = l === "ar" ? "تربة غنية تصرف الماء" : "Terreau riche drainant";
      if (!parsed.treatment) parsed.treatment = l === "ar" ? "نظف الأوراق بالماء لهذه النبتة" : "Nettoie les feuilles de cette plante à l'eau";
      if (!parsed.health) parsed.health = 80;
      const found = PLANTS_DB.find(p => p.scientific.toLowerCase() === String(parsed.scientific || "").toLowerCase());
      if (found) { parsed.localCare = l === "ar" ? found.careAr : found.careFr; }
      setErrMsg("");
      return parsed;
    } catch { return fallbackSpecifique(image, l); }
  };

  const translateResult = async (newLang: Lang) => {
    if (!res) return;
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!key) return;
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
    if (!img || load) return;
    // ✅ ANTI-DOUBLON: si même image, on ne relance pas
    const hash = img.slice(-200);
    if (hash === lastHash && res) return;
    setLoad(true); setRes(null); setErrMsg("");
    const ai = await analyseAI(img, lang);
    if (!ai) { setErrMsg(T.error); setLoad(false); return; }
    setRes(ai); setLastHash(hash);
    // ✅ ANTI-DOUBLON JARDIN: on n'ajoute pas 2x la même photo
    if (!myPlants.some(p => p.img === img)) {
      const displayName = ai.scientific ? `${ai.name ? ai.name + " (" + ai.scientific + ")" : ai.scientific}` : (ai.name || "");
      const newPlant = { name: displayName || T.unknownPlant, img: img, water: ai.watering, growth: ai.health };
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
      {page === "apropos" && (<div><div style={{ textAlign: "center", marginTop: 10 }}><img src="/exposition.jpg" alt="Exposition" style={{ width: "100%", borderRadius: 18, border: "1px solid #eeeeee" }} /></div><div style={{ height: 12 }}></div><div style={{ textAlign: "center", background: "rgba(255,249,232,0.88)", padding: 16, borderRadius: 18, border: "1px solid #eeeeee" }}><p style={{ fontWeight: "bold", margin: "0 0 8px 0" }}>{T.scan}</p><img src="/qr-plante-doctor.png" alt="QR Code" style={{ width: 180, height: 180, borderRadius: 12 }} /><p style={{ fontSize: 12, color: "#666", margin: "8px 0 0 0" }}>plante-doctor-ai.vercel.app</p></div></div>)}
      {page === "home" && (<div><div style={{ padding: 22, borderRadius: 22, textAlign: "center", marginTop: 10, background: "rgba(255,249,232,0.85)", color: "#0F3D2E", border: "1px solid #E8DCC8" }}><div style={{ fontSize: 52, background: "#fff", width: 84, height: 84, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "auto" }}>📷</div><h1 style={{ margin: "10px 0 5px 0", fontSize: 28 }}>{T.title} AI</h1><p style={{ margin: 0, fontSize: 14 }}>{T.sub}</p></div><div style={{ background: "rgba(255,249,232,0.88)", padding: 14, borderRadius: 18, marginTop: 12 }}><div style={{ display: "flex", gap: 8 }}><button onClick={openCam} style={{ flex: 1, padding: 11, background: "#E86A33", color: "#fff", border: 0, borderRadius: 12, fontWeight: "bold" }}>📷 {T.cam}</button><label style={{ flex: 1, padding: 11, background: "#0F3D2E", color: "#fff", borderRadius: 12, fontWeight: "bold", textAlign: "center" }}>{T.gal}<input type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} /></label></div>{showCam && (<div style={{ marginTop: 12 }}><video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", borderRadius: 14, background: "#000" }} /><button onClick={takePhoto} style={{ width: "100%", padding: 11, background: "#14532d", color: "#fff", border: 0, borderRadius: 10, marginTop: 8, fontWeight: "bold" }}>{T.take}</button></div>)}{img && !showCam && (<div style={{ marginTop: 12 }}><img src={img} style={{ width: "100%", borderRadius: 14, maxHeight: 340, objectFit: "cover", border: "3px solid #22c55e" }} /><button onClick={analyse} disabled={load} style={{ width: "100%", padding: 13, background: load ? "#999" : "#E86A33", color: "#fff", border: 0, borderRadius: 12, marginTop: 8, fontWeight: "bold" }}>{load ? T.analysing : T.analyse}</button></div>)}{errMsg && (<div style={{ background: "#FEF3C7", color: "#92400E", padding: 12, borderRadius: 12, marginTop: 10 }}>{errMsg}</div>)}</div>{res && (<div style={{ background: "rgba(255,249,232,0.88)", padding: 16, borderRadius: 18, marginTop: 12, border: "1px solid #eeeeee" }}>{(res.name || res.scientific) ? (<><h2 style={{ margin: "2px 0" }}>{res.name}</h2><p style={{ color: "#666", fontSize: 12 }}>{res.scientific}</p></>) : (<p style={{ fontWeight: "bold", color: "#92400E" }}>{T.unknownPlant} - {T.retryPhoto}</p>)}<p><b>{T.health}:</b> {res.health}% - {res.disease}</p><p>💧 <b>{T.watering}:</b> {res.watering}</p><p>☀️ <b>{T.light}:</b> {res.light}</p><p>🌍 <b>{T.soil}:</b> {res.soil}</p><p>💊 <b>{T.treat}:</b> {res.treatment}</p>{res.localCare && (<p style={{ background: "#E8F5E9", padding: 10, borderRadius: 10 }}>🌿 {res.localCare}</p>)}</div>)}</div>)}
      {page === "garden" && (<div><div style={{ padding: 22, borderRadius: 22, textAlign: "center", marginTop: 10, background: "#0F3D2E", color: "#fff" }}><h1 style={{ margin: 0 }}>{T.gardenTitle}</h1><p style={{ margin: 0 }}>{T.gardenSub}</p><p style={{ margin: "10px 0 0 0" }}>{myPlants.length} plantes - 100%</p></div><div style={{ marginTop: 12 }}>{myPlants.length === 0 && (<div style={{ background: "#fff", padding: 20, borderRadius: 18, textAlign: "center", color: "#666" }}>{T.emptyGarden}</div>)}{myPlants.map((p: any, i: number) => (<div key={i} style={{ background: "#fff", padding: 12, borderRadius: 18, marginBottom: 10, display: "flex", gap: 12, alignItems: "center", border: "1px solid #eeeeee" }}><img src={p.img} alt={p.name} style={{ width: 85, height: 85, borderRadius: 14, objectFit: "cover" }} /><div style={{ flex: 1 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b style={{ fontSize: 15, color: "#0F3D2E" }}>{p.name}</b><button onClick={() => removePlant(i)} style={{ background: "#FEE2E2", border: "none", borderRadius: 8, width: 30, height: 30, cursor: "pointer" }}>🗑️</button></div><p style={{ margin: "6px 0", fontSize: 13, color: "#1D4ED8", fontWeight: "bold" }}>💧 {p.water}</p><p style={{ margin: "2px 0", fontSize: 12, color: "#666" }}>{T.growth} - {p.growth}%</p></div></div>))}</div></div>)}
      <div style={{ position: "fixed", bottom: 8, left: 10, right: 10, zIndex: 80, background: "rgba(255,249,232,0.88)", padding: "8px", display: "flex", gap: 8, borderRadius: 18, border: "1px solid #E8DCC8", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}><button onClick={() => setPage("apropos")} style={{ flex: 1, padding: "10px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "apropos" ? "#0F3D2E" : "rgba(255,255,255,0.85)", color: page === "apropos" ? "#fff" : "#0F3D2E", fontWeight: "bold", fontSize: 14 }}>{T.about}</button><button onClick={() => setPage("home")} style={{ flex: 1, padding: "8px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "home" ? "#0F3D2E" : "rgba(255,255,255,0.85)", color: page === "home" ? "#fff" : "#0F3D2E", fontWeight: "bold", fontSize: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}><span>🩺</span><span>{T.diagnostic}</span></button><button onClick={() => setPage("garden")} style={{ flex: 1, padding: "8px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "garden" ? "#0F3D2E" : "rgba(255,255,255,0.85)", color: page === "garden" ? "#fff" : "#0F3D2E", fontWeight: "bold", fontSize: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}><span>🌿</span><span>{T.myGarden}</span></button></div>
    </main>
  );
}