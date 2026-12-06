import { profileFor } from "../portfolios";
import { districtBuildings, type ChapterKey } from "./district-layout";
export * from "./district-layout";
export function districtContent(r: any, key: ChapterKey) {
  const p = profileFor(r);
  const work = p?.work || r.work || [];
  const journal =
    p?.journal ||
    (typeof r.updates === "string" ? r.updates.split(/\r?\n/).filter(Boolean) : r.updates ?? []).map((u: any) =>
      typeof u === "string" ? { title: "From the maker", text: u } : u,
    );
  const blocks: Record<
    ChapterKey,
    {
      title: string;
      text: string;
      image?: string;
      items?: {
        title: string;
        text: string;
        image?: string;
        date?: string;
        kind?: string;
      }[];
    }
  > = {
    welcome: {
      title: p?.introduction || r.name,
      text: r.story,
      image: p?.image,
      items: [
        {
          title: "Their corner of the world",
          text: r.category + (r.country ? " · " + r.country : ""),
        },
      ],
    },
    founder: {
      title: "Meet " + (p?.founder || r.founder || r.name),
      text: p?.problem || r.problem || r.story,
      items: [
        {
          title: "Who they build for",
          text:
            p?.audience || r.audience || "Discover their work in the gallery.",
        },
      ],
    },
    work: {
      title: "Made here. Shared with you.",
      text: "Step closer to explore the projects and experiences this maker has created.",
      items: work.map((w: any) => ({
        title: w.name,
        text: w.detail || w.description || r.story,
        image: w.image,
      })),
    },
    product: {
      title: "How it works",
      text: p?.problem || r.problem || r.story,
      image: p?.gallery[1] || p?.image,
      items: [
        {
          title: "Access & pricing",
          text: p?.price || r.price || "Ask the maker for current pricing.",
        },
        ...(p?.highlights || []).map((text) => ({ title: text, text: "" })),
      ],
    },
    news: {
      title: "From the studio",
      text: p ? "The latest dated notes from the maker’s public website." : "Updates shared by the team.",
      items: journal.map((j: any) => ({
        title: j.title,
        text: j.text || j.body || "",
        date: j.date,
        kind: j.kind,
      })),
    },
    milestones: {
      title: "A growing story",
      text: "A garden for the moments that shape this project.",
      items: journal
        .filter((j: any) => j.kind !== "Website snapshot")
        .map((j: any) => ({
          title: j.title,
          text: j.text,
          date: j.date,
          kind: j.kind,
        })),
    },
    community: {
      title: "Find your people",
      text: p?.audience || r.audience || r.story,
      items: [
        {
          title: "What brings them together",
          text: (p?.highlights || [r.category]).join(" · "),
        },
        {
          title: "Your next discovery",
          text: "Follow the garden paths to meet another maker, or save this island to return later.",
        },
      ],
    },
    contact: {
      title: "Keep the connection",
      text:
        r.availability ||
        "Save this island or share its permanent Vibe Tribe address with someone who would love it.",
      items: [
        {
          title: "Public contact",
          text: r.contact || r.url || "No public contact has been supplied.",
        },
      ],
    },
  };
  const b = r.design?.buildings.find((b: {slot:number}) => districtBuildings[b.slot]?.key === key);
  return b?.description ? {...blocks[key], title:b.name, text:b.description} : blocks[key];
}
