import { Dialog } from "radix-ui";
import { Camera, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function MapSnapshot({
  capture,
  filename,
  toast,
}: {
  capture: () => Promise<Blob> | undefined;
  filename: string;
  toast: (msg: string) => void;
}) {
  const [photo, setPhoto] = useState<{ url: string; file: File } | null>(null),
    [pending, wait] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );
  async function prepare() {
    wait(true);
    try {
      const blob = await capture();
      if (!blob?.size) throw Error();
      setPhoto({
        url: URL.createObjectURL(blob),
        file: new File([blob], filename, { type: "image/png" }),
      });
    } catch {
      toast("Could not capture the map. Try again after it loads.");
    } finally {
      wait(false);
    }
  }
  return (
    <Dialog.Root
      open={!!photo}
      onOpenChange={(open) => {
        if (!open) setPhoto(null);
      }}
    >
      <button
        className="map-photo-button"
        ref={trigger}
        title="Share map snapshot"
        aria-label="Share map snapshot"
        disabled={pending}
        onClick={prepare}
      >
        <Camera />
        <span>Photo</span>
      </button>
      {photo && (
        <Dialog.Portal>
          <Dialog.Overlay className="snapshot-backdrop" />
          <Dialog.Content
            className="snapshot-sheet"
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              trigger.current?.focus();
            }}
          >
            <div>
              <Dialog.Title>Map snapshot</Dialog.Title>
              <Dialog.Close aria-label="Close snapshot">
                <X size={18} />
              </Dialog.Close>
            </div>
            <img src={photo.url} alt="Your snapshot of the island map" />
            <Dialog.Description>
              Share the PNG with a friend or save a copy.
            </Dialog.Description>
            <div className="board-actions">
              {navigator.canShare?.({ files: [photo.file] }) && (
                <button
                  className="primary"
                  onClick={async () => {
                    try {
                      await navigator.share({
                        files: [photo.file],
                        title: "Vibe Tribe",
                      });
                    } catch (e) {
                      if ((e as Error).name !== "AbortError")
                        toast("Use Download PNG to share the snapshot.");
                    }
                  }}
                >
                  Share image
                </button>
              )}
              {typeof ClipboardItem !== "undefined" &&
                navigator.clipboard?.write && (
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.write([
                          new ClipboardItem({ "image/png": photo.file }),
                        ]);
                        toast("Snapshot copied. Paste it into your message.");
                      } catch {
                        toast(
                          "Use Download PNG to save or share the snapshot.",
                        );
                      }
                    }}
                  >
                    Copy image
                  </button>
                )}
              <a href={photo.url} download={filename}>
                Download PNG
              </a>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
}
