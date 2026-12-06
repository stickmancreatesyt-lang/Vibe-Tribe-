import { profileFor } from "./portfolios";
import type { RoomDesign } from "./room-design";

type Work = { name: string; description?: string; detail?: string };
type Update = { title?: string; text?: string; body?: string; date?: string };
type Island = {
  design?: RoomDesign;
  name: string;
  story?: string;
  founder?: string;
  audience?: string;
  problem?: string;
  country?: string;
  price?: string;
  contact?: string;
  url?: string;
  category?: string;
  work?: Work[];
  updates?: string | (string | Update)[];
};

export const streetQuestions = [
  "What are you building?",
  "Who is it for?",
  "What should I see?",
  "What’s new?",
];

function words(text: string): string[] {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[’']/g, "")
      .match(/[a-z0-9]+/g) || []
  );
}

export function neighbourReply(room: Island, question: string) {
  const profile = profileFor(room);
  const work = profile?.work ?? room.work ?? [];
  const news: Update[] =
    profile?.journal ??
    (typeof room.updates === "string" ? room.updates.split(/\r?\n/).filter(Boolean) : room.updates ?? []).map((u) => (typeof u === "string" ? { text: u } : u));
  const terms = words(question);
  const q = terms.join(" ");
  const about = [room.story, profile?.problem || room.problem]
    .filter((v, i, all) => v && all.indexOf(v) === i)
    .join(" ");
  const recommend = (w: Work) =>
    [w.name + ".", w.description || w.detail].filter(Boolean).join(" ");
  if (
    /\b(price|priced|pricing|cost|costs|charge|charges|paid|free|subscription|plans?)\b|how much/.test(
      q,
    )
  )
    return (
      profile?.price ||
      room.price ||
      "The studio hasn’t published a price. The Contact Pavilion has their public contact details."
    );
  if (
    /\b(founder|founded|creator|owner|maker|team)\b|\bwho (made|makes|built|created|runs|started|is behind)\b/.test(
      q,
    )
  ) {
    const maker = profile?.founder || room.founder;
    return maker
      ? `The portfolio credits ${maker}. You can explore their story in the Founder’s Studio.`
      : "The maker hasn’t added a name to the portfolio yet.";
  }
  if (
    /\b(audience|users?|customers?|beginners?|professionals?)\b|who.*\b(for|use|benefit|help|serves?)\b|built for/.test(
      q,
    )
  )
    return (
      profile?.audience ||
      room.audience ||
      "The studio hasn’t described its audience yet."
    );
  if (
    /\b(contact|email|website|url)\b|\b(get in touch|reach (the|them)|website link)\b/.test(
      q,
    )
  )
    return room.contact || room.url
      ? `You can reach the studio at ${room.contact || room.url}. It’s also in the Contact Pavilion.`
      : "The studio hasn’t listed a public contact yet.";
  if (/\b(country|location|based|where.*from)\b/.test(q))
    return room.country
      ? `${room.name} lists ${room.country} as its home country.`
      : "The studio hasn’t confirmed a home country.";
  if (
    /\b(latest|new|news|updates?|recent|recently|launched|changed|happening)\b/.test(
      q,
    )
  ) {
    const item = [...news].sort((a, b) =>
      (b.date || "").localeCompare(a.date || ""),
    )[0];
    return item
      ? [
          item.title,
          item.text || item.body,
          item.date && `From the studio notes, ${item.date}.`,
        ]
          .filter(Boolean)
          .join(" ")
      : "There are no updates in the island’s journal yet.";
  }
  if (
    /\b(gallery|examples?|featured|showcase|recommend|recommendation|visit|explore|see|portfolio)\b|what.*\b(made|built)\b/.test(
      q,
    )
  ) {
    if (room.design?.layout === "placed") {
      const place = room.design.buildings.find(b => b.slot === 2) ?? room.design.buildings[0];
      if (place) return `I’d start at ${place.name}. ${place.description || room.story || "You can read the company’s story inside."}`;
    }
    return work[0]
      ? `I’d start in the Work Gallery. Look for ${recommend(work[0])}`
      : `Start at the Welcome House for the story behind ${room.name}, then visit the Product Lab.`;
  }
  if (/\b(problem|mission|solve|solves|purpose|helps?)\b/.test(q))
    return (
      profile?.problem ||
      room.problem ||
      room.story ||
      `The Welcome House introduces ${room.name}.`
    );

  if (
    /\b(features?|capabilities|tools?)\b|what (can|could) (it|i|we)|how (do|can) i (start|use)/.test(
      q,
    )
  ) {
    if (profile?.highlights.length)
      return `On ${room.name} island we show ${profile.highlights.join(", ")}. You can try the Product Lab for the details.`;
    return about || "Start at the Welcome House and explore the Product Lab.";
  }
  // Look up specific exhibits by the words on their portfolio cards.
  const searchWords = [
    ...new Set(
      terms.filter(
        (w) =>
          w.length > 2 &&
          !/^(the|and|for|your|you|how|can|tell|about|more|what|does|this|that|have|their|with|please|project|from|are|work|works|they)$/.test(
            w,
          ),
      ),
    ),
  ];
  const matches = work
    .map((w) => {
      const title = words(w.name),
        description = words(w.description || w.detail || "");
      return {
        w,
        score: searchWords.reduce(
          (n, word) =>
            n + (title.includes(word) ? 3 : description.includes(word) ? 1 : 0),
          0,
        ),
      };
    })
    .sort((a, b) => b.score - a.score);
  if (matches[0]?.score >= 2) return recommend(matches[0].w);
  if (
    /\b(overview|story)\b|what (is|are|does).*(project|island|studio|building|build|do|about)|how (does|do).*work|tell me (more|about)|what.*(you|they) (do|make|build)/.test(
      q,
    ) ||
    (terms.length <= words(room.name).length + 4 &&
      words(room.name).every((w) => terms.includes(w)))
  )
    return about
      ? `Our project is ${room.name}. ${about}`
      : `This is ${room.name}, a ${room.category || "community"} project. The team is still filling in its story.`;
  if (/^(hi|hello|hey|thanks|thank you)\b/.test(q))
    return `Good to meet you! What would you like to know about ${room.name}?`;
  return "I don’t have that detail in the island’s portfolio. I can tell you about the project, its audience, featured work, pricing or studio updates.";
}
