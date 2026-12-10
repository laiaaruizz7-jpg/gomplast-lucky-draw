import { createFileRoute } from "@tanstack/react-router";
import { Expand, Minimize, ShieldAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Brand } from "@/components/Brand";
import { DrawScreen } from "@/components/DrawScreen";
import { EventButton } from "@/components/EventButton";
import { ResetDialog } from "@/components/ResetDialog";
import { SetupScreen } from "@/components/SetupScreen";
import { WinnerDialog } from "@/components/WinnerDialog";
import { EVENT_TITLE } from "@/config/event";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  EMPTY_RAFFLE,
  analyseParticipants,
  applyWinner,
  getRandomIndex,
  getSpinTarget,
  loadRaffleState,
  prepareRaffle,
  resetRaffle,
  type RaffleState,
} from "@/lib/raffle";

const STORAGE_KEY = "gomplast-lucky-draw-v2";
const DEFAULT_PARTICIPANTS = [
  "Baena", "Pere", "Elena", "Óscar", "Miguel", "Juanjo", "Xavi", "Luis Alberto",
  "Bafode", "Alejandro", "Didac", "Bassi", "Laia", "Marc", "Alain", "Dani",
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gomplast Lucky Draw | Ruleta de Navidad" },
      {
        name: "description",
        content: "Ruleta navideña de Gomplast para el sorteo de premios de la cena de empresa.",
      },
      { property: "og:title", content: "Gomplast Lucky Draw | Ruleta de Navidad" },
      {
        property: "og:description",
        content: "Una ruleta festiva para celebrar los premios de la cena de empresa Gomplast.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GomplastLuckyDraw,
});

function GomplastLuckyDraw() {
  const [raffle, setRaffle] = useState<RaffleState>(EMPTY_RAFFLE);
  const [draft, setDraft] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundPromptOpen, setSoundPromptOpen] = useState(true);
  const [spinDuration, setSpinDuration] = useState(7200);
  const [currentWinner, setCurrentWinner] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isCreatingNewRaffle, setIsCreatingNewRaffle] = useState(false);
  const spinLock = useRef(false);
  const spinTimer = useRef<number | null>(null);
  const countdownTimer = useRef<number | null>(null);
  const noticeTimer = useRef<number | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // A shared URL takes priority over this device's local saved state.
    const sharedNames = new URLSearchParams(window.location.search).get("participants");
    if (sharedNames) {
      try {
        const parsed: unknown = JSON.parse(sharedNames);
        if (Array.isArray(parsed) && parsed.every((name) => typeof name === "string")) {
          const analysis = analyseParticipants(parsed.join("\n"));
          if (analysis.names.length >= 2 && analysis.duplicates.length === 0) {
            const sharedRaffle = prepareRaffle(EMPTY_RAFFLE, analysis.names);
            setRaffle(sharedRaffle);
            setDraft(analysis.names.join("\n"));
            setIsReady(true);
            return;
          }
        }
      } catch {
        // Ignore malformed shared links and fall back to the local saved state.
      }
    }

    let restored: RaffleState | null = null;
    try {
      restored = loadRaffleState(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      setStorageAvailable(false);
    }

    if (restored) {
      setRaffle(restored);
      setDraft(restored.participants.join("\n"));
    } else {
      const initialRaffle = prepareRaffle(EMPTY_RAFFLE, DEFAULT_PARTICIPANTS);
      setRaffle(initialRaffle);
      setDraft(DEFAULT_PARTICIPANTS.join("\n"));
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady || raffle.participants.length === 0) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(raffle));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [isReady, raffle]);

  useEffect(() => {
    const updateFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", updateFullscreen);
    return () => document.removeEventListener("fullscreenchange", updateFullscreen);
  }, []);

  useEffect(() => {
    return () => {
      if (spinTimer.current !== null) window.clearTimeout(spinTimer.current);
      if (countdownTimer.current !== null) window.clearTimeout(countdownTimer.current);
      if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
      if (audioContext.current && audioContext.current.state !== "closed") void audioContext.current.close();
    };
  }, []);

  function showNotice(message: string) {
    setNotice(message);
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4500);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else {
        showNotice("La pantalla completa no está disponible en este navegador.");
      }
    } catch {
      showNotice("No se ha podido activar la pantalla completa. Puedes continuar en esta ventana.");
    }
  }

  function handlePrepare() {
    const analysis = analyseParticipants(draft);
    if (analysis.names.length < 2) {
      setFormError("Escribe al menos 2 nombres, uno por línea.");
      return;
    }
    if (analysis.duplicates.length > 0) {
      setFormError(
        `Hay nombres repetidos (sin distinguir mayúsculas y minúsculas): ${analysis.duplicates
          .map((name) => `«${name}»`)
          .join(", ")}. Cada participante debe aparecer una sola vez.`,
      );
      return;
    }

    setRaffle((previous) =>
      prepareRaffle(isCreatingNewRaffle ? EMPTY_RAFFLE : previous, analysis.names),
    );
    setIsCreatingNewRaffle(false);
    // Keep participant names in the URL so sharing this address opens the
    // configured draw on another device, without relying on localStorage.
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set("participants", JSON.stringify(analysis.names));
    window.history.replaceState({}, "", shareUrl);
    setFormError(null);
    setRotation(0);
    setCurrentWinner(null);
    window.scrollTo(0, 0);
  }

  function handleEdit() {
    setIsCreatingNewRaffle(false);
    setDraft(raffle.participants.join("\n"));
    setFormError(null);
    setRaffle((previous) => ({ ...previous, view: "setup" }));
    window.scrollTo(0, 0);
  }

  function handleNewRaffle() {
    if (isSpinning || countdown !== null) return;
    setIsCreatingNewRaffle(true);
    setDraft("");
    setFormError(null);
    setRaffle((previous) => ({ ...previous, view: "setup" }));
    window.scrollTo(0, 0);
  }


  function getAudioContext() {
    try {
      if (!audioContext.current || audioContext.current.state === "closed") {
        const AudioContextClass =
          window.AudioContext ||
          (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return null;
        audioContext.current = new AudioContextClass();
      }
      return audioContext.current;
    } catch {
      return null;
    }
  }

  function scheduleTone(
    context: AudioContext,
    frequency: number,
    duration = 0.12,
    type: OscillatorType = "sine",
    volume = 0.22,
  ) {
    try {
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
      gain.gain.setValueAtTime(volume, now + Math.max(0.04, duration * 0.55));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      // Programar el sonido inmediatamente, incluso si resume() aún está pendiente.
      oscillator.start(now);
      oscillator.stop(now + duration + 0.03);
    } catch {
      // El sorteo continúa aunque el navegador no permita reproducir audio.
    }
  }

  function playTone(
    frequency: number,
    duration = 0.12,
    type: OscillatorType = "sine",
    volume = 0.22,
  ) {
    if (!soundEnabled) return;
    const context = getAudioContext();
    if (!context) return;

    if (context.state !== "running") {
      void context.resume().then(() => {
        if (context.state === "running" && soundEnabled) {
          scheduleTone(context, frequency, duration, type, volume);
        }
      }).catch(() => {
        showNotice("El navegador no ha permitido reproducir el sonido. Comprueba el modo silencio y el volumen del dispositivo.");
      });
      return;
    }
    scheduleTone(context, frequency, duration, type, volume);
  }

  function unlockAudioFromGesture() {
    const context = getAudioContext();
    if (!context) {
      showNotice("Este navegador no dispone de audio compatible. Abre la ruleta en Safari actualizado.");
      return false;
    }

    try {
      // iOS Safari y algunos navegadores integrados necesitan que se inicie
      // una fuente de audio dentro del propio gesto del usuario. Este buffer
      // es silencioso: desbloquea la salida sin producir un clic audible.
      if (context.state !== "running") {
        const silentBuffer = context.createBuffer(1, 1, context.sampleRate);
        const unlockSource = context.createBufferSource();
        unlockSource.buffer = silentBuffer;
        unlockSource.connect(context.destination);
        unlockSource.start(0);
      }

      // La llamada a resume() se ejecuta sincrónicamente dentro del clic.
      const resume = context.state === "running" ? Promise.resolve() : context.resume();
      void resume.then(() => {
        if (context.state !== "running") {
          showNotice("No se ha podido activar el audio. Comprueba el volumen y vuelve a pulsar «Permitir sonido».");
          return;
        }
        scheduleTone(context, 880, 0.42, "sine", 0.3);
      }).catch(() => {
        showNotice("El navegador ha bloqueado el audio. Comprueba los permisos del sitio y vuelve a intentarlo.");
      });
      return true;
    } catch {
      showNotice("No se ha podido activar el audio en este navegador.");
      return false;
    }
  }

  function toggleSound() {
    if (soundEnabled) {
      setSoundEnabled(false);
      return;
    }
    setSoundEnabled(true);
    unlockAudioFromGesture();
  }

  function playWinSound() {
    if (!soundEnabled) return;
    [523, 659, 784, 1047].forEach((frequency, index) => {
      window.setTimeout(() => playTone(frequency, 0.22, "triangle"), index * 115);
    });
  }

  function startWheelSpin() {
    const selectedIndex = getRandomIndex(raffle.remaining.length);
    const winner = raffle.remaining[selectedIndex];
    if (!winner) {
      spinLock.current = false;
      setCountdown(null);
      return;
    }

    const duration = reducedMotion ? 250 : 7200;
    const fullTurns = reducedMotion ? 0 : 6 + getRandomIndex(3);
    const target = getSpinTarget(rotation, selectedIndex, raffle.remaining.length, fullTurns);
    setIsSpinning(true);
    setSpinDuration(duration);
    setRotation(target);
    playTone(220, 0.35, "sawtooth");

    spinTimer.current = window.setTimeout(() => {
      setRaffle((previous) => applyWinner(previous, winner));
      setCurrentWinner(winner);
      setIsSpinning(false);
      spinLock.current = false;
      spinTimer.current = null;
      playWinSound();
    }, duration);
  }

  function handleSpin() {
    if (spinLock.current || isSpinning || countdown !== null || raffle.remaining.length === 0) return;

    spinLock.current = true;
    // Activar el contexto de audio desde el clic/tap inicial de la ruleta.
    unlockAudioFromGesture();
    setCountdown(3);
    playTone(660, 0.12, "triangle");

    let count = 3;
    const tick = () => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        playTone(count === 2 ? 587 : 784, 0.14, "triangle");
        countdownTimer.current = window.setTimeout(tick, 850);
      } else {
        setCountdown(null);
        playTone(880, 0.18, "triangle");
        startWheelSpin();
        countdownTimer.current = null;
      }
    };
    countdownTimer.current = window.setTimeout(tick, 850);
  }

  function handleReset() {
    setRaffle((previous) => resetRaffle(previous));
    setRotation(0);
    setCurrentWinner(null);
    setResetOpen(false);
  }

  const fullscreenControl = (
    <EventButton variant="ghost" size="small" onClick={toggleFullscreen}>
      {isFullscreen ? <Minimize size={17} /> : <Expand size={17} />}
      {isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
    </EventButton>
  );

  return (
    <div className="app-shell">
      <div className="ambient-glow ambient-glow-one" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-two" aria-hidden="true" />
      <div className="festive-specks" aria-hidden="true" />

      {!isReady ? (
        <main className="loading-screen">
          <Brand />
          <p>Preparando el sorteo…</p>
        </main>
      ) : raffle.view === "setup" ? (
        <SetupScreen
          draft={draft}
          error={formError}
          winnerCount={raffle.winners.length}
          isEditing={!isCreatingNewRaffle && raffle.participants.length > 0}
          onDraftChange={(value) => {
            setDraft(value);
            if (formError) setFormError(null);
          }}
          onPrepare={handlePrepare}
          onCancelEdit={() => {
            setIsCreatingNewRaffle(false);
            setRaffle((previous) => ({ ...previous, view: "draw" }));
            window.scrollTo(0, 0);
          }}
          fullscreenControl={fullscreenControl}
        />
      ) : (
        <DrawScreen
          raffle={raffle}
          rotation={rotation}
          isSpinning={isSpinning}
          spinDuration={spinDuration}
          isFullscreen={isFullscreen}
          countdown={countdown}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onSpin={handleSpin}
          onEdit={handleEdit}
          onNewRaffle={handleNewRaffle}
          onReset={() => setResetOpen(true)}
          onFullscreen={toggleFullscreen}
        />
      )}

      {soundPromptOpen && isReady && raffle.view === "draw" && (
        <div className="sound-permission-overlay" role="dialog" aria-modal="true" aria-labelledby="sound-permission-title">
          <div className="sound-permission-card">
            <div className="sound-permission-icon" aria-hidden="true">♫</div>
            <h2 id="sound-permission-title">¿Activar sonido?</h2>
            <p>Activa el sonido para escuchar la cuenta atrás, el giro de la ruleta y la celebración de cada ganador.</p>
            <div className="sound-permission-actions">
              <EventButton variant="primary" onClick={() => {
                setSoundEnabled(true);
                unlockAudioFromGesture();
                setSoundPromptOpen(false);
              }}>Permitir sonido</EventButton>
              <EventButton variant="ghost" onClick={() => setSoundPromptOpen(false)}>Continuar sin sonido</EventButton>
            </div>
          </div>
        </div>
      )}

      {currentWinner && (
        <WinnerDialog
          winner={currentWinner}
          prizeNumber={raffle.winners.indexOf(currentWinner) + 1}
          remainingCount={raffle.remaining.length}
          onDismiss={() => setCurrentWinner(null)}
        />
      )}

      <ResetDialog open={resetOpen} onOpenChange={setResetOpen} onConfirm={handleReset} />

      {!storageAvailable && (
        <div className="storage-notice" role="status">
          <ShieldAlert size={17} aria-hidden="true" />
          El almacenamiento no está disponible: el progreso solo se conservará en esta pestaña.
        </div>
      )}

      {notice && (
        <div className="app-toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
