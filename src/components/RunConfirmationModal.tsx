import { PaperButton, PaperDialog } from './diegetic/PaperDialog';

export type RunConfirmation = 'new_run' | 'daily' | 'abandon';

interface RunConfirmationModalProps {
  confirmation: RunConfirmation | null;
  onCancel: () => void;
  onConfirm: (confirmation: RunConfirmation) => void;
}

export function RunConfirmationModal({ confirmation, onCancel, onConfirm }: RunConfirmationModalProps) {
  return (
    <PaperDialog
      open={confirmation !== null}
      onClose={onCancel}
      size="sm"
      title={
        confirmation === 'abandon'
          ? 'Abbandoni la partita?'
          : confirmation === 'daily'
            ? 'Partita del giorno?'
            : 'Nuova partita?'
      }
      footer={
        <>
          <PaperButton onClick={onCancel}>Torna indietro</PaperButton>
          <PaperButton variant="danger" onClick={() => confirmation && onConfirm(confirmation)}>
            {confirmation === 'abandon' ? 'Abbandona' : 'Comincia'}
          </PaperButton>
        </>
      }
    >
      <p>La partita in corso viene cancellata. Record, mazzi e albo restano.</p>
    </PaperDialog>
  );
}
