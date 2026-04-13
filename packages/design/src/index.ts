type PrimitiveTokenValue = string | number;
type TokenTree = {
  [key: string]: PrimitiveTokenValue | TokenTree;
};

export const designTokens = {
  colors: {
    wall: "#e1d1c6",
    primary: "#745849",
    primarySoft: "#e3bfac",
    secondary: "#755b00",
    secondaryContainer: "#fed977",
    secondaryInk: "#785d00",
    tertiary: "#994344",
    tertiarySoft: "#ffc6c4",
    surface: "#fff8f5",
    surfaceLow: "#fff1e8",
    surfaceMid: "#fcebdf",
    surfaceHigh: "#f6e5da",
    surfaceHighest: "#f0dfd4",
    ink: "#221a13",
    inkSoft: "#4d453f",
    outline: "#7f756e",
    outlineSoft: "#d0c4bc",
    white: "#ffffff",
    tape: "#b88d5e"
  },
  surfaces: {
    navGlass: "rgba(255, 248, 245, 0.7)",
    floatingGlass: "rgba(255, 248, 245, 0.78)",
    paper: "rgba(255, 248, 245, 0.94)",
    paperWarm: "rgba(255, 241, 232, 0.9)",
    paperRaised: "rgba(240, 223, 212, 0.92)",
    wallWash: "rgba(255, 255, 255, 0.18)"
  },
  radius: {
    xs: "2px",
    sm: "4px",
    md: "8px",
    lg: "14px",
    xl: "28px",
    pill: "999px"
  },
  shadow: {
    ambient: "0 12px 32px rgba(34, 26, 19, 0.06)",
    soft: "0 18px 48px rgba(84, 56, 45, 0.12)",
    floating: "0 24px 60px rgba(84, 56, 45, 0.14)",
    sticky: "0 10px 24px rgba(117, 91, 0, 0.14)",
    polaroid: "0 12px 32px rgba(34, 26, 19, 0.06)"
  },
  motion: {
    gentle: "220ms ease",
    lift: "320ms cubic-bezier(0.2, 0.9, 0.25, 1)",
    slow: "420ms ease",
    vinylSpin: "8s linear infinite"
  },
  spacing: {
    xxs: "6px",
    xs: "10px",
    sm: "14px",
    md: "20px",
    lg: "28px",
    xl: "40px",
    xxl: "64px",
    shell: "72px"
  },
  typography: {
    displayTracking: "-0.03em",
    eyebrowTracking: "0.16em"
  }
} as const;

function flattenTokens(tree: TokenTree, path: string[] = []): Array<[string, PrimitiveTokenValue]> {
  const entries: Array<[string, PrimitiveTokenValue]> = [];

  for (const [key, value] of Object.entries(tree)) {
    const nextPath = [...path, key];

    if (typeof value === "string" || typeof value === "number") {
      entries.push([`--ka-${nextPath.join("-")}`, value]);
      continue;
    }

    entries.push(...flattenTokens(value, nextPath));
  }

  return entries;
}

export function buildDesignCssVariables(tokens: TokenTree = designTokens): string {
  return flattenTokens(tokens)
    .map(([key, value]) => `${key}:${value};`)
    .join("");
}

export const designCssVariablesText = `:root{${buildDesignCssVariables()}}`;

export type DesignTokens = typeof designTokens;
