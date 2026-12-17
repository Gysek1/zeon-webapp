"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Tag, ErrorText } from "@/components/ui";
import { ConsentCard, readConsent, type Consent } from "./VohStart";
import { VOH_SECTIONS } from "@/lib/data";
import * as T from "@/lib/tokens";

const { P, D, M } = T;
type Sess = { id: string; token: string; voice: boolean; ai: boolean; live: boolean };
type Role = "assistant" | "user";
type Line = { role: Role; content: string };
type Seg = { role: Role | null; text: string };
type Mode = "connecting" | "dropped" | "thinking" | "speaking" | "listening" | "recording" | "transcribing" | "paused" | "typing";
type LiveEvent = { type: string; delta?: string; reason?: string; error?: { message?: string }; message?: string };

// The interviewer's agreed closing line (see lib/voh-live.ts) and the short listening sounds that shouldn't split an answer.
const END_RE = /thank you for being a voice of healthcare/i;
const BACKCHANNEL = /^(m+|mm+[- ]?h?m*|uh[- ]?huh|okay|ok|yes|right|i see|alright)[.!,]?$/i;

const SILENT = "data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTRUoAWgBgkOAGbZHBgG1OF6zM82DWbZaUmMBptgQhGjsyYqc9ae9XFz280948NMBWInljyzsNRFLPWdnZGWrddDsjK1unuSrVN9jJsK8KuQtQCtMBjCEtImISdNKJOopIpBFpNSMbIHCSRpRR5iakjTiyzLhchUUBwCgyKiweBv/7UsQbg8isVNoMPMjAAAA0gAAABEVFGmgqK////9bP/6XCykxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq";

function pickMime() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const t of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]) if (MediaRecorder.isTypeSupported(t)) return t;
  return "";
}

export function VohLive({ me }: { me: { name: string } | null }) {
  const router = useRouter();
  const [consent, setConsent] = useState<Consent | null>(null);
  const [sess, setSess] = useState<Sess | null>(null);
  const [phase, setPhase] = useState<"ready" | "live" | "ending">("ready");
  const [mode, setMode] = useState<Mode>("thinking");
  const [section, setSection] = useState(0);
  const [aiText, setAiText] = useState("");
  const [meText, setMeText] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [cc, setCc] = useState(false);
  const [muted, setMuted] = useState(false);
  const [textMode, setTextMode] = useState(false);
  const [typed, setTyped] = useState("");
  const [hint, setHint] = useState("");
  const [err, setErr] = useState("");
  const [secs, setSecs] = useState(0);
  const [canVoice, setCanVoice] = useState(true);

  const audio = useRef<HTMLAudioElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const actx = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const vadTimer = useRef<number | null>(null);
  const chunks = useRef<Blob[]>([]);
  const endAfter = useRef(false);
  const modeRef = useRef<Mode>("thinking");
  const sessRef = useRef<Sess | null>(null);
  const pausedRef = useRef(false);
  const mutedRef = useRef(false);
  const textRef = useRef(false);
  const recog = useRef<{ stop: () => void } | null>(null);
  // live (GPT-Live) call
  const [liveOn, setLiveOn] = useState(false);
  const liveRef = useRef(false);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const levelTimer = useRef<number | null>(null);
  const lastOut = useRef(0);
  const endTimer = useRef<number | null>(null);
  const endingRef = useRef(false);
  const segCur = useRef<Seg>({ role: null, text: "" });
  const segHeld = useRef<Seg>({ role: null, text: "" });
  const logQ = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => { setConsent(readConsent()); setCanVoice(!!(navigator.mediaDevices?.getUserMedia)); }, []);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { mutedRef.current = muted; }, [muted]);
  useEffect(() => { textRef.current = textMode; }, [textMode]);
  useEffect(() => { if (phase !== "live") return; const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, [phase]);
  useEffect(() => () => { teardownLive(true); stopRecording(true); stream.current?.getTracks().forEach((t) => t.stop()); actx.current?.close().catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const post = async (url: string, data: unknown) => {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) throw new Error(j.error || "Something went wrong.");
    return j;
  };

  // ---------- listening ----------
  const stopVad = () => { if (vadTimer.current) { window.clearInterval(vadTimer.current); vadTimer.current = null; } };
  function stopRecording(discard = false) {
    stopVad();
    recog.current?.stop(); recog.current = null;
    const r = rec.current;
    if (r && r.state !== "inactive") { if (discard) r.onstop = null; r.stop(); }
    rec.current = null;
  }

  const finish = useCallback(async () => {
    if (endingRef.current) return;
    endingRef.current = true;
    const s = sessRef.current;
    if (endTimer.current) window.clearTimeout(endTimer.current);
    if (pcRef.current) teardownLive(true); else flushAll();
    stopRecording(true); audio.current?.pause(); window.speechSynthesis?.cancel();
    stream.current?.getTracks().forEach((t) => t.stop());
    setPhase("ending");
    await logQ.current;
    if (s) { try { await post("/api/voh/finish", { id: s.id, token: s.token }); } catch { /* summary can be retried on the next page */ } }
    router.push(s ? `/voh/complete?s=${s.id}` : "/voh");
  }, [router]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendTurn = useCallback(async (text: string, skip = false) => {
    const s = sessRef.current; if (!s) return;
    stopRecording(true);
    if (text) { setMeText(text); setLines((l) => [...l, { role: "user", content: text }]); }
    setMode("thinking"); setHint(""); setErr("");
    try {
      const j = await post("/api/voh/turn", { id: s.id, token: s.token, text, skip: skip ? "1" : "" });
      if (j.section) setSection(j.section - 1);
      setAiText(j.text); setLines((l) => [...l, { role: "assistant", content: j.text }]);
      endAfter.current = !!j.end;
      await speak(j.text);
    } catch (e) { setErr((e as Error).message); setMode(textRef.current ? "typing" : "listening"); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const afterSpeech = useCallback(() => {
    if (endAfter.current) { finish(); return; }
    if (pausedRef.current) { setMode("paused"); return; }
    if (textRef.current || mutedRef.current || !stream.current && !hasBrowserRecog()) { setMode("typing"); return; }
    listen();
  }, [finish]); // eslint-disable-line react-hooks/exhaustive-deps

  function hasBrowserRecog() { return typeof window !== "undefined" && !!((window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition); }

  async function speak(text: string) {
    const s = sessRef.current;
    setMode("speaking");
    if (pausedRef.current) { setMode("paused"); return; }
    if (s?.voice && audio.current) {
      try {
        const r = await fetch("/api/voh/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id, token: s.token, text }) });
        if (!r.ok) throw new Error("tts");
        const blob = await r.blob();
        const url = URL.createObjectURL(blob);
        const a = audio.current;
        a.onended = () => { URL.revokeObjectURL(url); afterSpeech(); };
        a.onerror = () => { URL.revokeObjectURL(url); afterSpeech(); };
        a.src = url;
        await a.play();
        return;
      } catch { /* fall back to the browser voice */ }
    }
    if ("speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-NG"; u.rate = 1;
      u.onend = () => afterSpeech(); u.onerror = () => afterSpeech();
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
      return;
    }
    afterSpeech();
  }

  function listen() {
    const s = sessRef.current; if (!s) return;
    if (!s.voice) { browserListen(); return; }
    const st = stream.current; if (!st) { setMode("typing"); return; }
    const mime = pickMime();
    let r: MediaRecorder;
    try { r = mime ? new MediaRecorder(st, { mimeType: mime }) : new MediaRecorder(st); } catch { setMode("typing"); return; }
    chunks.current = [];
    r.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
    r.onstop = async () => {
      const blob = new Blob(chunks.current, { type: r.mimeType || "audio/webm" });
      if (blob.size < 2000) { if (!pausedRef.current && modeRef.current !== "thinking") listen(); return; }
      setMode("transcribing");
      try {
        const fd = new FormData(); fd.append("id", s.id); fd.append("token", s.token); fd.append("audio", blob, "answer");
        const res = await fetch("/api/voh/stt", { method: "POST", body: fd });
        const j = await res.json().catch(() => ({}));
        if (!res.ok || !j.ok) throw new Error(j.error || "I couldn’t hear that clearly.");
        const text = String(j.text || "").trim();
        if (text.length < 2) { setHint("I didn’t catch that — please say it again, or type."); listen(); return; }
        sendTurn(text);
      } catch (e) { setHint((e as Error).message); setMode("typing"); }
    };
    rec.current = r;
    r.start(250);
    setMode("listening");
    // simple voice-activity detection
    const an = analyser.current;
    if (!an) return;
    const buf = new Float32Array(an.fftSize);
    let floor = 0.01, heard = false, lastVoice = Date.now(), started = Date.now(), n = 0;
    stopVad();
    vadTimer.current = window.setInterval(() => {
      an.getFloatTimeDomainData(buf);
      let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const now = Date.now(); n++;
      if (n < 6) { floor = Math.max(floor, rms); return; }
      const thr = Math.max(0.018, floor * 2.6);
      if (rms > thr) { if (!heard) setMode("recording"); heard = true; lastVoice = now; }
      if (heard && now - lastVoice > 1600) { stopVad(); if (rec.current?.state === "recording") rec.current.stop(); }
      else if (!heard && now - started > 25000) { setHint("Take your time — speak when you’re ready, or tap “Type instead”."); started = now; }
      else if (now - started > 120000) { stopVad(); rec.current?.stop(); }
    }, 100);
  }

  function browserListen() {
    const W = window as unknown as Record<string, new () => { lang: string; interimResults: boolean; continuous: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void; onerror: () => void; onend: () => void; start: () => void; stop: () => void }>;
    const R = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!R) { setMode("typing"); return; }
    const r = new R(); r.lang = "en-NG"; r.interimResults = false; r.continuous = false;
    let got = "";
    r.onresult = (e) => { for (let i = 0; i < e.results.length; i++) got += e.results[i][0].transcript + " "; };
    r.onerror = () => {};
    r.onend = () => { recog.current = null; if (got.trim()) sendTurn(got.trim()); else if (!pausedRef.current && modeRef.current === "listening") { setHint("I didn’t catch that — please say it again, or type."); setMode("typing"); } };
    recog.current = r; r.start(); setMode("listening");
  }

  // ---------- live call (GPT-Live over WebRTC) ----------
  function queueLog(role: Role, content: string) {
    const s = sessRef.current; const text = content.replace(/\s+/g, " ").trim();
    if (!s || !text) return;
    setLines((l) => [...l, { role, content: text }]);
    // saved one after another so the transcript keeps its order
    logQ.current = logQ.current.then(() => post("/api/voh/log", { id: s.id, token: s.token, role, content: text })).catch(() => {});
  }
  function flushAll() {
    const h = segHeld.current, c = segCur.current;
    if (h.role && h.text.trim()) queueLog(h.role, h.text);
    if (c.role && c.text.trim()) queueLog(c.role, c.text);
    segHeld.current = { role: null, text: "" }; segCur.current = { role: null, text: "" };
  }
  // Transcript arrives in small pieces; a change of speaker closes a turn.
  function addDelta(role: Role, delta: string) {
    if (!delta) return;
    const cur = segCur.current, held = segHeld.current;
    if (cur.role && cur.role !== role) {
      if (cur.role === "assistant" && role === "user" && held.role === "user" && BACKCHANNEL.test(cur.text.trim())) {
        segCur.current = held; segHeld.current = { role: null, text: "" }; // a quick "mm" doesn't split their answer
      } else {
        if (held.role && held.text.trim()) queueLog(held.role, held.text);
        segHeld.current = cur.text.trim() ? cur : { role: null, text: "" };
        segCur.current = { role, text: "" };
      }
    } else if (!cur.role) segCur.current = { role, text: "" };
    segCur.current.text += delta;
    const t = segCur.current.text.trim();
    if (role === "assistant") {
      setAiText(t);
      if (END_RE.test(t) && !endTimer.current) endTimer.current = window.setTimeout(() => finish(), 6000); // let the goodbye finish playing
    } else setMeText(t);
  }
  function stopLevels() { if (levelTimer.current) { window.clearInterval(levelTimer.current); levelTimer.current = null; } }
  // The orb follows the conversation: the AI's live transcript means it is speaking; the mic level means the participant is.
  function startLevels() {
    stopLevels();
    const inA = analyser.current;
    const buf = new Float32Array(inA?.fftSize || 2048);
    levelTimer.current = window.setInterval(() => {
      if (pausedRef.current || !liveRef.current || modeRef.current === "connecting") return;
      let heard = false;
      if (inA && !mutedRef.current) { inA.getFloatTimeDomainData(buf); let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]; heard = Math.sqrt(sum / buf.length) > 0.03; }
      setMode(Date.now() - lastOut.current < 1400 ? "speaking" : heard ? "recording" : "listening");
    }, 120);
  }
  function teardownLive(sendClose: boolean) {
    stopLevels();
    const dc = dcRef.current, pc = pcRef.current;
    liveRef.current = false; setLiveOn(false);
    dcRef.current = null; pcRef.current = null;
    if (sendClose && dc?.readyState === "open") { try { dc.send(JSON.stringify({ type: "session.close" })); } catch { /* already closing */ } }
    window.setTimeout(() => { try { dc?.close(); pc?.close(); } catch { /* ignore */ } }, sendClose ? 800 : 0);
    if (audio.current) { audio.current.srcObject = null; audio.current.muted = false; }
    flushAll();
  }
  function liveLost() {
    teardownLive(false);
    if (endingRef.current) return;
    setMode("dropped"); setHint("The live connection dropped. Tap Reconnect to carry on where you stopped, or type instead.");
  }
  function onLive(ev: LiveEvent) {
    switch (ev.type) {
      case "session.started": setMode("listening"); setHint(""); break;
      case "session.output_transcript.delta": addDelta("assistant", ev.delta || ""); lastOut.current = Date.now(); if (!pausedRef.current) setMode("speaking"); break;
      case "session.input_transcript.delta": addDelta("user", ev.delta || ""); break;
      case "session.closed":
        if (!liveRef.current || endingRef.current) break;
        if (ev.reason === "connection_lost") liveLost(); else finish();
        break;
      case "error": setErr(ev.error?.message ? `Live voice: ${ev.error.message}` : "The live voice hit a problem."); break;
    }
  }
  const iceDone = (pc: RTCPeerConnection) => new Promise<void>((res) => {
    if (pc.iceGatheringState === "complete") return res();
    const t = window.setTimeout(res, 3000);
    pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { window.clearTimeout(t); res(); } });
  });
  async function connectLive(s: Sess, st: MediaStream) {
    setMode("connecting"); setHint(""); setErr("");
    const pc = new RTCPeerConnection(); pcRef.current = pc;
    pc.ontrack = (e) => {
      const el = audio.current;
      if (el) { el.srcObject = e.streams[0]; el.muted = pausedRef.current; el.play().catch(() => {}); }
    };
    st.getAudioTracks().forEach((t) => { t.enabled = !mutedRef.current && !pausedRef.current; pc.addTrack(t, st); });
    const dc = pc.createDataChannel("oai-events"); dcRef.current = dc;
    dc.onmessage = (e) => { try { onLive(JSON.parse(e.data)); } catch { /* ignore */ } };
    pc.onconnectionstatechange = () => { if (pc.connectionState === "failed" && pcRef.current === pc) liveLost(); };
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await iceDone(pc);
    const j = await post("/api/voh/live", { id: s.id, token: s.token, sdp: pc.localDescription?.sdp || offer.sdp });
    await pc.setRemoteDescription({ type: "answer", sdp: j.sdp });
    liveRef.current = true; setLiveOn(true);
    startLevels();
  }
  async function micStream() {
    if (!navigator.mediaDevices?.getUserMedia) return null;
    try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch { return null; }
  }
  function meter(st: MediaStream) {
    const ctx = actx.current; if (!ctx) return;
    try { const src = ctx.createMediaStreamSource(st); const an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an); analyser.current = an; } catch { analyser.current = null; }
  }
  async function goLive(s: Sess) {
    let st = stream.current;
    if (!st || !st.getAudioTracks().some((t) => t.readyState === "live")) { st = await micStream(); if (st) { stream.current = st; meter(st); } }
    if (!st) { setHint("Microphone blocked — you can type your answers instead."); setTextMode(true); textRef.current = true; setMode("typing"); return; }
    setTextMode(false); textRef.current = false;
    try { await connectLive(s, st); }
    catch (e) {
      teardownLive(false);
      setHint(((e as Error).message || "Live voice couldn’t connect.") + " Carrying on step by step instead.");
      turnMode(s, st);
      sendTurn("");
    }
  }
  function turnMode(s: Sess, st: MediaStream | null) {
    if (s.voice && st && actx.current) { stream.current = st; if (!analyser.current) meter(st); return; }
    if (st && !s.voice) { st.getTracks().forEach((t) => t.stop()); stream.current = null; } // the browser's own recogniser opens the mic itself
    if ((s.voice && !st) || (!s.voice && !hasBrowserRecog())) { setTextMode(true); textRef.current = true; }
  }

  // ---------- controls ----------
  const start = async () => {
    setErr("");
    const c = consent || readConsent();
    if (!c) return;
    // unlock audio playback and the audio context on this tap (iOS needs a user gesture)
    const a = new Audio(); a.src = SILENT; a.play().catch(() => {}); audio.current = a;
    try { const ctx = new AudioContext(); ctx.resume().catch(() => {}); actx.current = ctx; } catch { /* no Web Audio */ }
    const st = await micStream();
    if (!st) setHint("Microphone blocked — you can type your answers instead.");
    try {
      const j = await post("/api/voh/session", { consent: c, participant: c.participant, mode: "ai" });
      const s: Sess = { id: j.id, token: j.token, voice: !!j.voice, ai: !!j.ai, live: !!j.live };
      try { sessionStorage.setItem(`zeon_voh_${s.id}`, s.token); localStorage.setItem(`zeon_voh_${s.id}`, s.token); } catch { /* ignore */ }
      sessRef.current = s; setSess(s);
      setPhase("live");
      if (s.live && st) { stream.current = st; meter(st); await goLive(s); return; }
      turnMode(s, st);
      sendTurn("");
    } catch (e) { setErr((e as Error).message); }
  };
  const liveMic = (on: boolean) => {
    stream.current?.getAudioTracks().forEach((t) => { t.enabled = on; });
    const dc = dcRef.current;
    if (dc?.readyState === "open") { try { dc.send(JSON.stringify({ type: on ? "session.input_audio.unmute" : "session.input_audio.mute" })); } catch { /* ignore */ } }
  };
  const togglePause = () => {
    if (liveRef.current) {
      const p = !pausedRef.current; pausedRef.current = p;
      liveMic(!p && !mutedRef.current);
      if (audio.current) audio.current.muted = p;
      setMode(p ? "paused" : "listening"); setHint(p ? "Paused — the AI can’t hear you. Tap Resume when you’re ready." : "");
      return;
    }
    if (mode === "paused" || pausedRef.current) { pausedRef.current = false; setMode("thinking"); afterSpeech(); return; }
    pausedRef.current = true; stopRecording(true); audio.current?.pause(); window.speechSynthesis?.cancel(); setMode("paused");
  };
  const toggleMute = () => {
    const m = !muted; setMuted(m); mutedRef.current = m;
    if (liveRef.current) { liveMic(!m && !pausedRef.current); return; }
    if (m) { stopRecording(true); if (modeRef.current === "listening" || modeRef.current === "recording") setMode("typing"); } else if (modeRef.current === "typing" && !textRef.current) listen();
  };
  const toggleText = () => {
    const s = sessRef.current;
    const t = !textMode;
    if (t && liveRef.current) { // leave the live call and carry on by typing; the transcript so far is kept
      teardownLive(true); stream.current?.getTracks().forEach((x) => x.stop()); stream.current = null; analyser.current = null;
      setTextMode(true); textRef.current = true; setMode("typing"); setHint(""); return;
    }
    if (!t && s?.live) { if (endTimer.current) return; goLive(s); return; }
    setTextMode(t); textRef.current = t;
    if (t) { stopRecording(true); if (["listening", "recording"].includes(modeRef.current)) setMode("typing"); } else if (modeRef.current === "typing" && !mutedRef.current) listen();
  };
  const reconnect = () => { const s = sessRef.current; if (s) { setHint(""); goLive(s); } };
  const tapOrb = () => {
    if (liveRef.current) { if (pausedRef.current) togglePause(); return; }
    if (mode === "speaking") { audio.current?.pause(); window.speechSynthesis?.cancel(); afterSpeech(); } else if (mode === "recording" && rec.current?.state === "recording") { stopVad(); rec.current.stop(); }
  };

  const status = { connecting: "Connecting the live call…", dropped: "Connection dropped", thinking: "ZEON AI is thinking…", speaking: "ZEON AI is speaking", listening: liveOn ? "Listening — just talk naturally" : "Listening — answer in your own words", recording: "Listening…", transcribing: "Got it — one moment", paused: "Paused", typing: "Type your answer" }[mode];
  const liveView = liveOn || mode === "connecting" || mode === "dropped";
  const progress = liveView ? Math.min(100, Math.round((secs / 1500) * 100)) : Math.round(((section + 1) / 7) * 100);
  const liveHint = mode === "speaking" ? "You can interrupt anytime — just start talking" : mode === "listening" ? "Take your time. Pause to think — it will wait" : "";
  const mm = String(Math.floor(secs / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  const active = phase === "live" && ["speaking", "recording", "listening"].includes(mode);
  const ctrl = (label: string, onClick: () => void, icon: string, on = false, red = false) => (
    <button type="button" aria-label={label} aria-pressed={on} onClick={onClick} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, background: "transparent", border: 0, color: "#fff", font: `500 11.5px ${D}` }}>
      <span style={{ width: 56, height: 56, borderRadius: 999, background: red ? "#C0392B" : on ? "rgba(255,255,255,.24)" : "rgba(255,255,255,.12)", display: "grid", placeItems: "center" }}><Icon name={icon} size={22} color="#fff" /></span>{label}
    </button>
  );

  return (
    <div style={{ minHeight: "100vh", background: T.DARK, color: "#fff", display: "flex", flexDirection: "column" }}>
      <header style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", padding: "14px clamp(16px,3vw,32px)", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link href="/voh" aria-label="Back to Voice of Healthcare">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand/kemi.png" alt="ZEON" style={{ width: 30, height: 30, objectFit: "contain" }} /></Link>
          <div><div style={{ font: `600 14.5px ${P}`, color: "#fff" }}>Voice of Healthcare</div><div style={{ font: `400 11.5px ${D}`, color: "rgba(255,255,255,.6)" }}>A conversation led by ZEON’s AI research assistant</div></div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <span className="only-desktop" style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `500 11.5px ${D}`, color: "rgba(255,255,255,.7)" }}><Icon name="lock" size={14} color={T.GOLD} /> Private · you can stop anytime</span>
          <span style={{ font: `500 13px ${M}`, color: "#fff" }}>{mm}:{ss} <span style={{ color: "rgba(255,255,255,.5)" }}>/ ~25 min</span></span>
          {phase === "live" ? <button type="button" onClick={finish} style={{ font: `600 12.5px ${D}`, color: "#fff", background: "transparent", border: "1px solid rgba(255,255,255,.32)", borderRadius: 999, padding: "8px 16px" }}>End</button> : <Link href="/voh" style={{ font: `600 12.5px ${D}`, color: "#fff", border: "1px solid rgba(255,255,255,.32)", borderRadius: 999, padding: "8px 16px" }}>Back</Link>}
        </div>
      </header>
      <div style={{ height: 3, background: "rgba(255,255,255,.08)" }}><div style={{ height: 3, width: phase === "live" ? `${progress}%` : "0%", background: T.GOLD, transition: "width .6s" }} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", flex: 1 }}>
        <div style={{ flex: "3 1 480px", minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px clamp(16px,4vw,40px)", textAlign: "center" }}>
          <div style={{ font: `500 11px ${M}`, letterSpacing: ".12em", color: "rgba(255,255,255,.55)", marginBottom: 22 }}>{phase !== "live" ? "NOT STARTED" : liveView ? "LIVE CONVERSATION · ABOUT 25 MINUTES" : `SECTION ${section + 1} OF 7 · ${VOH_SECTIONS[section].toUpperCase()}`}</div>
          {phase !== "live" ? (
            !consent ? (
              <div style={{ width: "100%", maxWidth: 640, textAlign: "left", color: T.NAVY }}>
                <h1 style={{ font: `600 26px ${P}`, color: "#fff", textAlign: "center", margin: "0 0 14px" }}>First, your consent</h1>
                <ConsentCard me={me} onSigned={(c) => setConsent(c)} />
              </div>
            ) : (
              <div style={{ maxWidth: 560 }}>
                <span aria-hidden="true" style={{ position: "relative", display: "inline-grid", placeItems: "center", width: 150, height: 150, marginBottom: 26 }}>
                  <span className="zorb-ring" /><span className="zorb-ring" style={{ animationDelay: "1.2s" }} />
                  <span style={{ width: 120, height: 120, borderRadius: 999, background: "radial-gradient(circle at 35% 30%, #2A5BD7, #101F39 70%)", display: "grid", placeItems: "center", boxShadow: "0 0 60px rgba(0,100,251,.35)" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/brand/kemi.png" alt="" style={{ width: 46, height: 46, objectFit: "contain" }} />
                  </span>
                </span>
                <h1 style={{ font: `600 clamp(26px,3.4vw,34px)/1.2 ${P}`, color: "#fff", margin: "0 0 12px" }}>Ready when you are{consent.participant.name ? `, ${consent.participant.name.split(" ")[0]}` : ""}</h1>
                <p style={{ font: `400 15px/1.65 ${D}`, color: "rgba(255,255,255,.75)", margin: "0 0 26px" }}>When you press Start, ZEON’s AI research assistant speaks first — it introduces itself, tells you why we’re doing this research, then leads a natural conversation and follows up on what you say. You just talk.</p>
                <button type="button" onClick={start} disabled={phase === "ending"} style={{ display: "inline-flex", alignItems: "center", gap: 10, font: `600 15px ${D}`, color: "#fff", background: T.BLUE, border: 0, borderRadius: 999, height: 56, padding: "0 30px" }}><Icon name="play" size={18} color="#fff" /> Start conversation</button>
                <ErrorText>{err}</ErrorText>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center", marginTop: 22, font: `400 12.5px ${D}`, color: "rgba(255,255,255,.7)" }}>
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><Icon name="mic" size={15} color={T.GOLD} /> {canVoice ? "Microphone on" : "Typing mode on this device"}</span>
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><Icon name="chat" size={15} color={T.GOLD} /> Headphones help</span>
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><Icon name="clock" size={15} color={T.GOLD} /> About 25 minutes</span>
                </div>
              </div>
            )
          ) : (
            <div style={{ width: "100%", maxWidth: 620 }}>
              <button type="button" aria-label={liveOn ? (mode === "paused" ? "Resume" : "Live call in progress") : mode === "speaking" ? "Skip to answering" : "Done talking"} onClick={tapOrb} style={{ position: "relative", display: "inline-grid", placeItems: "center", width: 190, height: 190, background: "transparent", border: 0, marginBottom: 22 }}>
                {active ? <><span className="zorb-ring" /><span className="zorb-ring" style={{ animationDelay: ".8s" }} /><span className="zorb-ring" style={{ animationDelay: "1.6s" }} /></> : null}
                <span style={{ width: 150, height: 150, borderRadius: 999, background: mode === "recording" || mode === "listening" ? "radial-gradient(circle at 35% 30%, #CEA561, #8A6B1F 75%)" : "radial-gradient(circle at 35% 30%, #2A5BD7, #101F39 72%)", display: "grid", placeItems: "center", boxShadow: "0 0 70px rgba(0,100,251,.35)", animation: mode === "thinking" || mode === "transcribing" || mode === "connecting" ? "zpulse 1.4s ease-in-out infinite" : undefined }}>
                  <span className="zbars" style={{ display: "flex", alignItems: "center", gap: 5, height: 46 }}>
                    {Array.from({ length: 7 }, (_, i) => <span key={i} style={{ height: 46, animationDuration: `${0.9 + i * 0.13}s`, animationDelay: `${i * 0.11}s`, animationPlayState: active ? "running" : "paused", background: mode === "recording" || mode === "listening" ? NAVYISH : T.GOLD }} />)}
                  </span>
                </span>
              </button>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", alignItems: "center", marginBottom: 8 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, font: `600 16px ${P}`, color: "#fff" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: mode === "speaking" ? T.GOLD : mode === "recording" ? "#2E9E5B" : "rgba(255,255,255,.5)" }} />{status}
                </span>
                {!liveView && section > 0 && mode === "speaking" ? <Tag>{VOH_SECTIONS[section].toUpperCase()}</Tag> : null}
              </div>
              <div style={{ font: `400 13px ${D}`, color: "rgba(255,255,255,.6)", minHeight: 20 }}>{hint || (liveOn ? liveHint : mode === "speaking" ? "Tap the circle to answer straight away" : mode === "recording" ? "Pause for a moment when you’re done — or tap the circle" : "")}</div>
              {cc || textMode ? (
                <div aria-live="polite" style={{ textAlign: "left", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 14, padding: "14px 16px", margin: "18px auto 0", maxWidth: 560 }}>
                  <div style={{ font: `500 10px ${M}`, letterSpacing: ".1em", color: T.GOLD, marginBottom: 6 }}>CAPTIONS · ZEON AI</div>
                  <div style={{ font: `400 14.5px/1.55 ${D}`, color: "#fff" }}>{aiText || "…"}</div>
                  {meText ? <><div style={{ font: `500 10px ${M}`, letterSpacing: ".1em", color: "rgba(255,255,255,.5)", margin: "10px 0 4px" }}>YOU</div><div style={{ font: `400 13.5px/1.55 ${D}`, color: "rgba(255,255,255,.8)" }}>{meText}</div></> : null}
                </div>
              ) : null}
              {!liveOn && (textMode || mode === "typing") ? (
                <form onSubmit={(e) => { e.preventDefault(); const t = typed.trim(); if (t && !liveRef.current && !["thinking", "transcribing", "connecting"].includes(mode)) { setTyped(""); sendTurn(t); } }} style={{ display: "flex", gap: 8, maxWidth: 560, margin: "14px auto 0" }}>
                  <input aria-label="Type your answer" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type your answer…" maxLength={3000}
                    style={{ flex: 1, minWidth: 0, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.18)", borderRadius: 999, padding: "12px 16px", font: `400 14px ${D}`, color: "#fff" }} />
                  <button type="submit" aria-label="Send answer" style={{ width: 46, height: 46, borderRadius: 999, border: 0, background: T.BLUE, display: "grid", placeItems: "center" }}><Icon name="arrow" size={16} color="#fff" /></button>
                </form>
              ) : null}
              <ErrorText>{err}</ErrorText>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", marginTop: 26 }}>
                {mode === "dropped" ? ctrl("Reconnect", reconnect, "play", true) : null}
                {sess?.voice || liveOn ? ctrl(muted ? "Mic off" : "Mic on", toggleMute, muted ? "micoff" : "mic", false, muted) : null}
                {mode !== "dropped" && mode !== "connecting" ? ctrl(mode === "paused" ? "Resume" : "Pause", togglePause, mode === "paused" ? "play" : "pause") : null}
                {ctrl(cc ? "CC on" : "CC off", () => setCc(!cc), "type", cc)}
                {!liveView ? ctrl("Skip this", () => sendTurn("", true), "skip") : null}
                {mode === "dropped" ? ctrl("Type instead", () => { setTextMode(true); textRef.current = true; setMode("typing"); setHint(""); }, "chat")
                  : mode !== "connecting" ? ctrl(textMode ? (sess?.live ? "Live voice" : "Use voice") : "Type instead", toggleText, textMode ? "mic" : "chat", textMode) : null}
                {ctrl("End", finish, "x", false, true)}
              </div>
            </div>
          )}
        </div>
        <aside style={{ flex: "1 1 280px", minWidth: 0, borderLeft: "1px solid rgba(255,255,255,.08)", padding: "28px 24px", background: "rgba(255,255,255,.02)" }}>
          {textMode && lines.length ? (
            <>
              <div style={{ font: `500 10.5px ${M}`, letterSpacing: ".12em", color: "rgba(255,255,255,.55)", marginBottom: 14 }}>TEXT CHAT</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: "60vh", overflowY: "auto" }}>
                {lines.map((l, i) => <div key={i} style={{ alignSelf: l.role === "user" ? "flex-end" : "flex-start", maxWidth: "90%", background: l.role === "user" ? "#0B3E9E" : "rgba(255,255,255,.08)", borderRadius: 12, padding: "9px 12px", font: `400 13px/1.5 ${D}`, color: "#fff" }}>{l.content}</div>)}
              </div>
            </>
          ) : (
            <>
              <div style={{ font: `500 10.5px ${M}`, letterSpacing: ".12em", color: "rgba(255,255,255,.55)", marginBottom: 14 }}>{liveView ? "WHAT WE’LL TALK ABOUT" : "CONVERSATION"}</div>
              {VOH_SECTIONS.map((s, i) => {
                const cur = phase === "live" && !liveView && i === section;
                return <div key={s} style={{ padding: "9px 12px", borderRadius: 9, background: cur ? "rgba(255,255,255,.12)" : "transparent", font: `${cur ? 600 : 400} 13.5px ${D}`, color: phase !== "live" || liveView ? "rgba(255,255,255,.62)" : i < section ? "rgba(255,255,255,.55)" : cur ? "#fff" : "rgba(255,255,255,.32)" }}>{s}</div>;
              })}
              <div style={{ height: 1, background: "rgba(255,255,255,.1)", margin: "18px 0" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 14, font: `400 12.5px/1.55 ${D}`, color: "rgba(255,255,255,.7)" }}>
                <div style={{ display: "flex", gap: 10 }}><Icon name="chat" size={18} color={T.GOLD} /><span>{liveView ? "This is a live call: the AI researcher speaks first, listens while it talks, and you can interrupt or pause to think anytime." : "The AI researcher speaks first and leads. Answer in your own words — it follows up on what you say."}</span></div>
                <div style={{ display: "flex", gap: 10 }}><Icon name="shield" size={18} color={T.GOLD} /><span>Say “pause”, “skip” or “stop” at any time, or use the buttons. Captions are off unless you turn them on.</span></div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

const NAVYISH = "#101F39";
