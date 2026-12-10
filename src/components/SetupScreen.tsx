import { ArrowLeft, ListChecks, ShieldCheck, Sparkles, TriangleAlert, Users } from "lucide-react";
import { useMemo, type FormEvent } from "react";

import { Brand } from "@/components/Brand";
import { EventButton } from "@/components/EventButton";
import { EVENT_TITLE } from "@/config/event";
import { analyseParticipants } from "@/lib/raffle";

interface SetupScreenProps {
  draft: string;
  error: string | null;
  winnerCount: number;
  isEditing: boolean;
  onDraftChange: (value: string) => void;
  onPrepare: () => void;
  onCancelEdit: () => void;
  fullscreenControl: React.ReactNode;
}

export function SetupScreen({
  draft,
  error,
  winnerCount,
  isEditing,
  onDraftChange,
  onPrepare,
  onCancelEdit,
  fullscreenControl,
}: SetupScreenProps) {
  const analysis = useMemo(() => analyseParticipants(draft), [draft]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onPrepare();
  }

  return (
    <main className="setup-page">
      <header className="event-header setup-header">
        <Brand />
        {fullscreenControl}
      </header>

      <div className="setup-layout">
        <section className="setup-intro" aria-labelledby="setup-title">
          <div className="event-kicker">
            <Sparkles size={15} aria-hidden="true" />
            UNA NOCHE PARA RECORDAR
          </div>
          <h1 id="setup-title">{EVENT_TITLE}</h1>
          <p className="setup-lead">
            Que empiece la emoción. Prepara los nombres y deja que la ruleta haga su magia.
          </p>

          <ol className="setup-steps">
            <li>
              <span>1</span>
              <p>Escribe un nombre por línea.</p>
            </li>
            <li>
              <span>2</span>
              <p>Comprueba que no haya repetidos.</p>
            </li>
            <li>
              <span>3</span>
              <p>Gira la ruleta y celebra cada premio.</p>
            </li>
          </ol>
        </section>

        <section className="setup-card" aria-label="Configuración de participantes">
          <div className="setup-card-heading">
            <div>
              <span className="section-eyebrow">LISTA DEL SORTEO</span>
              <h2>{isEditing ? "Editar participantes" : "¿Quién participa?"}</h2>
            </div>
            <span className="participant-count">
              <Users size={17} aria-hidden="true" />
              {analysis.names.length}
            </span>
          </div>

          {isEditing && (
            <div className="edit-warning" role="note">
              <TriangleAlert size={20} aria-hidden="true" />
              <p>
                La nueva lista actualizará la ruleta. Se conserva {winnerCount === 1 ? "el premio entregado" : `el historial de ${winnerCount} premios entregados`} y quienes ya ganaron no volverán a participar.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="participants">Nombres de los participantes</label>
            <textarea
              id="participants"
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              placeholder={"María García\nJordi Puig\nAnna Soler"}
              rows={10}
              maxLength={5000}
              autoComplete="off"
              spellCheck={false}
              aria-describedby="participant-help participant-error"
              aria-invalid={Boolean(error)}
              autoFocus={!isEditing}
            />
            <div className="field-help" id="participant-help">
              <span>Un nombre por línea · Las líneas vacías se ignoran</span>
              <span>{analysis.names.length} detectados</span>
            </div>

            <div id="participant-error" aria-live="polite">
              {error && (
                <p className="form-error" role="alert">
                  <TriangleAlert size={18} aria-hidden="true" />
                  {error}
                </p>
              )}
            </div>

            <EventButton type="submit" size="large" className="prepare-button">
              <ListChecks size={22} aria-hidden="true" />
              Preparar sorteo
            </EventButton>
          </form>

          <div className="setup-footer">
            <span>
              <ShieldCheck size={16} aria-hidden="true" />
              Los datos se guardan solo en este dispositivo
            </span>
            {isEditing && (
              <button type="button" className="text-button" onClick={onCancelEdit}>
                <ArrowLeft size={16} aria-hidden="true" />
                Volver a la ruleta
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
