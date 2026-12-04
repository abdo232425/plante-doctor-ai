"use client";
import { useRef, useState, useEffect } from "react";
export default function Home() {
  const [lang, setLang] = useState<"ar"|"fr">("fr");
  const [page, setPage] = useState<"apropos"|"home"|"garden">("apropos");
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
  const T = lang === "ar" ? { title: "طبيب النباتات", sub: "صور نبتتك و خلي AI يشخصها ليك", cam: "افتح الكاميرا", gal: "من المعرض", take: "التقط الصورة", analyse: "حلل نبتتي بـ AI", analysing: "AI كيحلل...", health: "الصحة", disease: "المرض", watering: "السقي", light: "الضوء", soil: "التربة", treat: "العلاج", gardenTitle: "حديقتي", gardenSub: "غير النباتات لي حللتيها - محفوظة 100%", emptyGarden: "حديقتك خاوية. صور شي نبتة و حللها." } : { title: "Plante Doctor", sub: "Prends ta plante en photo, le vrai AI la diagnostique", cam: "Ouvrir Camera", gal: "Galerie", take: "Prendre photo", analyse: "Analyser avec AI", analysing: "AI analyse...", health: "Sante", disease: "Maladie", watering: "Arrosage", light: "Lumiere", soil: "Sol", treat: "Traitement", gardenTitle: "Mon jardin", gardenSub: "Uniquement les plantes que TU as analysees - sauvegardees 100%", emptyGarden: "Ton jardin est vide. Prends une plante en photo et analyse-la." };
  const openCam = async () => { try { setShowCam(true); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); streamRef.current = s; setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = s; }, 300); } catch { alert("Autorise la camera"); setShowCam(false); } };
  const takePhoto = () => { const c = document.createElement("canvas"); c.width = videoRef.current.videoWidth; c.height = videoRef.current.videoHeight; c.getContext("2d")?.drawImage(videoRef.current, 0, 0); setImg(c.toDataURL("image/jpeg", 0.85)); streamRef.current?.getTracks().forEach((t: any) => t.stop()); setShowCam(false); };
  const onFile = (e: any) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { setImg(r.result as string); setShowCam(false); }; r.readAsDataURL(f); e.target.value = ""; };
  const callAI = async (model: string, base64: string, prompt: string, key: string) => { const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: base64 } }] }], generationConfig: { temperature: 0, maxOutputTokens: 1000 } }) }); return await r.json(); };
  const analyseAI = async (image: string) => {
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!key) { setErrMsg("Cle manquante dans Vercel"); return null; }
    const base64 = image.split(",")[1];
    const prompt = lang === "ar" ? "انت عالم نباتات يعرف كل نباتات المغرب و كل انواع الورد: ورد دمشقي, ورد مغربي, ورد احمر, ورد ابيض, ورد اصفر, ورد وردي. اذا عرفت 100% قل اسمها. اذا لم تعرف اسكت تماما, اترك الاسم فارغا, لا تقل غير معروف. حلل المرض و السقي و العلاج بصحيح. ارجع فقط JSON." : "Tu es botaniste qui connait toutes les plantes du Maroc et toutes les roses: Rose de Damas, Rose Marocaine, Rose Rouge, Rose Blanche, Rose Jaune, Rose Rose. Si tu connais a 100% dis son nom. Sinon RESTE SILENCIEUX TOTAL, laisse le nom vide, ne dis RIEN, ne dis jamais inconnu. Analyse maladie, arrosage, traitement. Retourne UNIQUEMENT JSON: {\"name\":\"\",\"scientific\":\"\",\"health\":80,\"disease\":\"\",\"watering\":\"\",\"light\":\"\",\"soil\":\"\",\"treatment\":\"\"}";
    for (const model of ["gemini-3.5-flash-lite", "gemini-3-flash", "gemini-3.8-flash"]) {
      try { const j = await callAI(model, base64, prompt, key); if (j.error) continue; let txt = j.candidates?.[0]?.content?.parts?.[0]?.text || ""; if (!txt) continue; const s = txt.indexOf("{"); const e = txt.lastIndexOf("}") + 1; if (s === -1 || e === 0) continue; const parsed = JSON.parse(txt.slice(s, e)); if (!parsed.name) parsed.name = ""; setErrMsg(""); return parsed; } catch { continue; }
    }
    setErrMsg("Ca n a pas marche"); return null;
  };
  const analyse = async () => { if (!img) return; setLoad(true); setRes(null); setErrMsg(""); const ai = await analyseAI(img); if (ai) { setRes(ai); const newPlant = { name: ai.scientific ? ai.name + " (" + ai.scientific + ")" : ai.name, img: img, water: ai.watering, growth: ai.health }; setMyPlants((prev) => [newPlant, ...prev]); } setLoad(false); };
  const removePlant = (idx: number) => { setMyPlants((prev) => prev.filter((_, i) => i !== idx)); };
  return (
    <>
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: -1, backgroundImage: "url(/background.jpg)", backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
    <main style={{ maxWidth: 680, margin: "auto", padding: 16, paddingBottom: 90, fontFamily: "sans-serif", minHeight: "100vh", backgroundColor: "transparent", color: "#0F3D2E", position: "relative", zIndex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: "900", fontSize: 22, color: "#0F3D2E" }}>Plante Doctor AI</span>
        <button onClick={() => setLang(lang === "ar" ? "fr" : "ar")} style={{ padding: "6px 10px", border: "none", background: "transparent", fontWeight: "bold", fontSize: 13, color: "#0F3D2E" }}>{lang === "ar" ? "Francais" : "العربية"}</button>
      </div>
      {page === "apropos" && (
        <div>
          <div style={{ textAlign: "center", marginTop: 10 }}>
            <img src="/exposition.jpg" alt="Exposition" style={{ width: "100%", borderRadius: 18, border: "1px solid #eeeeee" }} />
          </div>
          <div style={{ height: 12 }}></div>
          <div style={{ textAlign: "center", background: "#fff", padding: 16, borderRadius: 18, border: "1px solid #eeeeee" }}>
            <p style={{ fontWeight: "bold", margin: "0 0 8px 0" }}>Scannez pour entrer</p>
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
          <div style={{ background: "#fff", padding: 14, borderRadius: 18, marginTop: 12 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={openCam} style={{ flex: 1, padding: 11, background: "#E86A33", color: "#fff", border: 0, borderRadius: 12, fontWeight: "bold" }}>📷 {T.cam}</button>
              <label style={{ flex: 1, padding: 11, background: "#0F3D2E", color: "#fff", borderRadius: 12, fontWeight: "bold", textAlign: "center" }}>{T.gal}<input type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} /></label>
            </div>
            {showCam && (<div style={{ marginTop: 12 }}><video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", borderRadius: 14, background: "#000" }} /><button onClick={takePhoto} style={{ width: "100%", padding: 11, background: "#14532d", color: "#fff", border: 0, borderRadius: 10, marginTop: 8, fontWeight: "bold" }}>{T.take}</button></div>)}
            {img && !showCam && (<div style={{ marginTop: 12 }}><img src={img} style={{ width: "100%", borderRadius: 14, maxHeight: 340, objectFit: "cover", border: "3px solid #22c55e" }} /><button onClick={analyse} style={{ width: "100%", padding: 13, background: "#E86A33", color: "#fff", border: 0, borderRadius: 12, marginTop: 8, fontWeight: "bold" }}>{load ? T.analysing : T.analyse}</button></div>)}
            {errMsg && (<div style={{ background: "#FEE2E2", color: "#991B1B", padding: 12, borderRadius: 12, marginTop: 10 }}>{errMsg}</div>)}
          </div>
          {res && (<div style={{ background: "#fff", padding: 16, borderRadius: 18, marginTop: 12, border: "1px solid #eeeeee" }}><h2 style={{ margin: "2px 0" }}>{res.name}</h2><p style={{ color: "#666", fontSize: 12 }}>{res.scientific}</p><p><b>{T.health}:</b> {res.health}% - {res.disease}</p><p>💧 <b>{T.watering}:</b> {res.watering}</p><p>☀️ <b>{T.light}:</b> {res.light}</p><p>🌍 <b>{T.soil}:</b> {res.soil}</p><p>💊 <b>{T.treat}:</b> {res.treatment}</p></div>)}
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
                  <p style={{ margin: "2px 0", fontSize: 12, color: "#666" }}>Croissance - {p.growth}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{ position: "fixed", bottom: 8, left: 10, right: 10, zIndex: 80, background: "transparent", padding: "8px", display: "flex", gap: 8, borderRadius: 18, border: "none" }}>
        <button onClick={() => setPage("apropos")} style={{ flex: 1, padding: "10px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "apropos" ? "#0F3D2E" : "rgba(255,249,232,0.92)", color: page === "apropos" ? "#fff" : "#0F3D2E", fontWeight: "900", fontSize: 14, opacity: 1 }}>A propos</button>
        <button onClick={() => setPage("home")} style={{ flex: 1, padding: "8px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "home" ? "#0F3D2E" : "rgba(255,249,232,0.92)", color: page === "home" ? "#fff" : "#0F3D2E", fontWeight: "900", fontSize: 14, opacity: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}><span>🩺</span><span>Diagnostic</span></button>
        <button onClick={() => setPage("garden")} style={{ flex: 1, padding: "8px 6px", borderRadius: 12, border: "1px solid #E8DCC8", background: page === "garden" ? "#0F3D2E" : "rgba(255,249,232,0.92)", color: page === "garden" ? "#fff" : "#0F3D2E", fontWeight: "900", fontSize: 14, opacity: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}><span>🌿</span><span>Mon jardin</span></button>
      </div>
    </main>
    </>
  );
}
