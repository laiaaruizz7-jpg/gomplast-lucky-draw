import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { RotateCcw, TriangleAlert } from "lucide-react";

import { EventButton } from "@/components/EventButton";

interface ResetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ResetDialog({ open, onOpenChange, onConfirm }: ResetDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="dialog-overlay" />
        <AlertDialog.Content className="confirm-card">
          <div className="confirm-icon" aria-hidden="true">
            <TriangleAlert size={28} />
          </div>
          <AlertDialog.Title>¿Reiniciar el sorteo?</AlertDialog.Title>
          <AlertDialog.Description>
            Se restaurará la lista configurada y se borrará todo el historial de ganadores. Esta
            acción no se puede deshacer.
          </AlertDialog.Description>
          <div className="confirm-actions">
            <AlertDialog.Cancel asChild>
              <EventButton variant="secondary">Cancelar</EventButton>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <EventButton variant="danger" onClick={onConfirm}>
                <RotateCcw size={18} aria-hidden="true" />
                Sí, reiniciar
              </EventButton>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
