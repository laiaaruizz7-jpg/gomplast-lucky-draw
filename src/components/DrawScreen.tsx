import {
  Expand,
  Gift,
  Plus,
  Minimize,
  Pencil,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";

import { Brand } from "@/components/Brand";
import { EventButton } from "@/components/EventButton";
import { RaffleWheel } from "@/components/RaffleWheel";
import { EVENT_TITLE } from "@/config/event";
import type { RaffleState } from "@/lib/raffle";

interface DrawScreenProps {
  raffle: RaffleState;
  rotation: number;
  isSpinning: boolean;
  spinDuration: number;
  isFullscreen: boolean;
  countdown: number | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSpin: () => void;
  onEdit: () => void;
  onNewRaffle: () => void;
  onReset: () => void;
  onFullscreen: () => void;
}

export function DrawScreen({
  raffle,
  rotation,
  isSpinning,
  spinDuration,
  isFullscreen,
  countdown,
  soundEnabled,
  onToggleSound,
  onSpin,
  onEdit,
  onNewRaffle,
  onReset,
  onFullscreen,
}: DrawScreenProps) {
  const isComplete = raffle.remaining.length === 0;

  return (
    <main className="draw-page">
      <header className="event-header draw-header">
        <Brand />
        <h1>{EVENT_TITLE}</h1>
        <div className="header-actions">
          <EventButton
            className="sound-toggle"
            variant="ghost"
            size="small"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Silenciar sonidos" : "Activar sonidos"}
            title={soundEnabled ? "Silenciar sonidos" : "Activar sonidos"}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </EventButton>
          <EventButton variant="ghost" size="small" onClick={onFullscreen}>
            {isFullscreen ? <Minimize size={17} /> : <Expand size={17} />}
            <span>Pantalla completa</span>
          </EventButton>
          <EventButton className="admin-control" variant="ghost" size="small" onClick={onEdit} disabled={isSpinning || countdown !== null}>
            <Pencil size={16} />
            Editar participantes
          </EventButton>
          <EventButton
            className="new-raffle-button"
            variant="ghost"
            size="small"
            onClick={onNewRaffle}
            disabled={isSpinning || countdown !== null}
            aria-label="Crear un nuevo sorteo"
            title="Crear un nuevo sorteo"
          >
            <Plus size={19} />
          </EventButton>
          <EventButton className="admin-control" variant="ghost" size="small" onClick={onReset} disabled={isSpinning || countdown !== null}>
            <RotateCcw size={16} />
            Reiniciar sorteo
          </EventButton>
        </div>
      </header>

      <div className="draw-layout">
        <section className="wheel-stage" aria-label="Zona del sorteo">
          <div className="draw-status">
            <span className="section-eyebrow">
              {isComplete ? "TODOS LOS PREMIOS ENTREGADOS" : ""}
            </span>
            <h2>
              {isComplete
                ? "Sorteo completado"
                : raffle.remaining.length === 1
                  ? "Último participante"
                  : `${raffle.remaining.length} participantes en juego`}
            </h2>
          </div>

          {isComplete ? (
            <div className="completion-card">
              <div className="completion-icon" aria-hidden="true">
                <Trophy size={58} strokeWidth={1.5} />
                <Sparkles size={25} className="completion-spark" />
              </div>
              <h3>¡Una noche de ganadores!</h3>
              <p>
                Se han entregado {raffle.winners.length} premios. Puedes consultar aquí el historial
                completo de ganadores.
              </p>
              <EventButton variant="secondary" onClick={onReset}>
                <RotateCcw size={18} aria-hidden="true" />
                Empezar un nuevo sorteo
              </EventButton>
            </div>
          ) : (
            <>
              <div className="wheel-scene">
                <RaffleWheel
                  participants={raffle.remaining}
                  rotation={rotation}
                  isSpinning={isSpinning}
                  spinDuration={spinDuration}
                  onSpin={onSpin}
                  disabled={isSpinning || countdown !== null}
                />
              </div>
              {countdown !== null && (
                <div className="countdown-overlay" role="status" aria-live="assertive">
                  <span key={countdown}>{countdown}</span>
                </div>
              )}
              {isSpinning && (
                <p className="spin-status" id="spin-status" aria-live="polite">
                  La ruleta está eligiendo al próximo ganador…
                </p>
              )}
            </>
          )}
        </section>

        <aside className="history-panel" aria-labelledby="history-title">
          <div className="history-heading">
            <div>
              <h2 id="history-title">Ganadores</h2>
            </div>
            <span className="history-total"><strong>{String(raffle.winners.length).padStart(2, "0")}</strong><small>PREMIOS</small></span>
          </div>

          {raffle.winners.length === 0 ? (
            <div className="history-empty">
              <span className="history-empty-mark" aria-hidden="true">—</span>
              <p>La lista está por estrenarse</p>
              <span>El primer ganador aparecerá aquí.</span>
            </div>
          ) : (
            <ol className="winner-list">
              {raffle.winners.map((winner, index) => (
                <li key={winner}>
                  <span className="winner-rank">{String(index + 1).padStart(2, "0")}</span>
                  <span className="winner-list-name">{winner}</span>
                  <span className="winner-award" aria-label="Premio entregado"><Gift size={17} strokeWidth={2} /></span>
                </li>
              ))}
            </ol>
          )}

          <div className="history-footer">
            <span className="history-live-dot" aria-hidden="true" />
            <span>
              {raffle.remaining.length} {raffle.remaining.length === 1 ? "participante sigue en juego" : "participantes siguen en juego"}
            </span>
          </div>
        </aside>
      </div>
    </main>
  );
}
