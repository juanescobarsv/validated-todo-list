import { useEffect, useRef, type RefObject } from "react";

interface DeleteModalProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Gets focus on close when the element that opened the dialog is gone. */
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

const DeleteModal = ({
  visible,
  onConfirm,
  onCancel,
  fallbackFocusRef,
}: DeleteModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!visible) return;
    const opener = document.activeElement as HTMLElement | null;
    const fallback = fallbackFocusRef?.current;
    // showModal() makes the page behind the dialog inert, so Tab cannot reach it.
    dialogRef.current?.showModal();
    cancelRef.current?.focus();
    return () => {
      // A confirmed delete has removed the button that opened the dialog.
      // The fallback can be far up a long list; the page stays where the user is.
      (opener?.isConnected ? opener : fallback)?.focus({ preventScroll: true });
    };
  }, [visible, fallbackFocusRef]);

  if (!visible) return null;

  return (
    <dialog
      ref={dialogRef}
      className="modal-content"
      aria-labelledby="delete-modal-title"
      // The browser closes the dialog on Escape.
      onClose={onCancel}
    >
      <h3 id="delete-modal-title">Confirm Deletion</h3>
      <p>Are you sure you want to delete this task?</p>
      <div className="modal-actions">
        <button className="modal-button confirm" onClick={onConfirm}>
          Yes, Delete
        </button>
        <button
          ref={cancelRef}
          className="modal-button cancel"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </dialog>
  );
};

export default DeleteModal;
