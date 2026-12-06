import { useRef, useState } from "react";
import { Cable, FileImage, KeyRound, Upload, Download } from "lucide-react";

export function CreationRoutes({
  connected,
  openDraft,
  createDraft,
}: {
  connected: boolean;
  openDraft: (d: any) => void;
  createDraft: (data: any) => Promise<any>;
}) {
  const [route, select] = useState(0),
    [pending, setPending] = useState(false),
    [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null),
    uploading = useRef(false);
  async function createFromFile(file?: File) {
    if (!file || !connected || uploading.current) return;
    setError("");
    if (file.size > 5242880) {
      setError("Choose a PNG up to 5 MiB.");
      return;
    }
    uploading.current = true;
    setPending(true);
    try {
      const png = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () =>
          reject(Error("Could not read this file. Choose it again."));
        reader.readAsDataURL(file);
      });
      openDraft(await createDraft({ png }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not upload this image.");
    } finally {
      uploading.current = false;
      setPending(false);
    }
  }
  return (
    <section className="creation-routes">
      <h3>Three ways to build a room</h3>
      <div className="route-choices">
        {[Cable, KeyRound, FileImage].map((Icon, i) => (
          <button key={i} aria-pressed={i === route} onClick={() => select(i)}>
            <Icon />
            {["MCP agent", "API key", "PDF and image"][i]}
          </button>
        ))}
      </div>
      <div className="route-body">
        {route === 0 ? (
          <>
            <h4>Build with your agent</h4>
            <p>
              Add the server address in your MCP client, link your member
              account, then ask it to call <code>room_template</code> and{" "}
              <code>create_draft</code>. The result appears in your private
              drafts.
            </p>
            <code className="route-url">{location.origin}/mcp</code>
          </>
        ) : route === 1 ? (
          <>
            <h4>Send room data with your key</h4>
            <p>
              Generate a member key under agent access. Read the template with
              that key, save its example or your design as room.json, then send it to create a
              private draft.
            </p>
            <pre>
              {
                ['curl -fsS -H "Authorization: Bearer $VIBE_KEY" '+location.origin+'/api/v1/template', '', 'curl -fsS -H "Authorization: Bearer $VIBE_KEY" -H "Content-Type: application/json" --data @room.json '+location.origin+'/api/v1/drafts'].join('\n')
              }
            </pre>
          </>
        ) : (
          <>
            <h4>Illustrate your island</h4>
            <p>
              Give the art brief to your agent, then upload its 1024 × 1024
              transparent PNG. You can place the mainframe and finish the
              portfolio in the resulting draft.
            </p>
            {connected ? (
              <div className="route-files">
                <a href="/api/v1/art-brief.pdf" download>
                  <Download />
                  Download agent PDF
                </a>
                <a href="/api/v1/guide.png" download>
                  PNG template
                </a>
                <button
                  disabled={pending}
                  onClick={() => input.current?.click()}
                >
                  <Upload />
                  {pending ? "Creating draft…" : "Upload PNG to create draft"}
                </button>
                <input
                  aria-label="Upload room artwork"
                  ref={input}
                  type="file"
                  hidden
                  accept="image/png"
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    e.currentTarget.value = "";
                    void createFromFile(file);
                  }}
                />
              </div>
            ) : (
              <p className="route-lock">
                Verify an MCP or API-key connection to unlock downloads and
                uploads.
              </p>
            )}
            {error && <p role="alert">{error}</p>}
          </>
        )}
      </div>
    </section>
  );
}
