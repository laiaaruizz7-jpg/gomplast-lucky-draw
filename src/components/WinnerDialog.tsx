import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, PartyPopper, Sparkles, Trophy } from "lucide-react";
import type { CSSProperties } from "react";

import { EventButton } from "@/components/EventButton";

const CONFETTI_COLORS = [
  "var(--confetti-sky)",
  "var(--confetti-orange)",
  "var(--confetti-cream)",
  "var(--confetti-pink)",
  "var(--confetti-green)",
];
const CONFETTI = Array.from({ length: 48 }, (_, index) => index);

interface WinnerDialogProps {
  winner: string;
  prizeNumber: number;
  remainingCount: number;
  onDismiss: () => void;
}

export function WinnerDialog({ winner, prizeNumber, remainingCount, onDismiss }: WinnerDialogProps) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onDismiss()}>
      <Dialog.Portal>
        <Dialog.Overlay className="winner-overlay">
          <div className="confetti" aria-hidden="true">
            {CONFETTI.map((piece) => {
              const style: CSSProperties = {
                left: `${(piece * 37) % 100}%`,
                animationDelay: `${-((piece % 14) * 0.24)}s`,
                animationDuration: `${3.4 + (piece % 5) * 0.35}s`,
                background: CONFETTI_COLORS[piece % CONFETTI_COLORS.length],
              };
              return <span key={piece} style={style} />;
            })}
          </div>

          <Dialog.Content
            className="winner-card"
            onPointerDownOutside={(event) => event.preventDefault()}
          >
            <div className="winner-emblem" aria-hidden="true">
              <Trophy size={38} strokeWidth={1.7} />
              <Sparkles className="winner-emblem-spark" size={20} />
            </div>
            <p className="winner-prize">PREMIO N.º {prizeNumber}</p>
            <Dialog.Title className="winner-congrats">¡ENHORABUENA!</Dialog.Title>
            <Dialog.Description className="winner-name">{winner}</Dialog.Description>
            <div className="winner-divider" aria-hidden="true">
              <span />
              <PartyPopper size={22} />
              <span />
            </div>
            <p className="winner-remaining">
              {remainingCount === 0
                ? "No quedan participantes: el sorteo ha terminado"
                : `${remainingCount} ${remainingCount === 1 ? "participante queda" : "participantes quedan"} en la ruleta`}
            </p>
            <Dialog.Close asChild>
              <EventButton size="large" className="winner-next">
                Siguiente sorteo
                <ArrowRight size={22} aria-hidden="true" />
              </EventButton>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
