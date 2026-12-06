import { useEffect, useState } from "react";

export function RoomShare({ room, work, initialProject, toast, demo }: any) {
  const [qr, setQr] = useState(
      demo ? "" : "/api/v1/portfolio-qr/" + encodeURIComponent(room.id),
    ),
    [project, select] = useState(
      initialProject ? String(work.indexOf(initialProject)) : "",
    ),
    [error, fail] = useState("");
  const url = new URL("/p/" + encodeURIComponent(room.id), location.origin)
    .href;
  const embed = new URL(
    "/embed/" + encodeURIComponent(room.id),
    location.origin,
  );
  const selected = project === "" ? null : work[Number(project)];
  if (selected) {
    embed.searchParams.set("work", selected.name);
    embed.searchParams.set("source", selected.url);
  }
  const snippet =
    '<iframe title="Vibe Tribe project" src="' +
    embed.href.replace(/&/g, "&amp;") +
    '" width="100%" height="340" loading="lazy" style="border:0"></iframe>';
  useEffect(() => {
    if (!demo) return;
    let mounted = true;
    import("qrcode")
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(url, {
          width: 320,
          margin: 4,
          errorCorrectionLevel: "M",
          color: { dark: "#183f32", light: "#ffffff" },
        }),
      )
      .then((v) => {
        if (mounted) setQr(v);
      })
      .catch(() => {
        if (mounted) fail("Could not generate the QR code.");
      });
    return () => {
      mounted = false;
    };
  }, [url, demo]);
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast(label + " copied");
    } catch {
      fail("Select and copy the text in the field below.");
    }
  }
  return (
    <section className="room-share" aria-label="Share this portfolio">
      <div>
        {qr && (
          <>
            <img
              width="144"
              height="144"
              src={qr}
              onError={() =>
                fail(
                  "QR code unavailable. Copy the portfolio link or reopen sharing to retry.",
                )
              }
              alt={"Portfolio QR code for " + room.name}
            />
            <a href={qr} download={room.id + "-portfolio-qr.png"}>
              Download QR code
            </a>
          </>
        )}
      </div>
      <div>
        <h3>Share {room.name}</h3>
        <label>
          Public portfolio link
          <input readOnly value={url} onFocus={(e) => e.target.select()} />
        </label>
        <div className="board-actions">
          <button onClick={() => copy(url, "Link")}>Copy link</button>
          {typeof navigator.share === "function" && (
            <button
              onClick={async () => {
                try {
                  await navigator.share({
                    title: room.name + " · Vibe Tribe",
                    url,
                  });
                } catch (e) {
                  if ((e as Error).name !== "AbortError")
                    fail("Choose WhatsApp or copy the link to share.");
                }
              }}
            >
              Share to an app
            </button>
          )}
          <a
            href={
              "https://wa.me/?text=" +
              encodeURIComponent(room.name + " · " + url)
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        </div>
        <details>
          <summary>Embed a project</summary>
          <label>
            Project to embed
            <select value={project} onChange={(e) => select(e.target.value)}>
              <option value="">Whole portfolio</option>
              {work.map((w: any, i: number) => (
                <option key={i} value={String(i)}>
                  {w.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Embed code
            <textarea
              readOnly
              rows={3}
              value={snippet}
              onFocus={(e) => e.target.select()}
            />
          </label>
          <div className="board-actions">
            <button onClick={() => copy(snippet, "Embed code")}>
              Copy embed
            </button>
            <a href={embed.href} target="_blank" rel="noopener noreferrer">
              Preview embed
            </a>
          </div>
        </details>
        {error && <p role="status">{error}</p>}
      </div>
    </section>
  );
}
