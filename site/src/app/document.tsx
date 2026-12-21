import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { siteOrigin, type Catalogue } from "#features/catalogue";
import { fontFaceCss, fontFiles, palette } from "#shared/design-system";
import { Footer, Header } from "#features/navigation";
import { color, fontFamily, lineHeight, measure } from "../shared/design-system/tokens.stylex.ts";
import type { PageMeta } from "./pages.tsx";

const styles = stylex.create({
  html: { lineHeight: lineHeight.normal, fontFamily: fontFamily.sans, backgroundColor: color.ground, colorScheme: "dark" },
  body: { backgroundColor: color.ground, color: color.text, minHeight: measure.screen },
});

export type Assets =
  | { readonly tag: "inline"; readonly css: string; readonly script: string }
  | { readonly tag: "linked"; readonly stylesheet: string; readonly script: string };

const Styles = ({ assets }: { readonly assets: Assets }) => {
  switch (assets.tag) {
    case "inline":
      return <style dangerouslySetInnerHTML={{ __html: assets.css }} />;
    case "linked":
      return <link rel="stylesheet" href={assets.stylesheet} />;
  }
};

const Script = ({ assets }: { readonly assets: Assets }) => {
  switch (assets.tag) {
    case "inline":
      return <script type="module" dangerouslySetInnerHTML={{ __html: assets.script }} />;
    case "linked":
      return <script type="module" src={assets.script} />;
  }
};

type DocumentProps = {
  readonly meta: PageMeta;
  readonly path: string;
  readonly assets: Assets;
  readonly resetCss: string;
  readonly catalogue: Catalogue;
  readonly children: ReactNode;
};

export const Document = ({ meta, path, assets, resetCss, catalogue, children }: DocumentProps) => (
  <html lang="en" {...stylex.props(styles.html)}>
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="theme-color" content={palette.ground} />
      <meta name="color-scheme" content="dark" />
      <link rel="canonical" href={`${siteOrigin}${path}`} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${siteOrigin}${path}`} />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="preload" href={fontFiles.sans.href} as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href={fontFiles.mono.href} as="font" type="font/woff2" crossOrigin="anonymous" />
      <style dangerouslySetInnerHTML={{ __html: `${resetCss}${fontFaceCss}` }} />
      <Styles assets={assets} />
    </head>
    <body {...stylex.props(styles.body)}>
      <Header />
      {children}
      <Footer catalogue={catalogue} />
      <Script assets={assets} />
    </body>
  </html>
);
