// The same pigments identify a project on the map, inside its buildings and in its portfolio.
export const islandThemes = [
  {
    name: "Studio scarlet",
    primary: "#d63226",
    secondary: "#ff7157",
    roof: "#393137",
    accent: "#ff4935",
  },
  {
    name: "Launch orange",
    primary: "#d74a25",
    secondary: "#ff8052",
    roof: "#424954",
    accent: "#ff5d32",
  },
  {
    name: "Workshop violet",
    primary: "#8241a2",
    secondary: "#c48cd8",
    roof: "#493255",
    accent: "#b377d2",
  },
  {
    name: "Athletic blue",
    primary: "#247ead",
    secondary: "#61bcd6",
    roof: "#293949",
    accent: "#55aeda",
  },
  {
    name: "Garden coral",
    primary: "#cb5052",
    secondary: "#ff9987",
    roof: "#773d3d",
    accent: "#ff796d",
  },
  {
    name: "Tomato and leaf",
    primary: "#63952b",
    secondary: "#a9c538",
    roof: "#3e582e",
    accent: "#ee4130",
  },
  {
    name: "Architectural glass",
    primary: "#33898c",
    secondary: "#a8d9d3",
    roof: "#37535a",
    accent: "#89cfcf",
  },
  {
    name: "Switchboard yellow",
    primary: "#b47c00",
    secondary: "#ffd64e",
    roof: "#654729",
    accent: "#ffca14",
  },
  {
    name: "Crane gold",
    primary: "#cd8500",
    secondary: "#ffbe19",
    roof: "#484141",
    accent: "#ffba14",
  },
  {
    name: "Archive burgundy",
    primary: "#832a38",
    secondary: "#b37947",
    roof: "#482829",
    accent: "#d8a34d",
  },
] as const;
const plazaTheme = {
  name: "Garden green",
  primary: "#326b57",
  secondary: "#8bb680",
  roof: "#3a594c",
  accent: "#e6b35e",
};
export function islandTheme(art: number) {
  return Number.isInteger(art) && art > 0
    ? islandThemes[(art - 1) % islandThemes.length]
    : plazaTheme;
}
