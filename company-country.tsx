import { companyOrigins } from "../lib/company-origins";

const flagCodes: Record<string, string> = {
  Belgium: "BE", Canada: "CA", India: "IN", Netherlands: "NL", Poland: "PL",
  Thailand: "TH", "United States": "US", "Bosnia and Herzegovina": "BA",
};

export function CountryFrame({ country }: { country?: string }) {
  return <span className="country-frame" data-flag={flagCodes[country ?? ""] || "neutral"} aria-hidden="true" />;
}

export function CompanyCountry({ room, source = false }: {
  room: { id: string; owner?: string; country?: string }; source?: boolean;
}) {
  const origin = room.owner === "seed" ? companyOrigins[room.id] : undefined;
  const code = flagCodes[room.country || ""];
  const flag = code && String.fromCodePoint(...[...code].map(c => c.charCodeAt(0) + 127397));
  const content = <>{flag && <b aria-hidden="true">{flag}</b>}<span className="country-text">{room.country || "Country unconfirmed"}</span></>;
  return source && origin?.source
    ? <a className="company-country country-source" href={origin.source} target="_blank" rel="noreferrer" title={origin.note} aria-label={origin.note + " View source."}>{content} ↗</a>
    : <span className="company-country">{content}</span>;
}
