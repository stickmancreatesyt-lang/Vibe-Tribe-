import { notFound } from "next/navigation";
import { transaction } from "../../../lib/db";
import { profileFor } from "../../../lib/portfolios";
export const dynamic = "force-dynamic";
export default async function ProjectEmbed({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ work?: string; source?: string }>;
}) {
  const slug = (await params).slug.replaceAll("%20", " ");
  const room = await transaction(
    "live",
    (s) => s.rooms.find((r: any) => r.id === slug),
    false,
  );
  if (!room) notFound();
  const profile = profileFor(room),
    { work, source } = await searchParams;
  const project =
    work &&
    (profile?.work ?? room.work ?? []).find(
      (w: any) => w.name === work && (!source || w.url === source),
    );
  if (work && !project) notFound();
  const image =
    project?.image ??
    profile?.image ??
    (room.image
      ? "/api/v1/image/" + encodeURIComponent(room.image)
      : "/" + room.art + ".webp");
  const path =
    "/p/" +
    encodeURIComponent(slug) +
    (project
      ? "?" +
        new URLSearchParams({
          work: project.name,
          source: project.url,
        }).toString()
      : "");
  return (
    <article className="project-embed">
      <img src={image} alt="" />
      <div>
        <small>{room.name} · Vibe Tribe</small>
        <h1>{project?.name ?? room.name}</h1>
        <p>{project?.description ?? profile?.introduction ?? room.story}</p>
        <a href={path} target="_blank" rel="noopener noreferrer">
          Open portfolio ↗
        </a>
      </div>
    </article>
  );
}
