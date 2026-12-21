const face = (family: string, file: string, range: string) =>
  `@font-face{font-family:"${family}";font-style:normal;font-display:swap;font-weight:100 900;src:url(${file}) format("woff2-variations");unicode-range:${range}}`;

const fallback = (family: string, local: string, metrics: string) => `@font-face{font-family:"${family}";src:${local};${metrics}}`;

const latin =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";

export const fontFiles = {
  sans: { source: "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2", href: "/fonts/geist-latin.woff2" },
  mono: { source: "@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2", href: "/fonts/geist-mono-latin.woff2" },
} as const;

const sansLocal = `local("Arial"),local("Roboto")`;
const monoLocal = `local("Courier New"),local("Roboto Mono")`;

export const fontFaceCss = [
  face("Geist Variable", fontFiles.sans.href, latin),
  face("Geist Mono Variable", fontFiles.mono.href, latin),
  fallback("Geist Fallback", sansLocal, "font-weight:100 449;size-adjust:102.7%;ascent-override:97.9%;descent-override:28.7%;line-gap-override:0%"),
  fallback("Geist Fallback", sansLocal, "font-weight:450 900;size-adjust:105.1%;ascent-override:95.6%;descent-override:28.1%;line-gap-override:0%"),
  fallback("Geist Mono Fallback", monoLocal, "size-adjust:100.1%;ascent-override:100.4%;descent-override:29.5%;line-gap-override:0%"),
].join("");
