import { renderToStaticMarkup } from "react-dom/server";
import type { Catalogue } from "#features/catalogue";
import { resetCss } from "#shared/design-system";
import { glyphPath, glyphViewBox } from "#features/glyph";
import { type Assets, Document } from "./document.tsx";
import type { Page } from "./pages.tsx";

export const renderPage = (page: Page, assets: Assets, catalogue: Catalogue): string => {
  const markup = renderToStaticMarkup(
    <Document meta={page.meta} path={page.path} assets={assets} resetCss={resetCss} catalogue={catalogue}>
      {page.content()}
    </Document>,
  );
  return `<!doctype html>${markup}`;
};

export const renderFavicon = (): string =>
  renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={glyphViewBox} shapeRendering="crispEdges">
      <rect width="100%" height="100%" fill="#141415" />
      <path d={glyphPath("jondoescoding")} fill="#ffff00" />
    </svg>,
  );
