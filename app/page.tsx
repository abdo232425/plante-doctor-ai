"use client";
import { useRef, useState, useEffect } from "react";

const MAROC_DATA: any = {
  fraise: { name: "Fraise", nameAr: "توت", scientific: "Fragaria", disease: "Oïdium - البياض", treatment: "Soufre 80% - 5g / 1L - tous les 7 jours", watering: "2 fois / semaine", light: "Soleil", soil: "Riche", health: 85 },
  ortie: { name: "Ortie", nameAr: "حريقة", scientific: "Urtica", disease: "Pucerons - المن", treatment: "Savon noir - 10g / 1L - tous les 3 jours", watering: "1 fois / semaine", light: "Mi-ombre", soil: "Riche", health: 80 },
  menthe: { name: "Menthe", nameAr: "نعناع", scientific: "Mentha", disease: "Rouille - الصدأ", treatment: "Cuivre - 3g / 1L - 1 fois / semaine", watering: "3 fois / semaine", light: "Soleil", soil: "Frais", health: 88 },
  olivier: { name: "Olivier", nameAr: "زيتون", scientific: "Olea europaea", disease: "Oeil de paon - عين الطاووس", treatment: "Bouillie Bordelaise - 10g / 1L - tous les 15 jours", watering: "1 fois / semaine", light: "Soleil", soil: "Calcaire", health: 82 },
  romarin: { name: "Romarin", nameAr: "أزير", scientific: "Rosmarinus", disease: "Pourriture - التعفن", treatment: "Cuivre - 3g / 1L - 1 fois / semaine", watering: "1 fois / 10 jours", light: "Soleil", soil: "Sec", health: 90 },
  thym: { name: "Thym", nameAr: "زعتر", scientific: "Thymus", disease: "Pucerons - المن", treatment: "Huile de Neem - 5ml / 1L - tous les 7 jours", watering: "1 fois / semaine", light: "Soleil", soil: "Sec", health: 87 },
  citron: { name: "Citronnier", nameAr: "ليمون", scientific: "Citrus limon", disease: "Mineuse - حافرة الأوراق", treatment: "Huile de Neem - 5ml / 1L - tous les 7 jours", watering: "2 fois / semaine", light: "Soleil", soil: "Riche", health: 84 },
  figuier: { name: "Figuier", nameAr: "كرموس", scientific: "Ficus carica", disease: "Mosaïque - الفسيفساء", treatment: "Bouillie Bordelaise - 10g / 1L - tous les 15 jours", watering: "1 fois / semaine", light: "Soleil", soil: "Riche", health: 83 },
  rose: { name: "Rosier", nameAr: "ورد", scientific: "Rosa", disease: "Taches noires - البقع السوداء", treatment: "Soufre 80% - 5g / 1L - tous les 7 jours", watering: "2 fois / semaine", light: "Soleil", soil: "Riche", health: 86 },
  cactus: { name: "Cactus", nameAr: "صبار", scientific: "Cactaceae", disease: "Cochenilles - القشريات", treatment: "Savon noir - 10g / 1L - tous les 3 jours", watering: "1 fois / 15 jours", light: "Soleil", soil: "Sableux", health: 92 },
};

export default function Home() {
  const [lang, setLang] = useState<"ar"|"fr">("fr");
  const [page, setPage] = useState<"home"|"garden">("home");
  const [img, setImg] = useState("");
  const [res, setRes] = useState<any>(null);
  const [load, setLoad] = useState(false);
  const [showCam, setShowCam] = useState(false);
  const [showTeam, setShowTeam] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [myPlants, setMyPlants] = useState<any[]>([]);
  const videoRef = useRef<any>(null);
  const streamRef = useRef<any>(null);
  const loadedRef = useRef(false);

  // Jardin - garde 48h
  useEffect(() => { try { const s = localStorage.getItem("mon-jardin-plantes"); if (s) { const arr = JSON.parse(s); if (Array.isArray(arr)) { const now = Date.now(); const valid = arr.filter((pl: any) => { if (!pl.savedAt) return true; return (now - pl.savedAt) < 48*60*60*1000; }); setMyPlants(valid); } } } catch {} loadedRef.current = true; }, []);
  useEffect(() => { if (!loadedRef.current) return; try { localStorage.setItem("mon-jardin-plantes", JSON.stringify(myPlants)); } catch {} }, [myPlants]);
  const removePlant = (idx: number) => { setMyPlants((prev) => { const next = prev.filter((_, i) => i !== idx); try { localStorage.setItem("mon-jardin-plantes", JSON.stringify(next)); } catch {} return next; }); };

  const T: any = lang === "fr" ? {
    title: "AI Doctor", sub: "Prenez une photo de votre plante", cam: "📷 Caméra", gal: "🖼️ Galerie", analyse: "🔍 Analyser", analysing: "Analyse...", gardenTitle: "Mon jardin", gardenSub: "Vos plantes analysées", gardenBadge1: "Mes plantes", health: "Santé", watering: "Arrosage", light: "Lumière", soil: "Sol", treat: "Traitement", team: "Notre équipe", close: "Fermer", noPlant: "Aucune plante pour le moment. Analysez une plante, elle apparaîtra ici.", saved: "Ajoutée automatiquement à Mon jardin", photo: "Votre photo", expotitle: "Exposition Mondiale", school: "Lycée Abdellah Ben Yassine - Inzegane",
  } : {
    title: "AI Doctor", sub: "صور النبتة ديالك", cam: "📷 كاميرا", gal: "🖼️ تصاور", analyse: "🔍 حلل", analysing: "كايتحلل...", gardenTitle: "حديقتي", gardenSub: "النباتات لي حللتي", gardenBadge1: "نباتاتي", health: "الصحة", watering: "السقي", light: "الضو", soil: "التربة", treat: "الدواء", team: "الفريق ديالنا", close: "سد", noPlant: "باقي ما كاين والو. حلل شي نبتة و غادي تبان هنا.", saved: "تحطات بوحدها فـ حديقتي", photo: "تصويرتك", expotitle: "المعرض العالمي", school: "ثانوية عبد الله بن ياسين - إنزكان",
  };

  const callAI = async (model: string, base64: string, prompt: string, key: string) => {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: "image/jpeg", data: base64 } }] }] }) });
    if (!r.ok) throw new Error("model_fail");
    const j = await r.json();
    const txt = j?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") || "";
    const m = txt.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("no_json");
    return JSON.parse(m[0]);
  };

  const analyseAI = async (image: string) => {
    // ETAPE 1 - D'ABORD LE DICTIONNAIRE QUI EST CHEZ LUI
    // Si trouve dans le dictionnaire, retourne dictionnaire et s'arrete ici
    // ETAPE 2 - SINON LES 3 VERSIONS : 3.5-flash-lite -> 3-flash -> 3.8-flash
    setLoad(true); setErrMsg(""); setRes(null);
    try {
      const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
      const base64 = image.split(",")[1];
      const promptDictionnaire = lang === "ar" ? `قارن هذه الصورة فقط مع قاموس نباتات المغرب: fraise توت, ortie حريقة, menthe نعناع, olivier زيتون, romarin أزير, thym زعتر, citron ليمون, figuier كرموس, rose ورد, cactus صبار. إذا وجدتها 100% أرجع {"code":"fraise"} مثلا. إذا لم تجدها أرجع {"code":"pas_maroc"}. فقط JSON.` : `Compare cette photo SEULEMENT avec le dictionnaire des plantes du Maroc: fraise, ortie, menthe, olivier, romarin, thym, citron, figuier, rose, cactus. Si tu la trouves a 100% retourne {"code":"fraise"} par exemple. Sinon retourne {"code":"pas_maroc"}. JSON seulement.`;
      const j1 = await callAI("gemini-3.5-flash-lite", base64, promptDictionnaire, key);
      const code1 = (j1?.code || "").toLowerCase();
      // TROUVE DANS LE DICTIONNAIRE -> retourne dictionnaire, ne va pas aux 3
      if (MAROC_DATA[code1]) {
        const d = MAROC_DATA[code1];
        const out = { name: lang === "ar" ? d.nameAr : d.name, scientific: d.scientific, health: d.health, disease: d.disease, watering: d.watering, light: d.light, soil: d.soil, treatment: d.treatment };
        setRes(out);
        const now = Date.now();
        setMyPlants((prev) => [{ name: out.name, img: image, status: "À surveiller", statusAr: "راقبها", water: out.watering, waterAr: out.watering, growth: out.health, growthLabel: "مرحلة النمو", growthLabelFr: "Croissance", savedAt: now, expiresAt: now + 48*60*60*1000 }, ...prev]);
        setLoad(false); return;
      }
      // PAS TROUVE DANS LE DICTIONNAIRE -> on va aux 3 versions
      const promptAnalyse = lang === "ar" ? `أنت طبيب نباتات المغرب. حلل الصورة بدقة 100%. لا تخمن الاسم - إذا لم تعرفه اتركه فارغا. لكن المرض والدواء والسقي يجب أن تكون صحيحة 100% مع اسم دواء حقيقي وجرعة حقيقية. أرجع JSON فقط: {"name":"","scientific":"","health":0,"disease":"","watering":"","light":"","soil":"","treatment":""}` : `Tu es docteur des plantes du Maroc. Analyse la photo a 100%. Ne devine PAS le nom - si tu ne le connais pas, laisse-le vide. Mais maladie, medicament et arrosage doivent etre 100% corrects avec un vrai nom de medicament et une vraie dose. JSON seulement: {"name":"","scientific":"","health":0,"disease":"","watering":"","light":"","soil":"","treatment":""}`;
      let lastErr = "";
      for (const m of ["gemini-3.5-flash-lite", "gemini-3-flash", "gemini-3.8-flash"]) {
        try { const out = await callAI(m, base64, promptAnalyse, key); if (out?.disease) { setRes(out); const now = Date.now(); setMyPlants((prev) => [{ name: out.name || "Plante", img: image, status: "À surveiller", statusAr: "راقبها", water: out.watering, waterAr: out.watering, growth: out.health, growthLabel: "مرحلة النمو", growthLabelFr: "Croissance", savedAt: now, expiresAt: now + 48*60*60*1000 }, ...prev]); setLoad(false); return; } } catch (e: any) { lastErr = e.message; }
      }
      throw new Error(lastErr || "no_answer");
    } catch (e: any) { setErrMsg(lang === "ar" ? "عاود حاول - تصويرة ما واضحةش" : "Réessayez - photo pas claire"); setLoad(false); }
  };

  const onFile = (e: any) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const v = String(r.result); setImg(v); analyseAI(v); }; r.readAsDataURL(f); };
  const openCam = async () => { try { setShowCam(true); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); streamRef.current = s; if (videoRef.current) videoRef.current.srcObject = s; } catch { setShowCam(false); } };
  const takePhoto = () => { const v = videoRef.current; if (!v) return; const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d")?.drawImage(v, 0, 0); const data = c.toDataURL("image/jpeg", 0.85); streamRef.current?.getTracks().forEach((t: any) => t.stop()); setShowCam(false); setImg(data); analyseAI(data); };

  // Feuilles qui apparaissent / disparaissent - DERIERE, elegantes, ne derangent pas
  const leaves = [0,1,2,3,4,5,6,7].map((i) => ({ left: `${8 + i*12}%`, top: `${10 + (i%3)*25}%`, delay: `${i*0.7}s`, size: 18 + (i%3)*6 }));

  return (
    <main style={{ padding: 16, paddingBottom: 76, marginBottom: 0, background: "#ffffff", overflowX: "hidden", minHeight: "100vh", position: "relative" }}>
      <style>{`body,html{background:#ffffff !important;margin:0;padding:0;overflow-x:hidden} .leafFade{position:absolute;opacity:0;animation:leafFade 5s ease-in-out infinite;pointer-events:none;z-index:0} @keyframes leafFade{0%{opacity:0;transform:scale(0.6) rotate(0deg)}25%{opacity:0.5;transform:scale(1) rotate(12deg)}50%{opacity:0.7;transform:scale(1.05) rotate(-8deg)}75%{opacity:0.4;transform:scale(1) rotate(8deg)}100%{opacity:0;transform:scale(0.6) rotate(0deg)}} .glowTitle{text-shadow:0 0 18px rgba(34,197,94,0.7);font-size:32px} .shine{border-radius:22px} @keyframes iMove{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}} .iBtn{animation:iMove 2s infinite !important}`}</style>

      {/* Feuilles - apparaissent / disparaissent derriere */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden", background: "transparent" }}>
        {leaves.map((l, i) => <span key={i} className="leafFade" style={{ left: l.left, top: l.top, fontSize: l.size, animationDelay: l.delay }}>🍃</span>)}
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Langue - TEXTE SEULEMENT, sans logo */}
        <div style={{ display: "flex", justifyContent: "center", gap: 12, fontSize: 14, fontWeight: "bold", marginBottom: 8 }}>
          <span onClick={() => setLang("fr")} style={{ cursor: "pointer", color: lang === "fr" ? "#0F3D2E" : "#999", textDecoration: lang === "fr" ? "underline" : "none" }}>Français</span>
          <span style={{ color: "#ccc" }}>|</span>
          <span onClick={() => setLang("ar")} style={{ cursor: "pointer", color: lang === "ar" ? "#0F3D2E" : "#999", textDecoration: lang === "ar" ? "underline" : "none" }}>العربية</span>
        </div>

        {/* EXPO - Photo a mettre ici - premiere page */}
        <div style={{ textAlign: "center", padding: 16, borderRadius: 22, background: "#F0FDF4", border: "1px solid #eeeeee", marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: "bold", color: "#0F3D2E" }}>🌍 {T.expotitle}</div>
          <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{T.school}</div>
          {/* PHOTO EXPO - tu vas m'envoyer la photo, je la mets ici */}
          <div style={{ width: "100%", height: 130, borderRadius: 16, background: "#ffffff", border: "1px dashed #BBF7D0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#999", marginTop: 10, overflow: "hidden" }}>
            📸 Photo de l'exposition - ici
          </div>
          <div style={{ fontSize: 11, color: "#666", marginTop: 8, lineHeight: 1.6 }}>Abdeladim Zouhair • Hafsa Abdelmoumen<br/>Arwa Akoujim • Fatima Zahra El Maachi</div>
        </div>


        {/* TEAM - TOUT EST PRET EN CODE, SANS IMAGE EXTERNE */}
        <div style={{ textAlign: "center", padding: 16, borderRadius: 22, background: "#FFF8E7", border: "1px solid #eeeeee", marginBottom: 12, position: "relative", overflow: "hidden" }}>
          <div style={{ fontSize: 13, fontWeight: "bold", color: "#0F3D2E" }}>Lycee Abdellah Ben Yassine - Inzegane</div>
          <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>Club de Technologie et Intelligence Artificielle - Projet Educatif</div>
          <div style={{ fontSize: 12, fontWeight: "bold", color: "#0F3D2E", marginTop: 8 }}>Francais | العربية</div>
          <div style={{ width: "100%", borderRadius: 16, marginTop: 10, background: "#ffffff", border: "1px solid #eeeeee", padding: 16, textAlign: "center", position: "relative" }}>
            <span style={{ position: "absolute", top: 4, left: 8, fontSize: 18 }}>🌹</span><span style={{ position: "absolute", top: 4, right: 8, fontSize: 18 }}>🌷</span><span style={{ position: "absolute", bottom: 4, left: 8, fontSize: 18 }}>🌸</span><span style={{ position: "absolute", bottom: 4, right: 8, fontSize: 18 }}>🌹</span>
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg,#22c55e,#0F3D2E)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, margin: "auto" }}>🌱</div>
            <div style={{ fontWeight: "900", fontSize: 18, color: "#0F3D2E", marginTop: 8 }}>Plante Doctor AI</div>
            <div style={{ fontSize: 12, color: "#666" }}>Club de Technologie et Intelligence Artificielle</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
            <div style={{ background: "#ffffff", borderRadius: 14, padding: 10, border: "1px solid #eeeeee" }}><b>01</b><br/>Abdeladim Zouhair</div>
            <div style={{ background: "#ffffff", borderRadius: 14, padding: 10, border: "1px solid #eeeeee" }}><b>02</b><br/>Hafsa Abdelmoumen</div>
            <div style={{ background: "#ffffff", borderRadius: 14, padding: 10, border: "1px solid #eeeeee" }}><b>03</b><br/>Arwa Akoujim</div>
            <div style={{ background: "#ffffff", borderRadius: 14, padding: 10, border: "1px solid #eeeeee" }}><b>04</b><br/>Fatima Zahra El Maachi</div>
          </div>
          <div style={{ background: "#0F3D2E", color: "#fff", borderRadius: 14, padding: 12, marginTop: 10, textAlign: "left" }}>
            <b>Encadrement</b><br/>Dr Houda El Khiyat - Superviseur du laboratoire des sciences de la vie et de la terre<br/>Abdel Samad Al Watiq - Lycee Abdellah Ben Yassine - Inzegane
          </div>
          <div style={{ fontSize: 22, marginTop: 6 }}>🌹🌷🌸</div>
        </div>
        {page === "home" && (
          <>
            <div style={{ textAlign: "center" }}>
              <h1 className="glowTitle" style={{ margin: 0, color: "#0F3D2E" }}>🌱 {T.title}</h1>
              <p style={{ color: "#666", fontSize: 14, margin: "6px 0" }}>{T.sub}</p>
            </div>
            <div style={{ background: "#ffffff", padding: 14, borderRadius: 18, marginTop: 12, boxShadow: "0 4px 18px rgba(0,0,0,0.06)" }}>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={openCam} style={{ flex: 1, padding: "11px 6px", background: "linear-gradient(135deg,#E86A33,#FF8A3D)", color: "#fff", border: 0, borderRadius: 12, fontWeight: "bold", fontSize: 13, whiteSpace: "nowrap" }}>{T.cam}</button>
                <label style={{ flex: 1, padding: "11px 6px", background: "#0F3D2E", color: "#fff", borderRadius: 12, fontWeight: "bold", fontSize: 13, textAlign: "center", cursor: "pointer", whiteSpace: "nowrap" }}>{T.gal}<input type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} /></label>
              </div>
              {showCam && <div style={{ marginTop: 12 }}><video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", borderRadius: 14, background: "#000" }} /><button onClick={takePhoto} style={{ width: "100%", padding: 12, marginTop: 8, background: "#0F3D2E", color: "#fff", border: 0, borderRadius: 12, fontWeight: "bold" }}>📸 Prendre la photo</button></div>}
              {img && !showCam && <div style={{ marginTop: 12, position: "relative" }}><img src={img} style={{ width: "100%", borderRadius: 14, maxHeight: 340, objectFit: "cover", border: "3px solid #22c55e" }} /><span style={{ position: "absolute", top: 10, right: 10, background: "#22c55e", color: "#fff", padding: "4px 10px", borderRadius: 20, fontSize: 12 }}>📷 {T.photo}</span></div>}
              {img && <div style={{ marginTop: 10 }}><button onClick={() => analyseAI(img)} disabled={load} style={{ width: "100%", padding: 12, background: "#22c55e", color: "#fff", border: 0, borderRadius: 12, fontWeight: "bold" }}>{load ? T.analysing : T.analyse}</button></div>}
              {errMsg && <div style={{ background: "#FEE2E2", color: "#991B1B", padding: 12, borderRadius: 12, marginTop: 10, fontSize: 13, lineHeight: 1.5, border: "1px solid #FCA5A5" }}>⚠️ {errMsg}</div>}
            </div>
            {res && <div style={{ background: "#ffffff", padding: 16, borderRadius: 18, marginTop: 12, border: "1px solid #eeeeee" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 82, height: 82, borderRadius: "50%", background: `conic-gradient(#22c55e ${res.health * 3.6}deg, #eee 0deg)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><div style={{ width: 62, height: 62, background: "#fff", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: 18 }}>{res.health}%</div></div>
                <div><h2 style={{ margin: "2px 0", fontSize: 19 }}>🌱 {res.name}</h2>{res.scientific ? <p style={{ margin: 0, fontSize: 12, color: "#666" }}>{res.scientific}</p> : null}</div>
              </div>
              <p style={{ marginTop: 10 }}><b>{T.health}:</b> {res.health}% - {res.disease}</p>
              <p>💧 <b>{T.watering}:</b> {res.watering}</p><p>☀️ <b>{T.light}:</b> {res.light}</p><p>🌍 <b>{T.soil}:</b> {res.soil}</p><p>💊 <b>{T.treat}:</b> {res.treatment}</p>
              <p style={{ textAlign: "center", fontSize: 12, color: "#16a34a", fontWeight: "bold", marginTop: 8 }}>✅ {T.saved}</p>
            </div>}
          </>
        )}

        {page === "garden" && (
          <>
            <div style={{ textAlign: "center", padding: 18, borderRadius: 22, background: "#F0FDF4", border: "1px solid #eeeeee", marginTop: 10 }}>
              <h2 style={{ margin: 0 }}>🌿 {T.gardenTitle}</h2><p style={{ color: "#666", fontSize: 13 }}>{T.gardenSub}</p>
              <div style={{ fontSize: 13, fontWeight: "bold" }}>🪴 {myPlants.length} {T.gardenBadge1} - ⏰ 48h</div>
            </div>
            {myPlants.length === 0 && <p style={{ textAlign: "center", color: "#888", marginTop: 20 }}>{T.noPlant}</p>}
            {myPlants.map((p, i) => (
              <div key={i} style={{ background: "#ffffff", border: "1px solid #eeeeee", borderRadius: 18, padding: 12, marginTop: 12, display: "flex", gap: 12, alignItems: "center" }}>
                <img src={p.img} style={{ width: 86, height: 86, objectFit: "cover", borderRadius: 14, flexShrink: 0 }} alt="" />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <b style={{ fontSize: 15 }}>{p.name}</b>
                    <button onClick={() => removePlant(i)} style={{ background: "#FEE2E2", border: 0, borderRadius: 8, padding: "4px 8px", cursor: "pointer" }}>🗑️</button>
                  </div>
                  <div style={{ fontSize: 12, color: "#666" }}>{p.statusAr || p.status} • 💧 {p.water}</div>
                  <div style={{ height: 7, background: "#E5E7EB", borderRadius: 10, marginTop: 6 }}><div style={{ width: `${p.growth}%`, height: "100%", background: "linear-gradient(90deg,#22c55e,#0F3D2E)", borderRadius: 10 }} /></div>
                </div>
              </div>
            ))}
          </>
        )}

        {/* i en bas - infos equipe */}
        <div style={{ textAlign: "center", marginTop: 18 }}>
          <button className="iBtn" onClick={() => setShowTeam(!showTeam)} style={{ width: 36, height: 36, borderRadius: "50%", background: "#0F3D2E", color: "#fff", border: 0, fontWeight: "bold", fontSize: 16 }}>i</button>
          {showTeam && <div style={{ background: "#ffffff", border: "1px solid #eeeeee", borderRadius: 14, padding: 12, marginTop: 8, fontSize: 13, lineHeight: 1.7 }}>Lycée Abdellah Ben Yassine - Inzegane<br/>Abdeladim Zouhair • Hafsa Abdelmoumen • Arwa Akoujim • Fatima Zahra El Maachi<br/><button onClick={() => setShowTeam(false)} style={{ marginTop: 6, background: "#eee", border: 0, borderRadius: 8, padding: "4px 12px" }}>{T.close}</button></div>}
        </div>
      </div>

      {/* Barre du bas - Diagnostic = CAMERA, pas casque */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, display: "flex", background: "#ffffff", borderTop: "1px solid #eeeeee", zIndex: 10, paddingBottom: 6 }}>
        <button onClick={() => setPage("home")} style={{ flex: 1, padding: 12, background: page === "home" ? "#0F3D2E" : "#fff", color: page === "home" ? "#fff" : "#333", border: 0, fontWeight: "bold" }}>📷 Diagnostic</button>
        <button onClick={() => setPage("garden")} style={{ flex: 1, padding: 12, background: page === "garden" ? "#0F3D2E" : "#fff", color: page === "garden" ? "#fff" : "#333", border: 0, fontWeight: "bold" }}>🌿 {lang === "ar" ? "حديقتي" : "Mon jardin"}</button>
      </div>
    </main>
  );
}
