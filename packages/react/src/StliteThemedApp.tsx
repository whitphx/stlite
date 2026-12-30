// Based on streamlit/frontend/app/src/ThemedApp.tsx

import { useMemo } from "react";

import FontFaceDeclaration from "@streamlit/app/src/components/FontFaceDeclaration/FontFaceDeclaration";

import FontSources from "@streamlit/app/src/components/FontSources/FontSources";
import { PortalProvider, WindowDimensionsProvider } from "@streamlit/lib";

import AppWithScreencast, {
  type BackendOverrides,
} from "@streamlit/app/src/App";

import { useThemeManager } from "@streamlit/app/src/util/useThemeManager";
import { HelmetProvider } from "react-helmet-async";
import { useStliteKernelIfAvailable } from "@stlite/kernel/contexts";
import {
  ConnectionManager,
  StreamlitEndpoints,
  useStliteResolvedFontFaces,
} from "@stlite/kernel/react";
import { RootStyleProvider } from "./StliteRootStyleProvider";

export interface ThemedAppProps {
  /**
   * Nonce to apply to style tags for Content Security Policy (CSP) support.
   */
  styleNonce?: string;
  streamlitExecutionStartedAt: number;
  /**
   * Whether to disable document-level (html, body) styles globally.
   * Enable for embedded or side-by-side instances; leave disabled for standalone apps.
   */
  disableDocumentStyles?: boolean;
}

const ThemedApp = ({
  styleNonce,
  streamlitExecutionStartedAt,
  disableDocumentStyles,
}: ThemedAppProps): JSX.Element => {
  const [themeManager, rawFontFaces, fontSources] = useThemeManager();
  // Stlite: font files served with `server.enableStaticServing`
  // (`app/static/...`) are not fetchable by the browser as there is no
  // Streamlit server, so load them from the kernel as object URLs.
  const fontFaces = useStliteResolvedFontFaces(rawFontFaces);
  const { activeTheme } = themeManager;

  // Stlite: connect the app to the kernel instead of a Streamlit server.
  const kernel = useStliteKernelIfAvailable();
  const backendOverrides = useMemo<BackendOverrides>(
    () =>
      kernel == null
        ? {}
        : {
            createConnectionManager: (props) =>
              new ConnectionManager({ ...props, kernel }),
            createEndpoints: (props) =>
              new StreamlitEndpoints({ ...props, kernel }),
          },
    [kernel],
  );

  // Upstream wraps <ThemedApp> in a <HelmetProvider> in its index.tsx entry
  // point, which Stlite does not use. FontSources renders a <Helmet> to inject
  // the stylesheets of theme fonts given with a URL (e.g. "Inter:https://..."),
  // and it crashes without a provider, so provide one here.
  return (
    <HelmetProvider>
      <RootStyleProvider
        theme={activeTheme}
        styleNonce={styleNonce}
        disableDocumentStyles={disableDocumentStyles}
      >
        <WindowDimensionsProvider>
          {/* The data grid requires one root level portal element for rendering cell overlays */}
          <PortalProvider>
            {fontFaces.length > 0 && (
              <FontFaceDeclaration fontFaces={fontFaces} />
            )}
            {fontSources && <FontSources fontSources={fontSources} />}
            <AppWithScreencast
              theme={themeManager}
              streamlitExecutionStartedAt={streamlitExecutionStartedAt}
              {...backendOverrides}
            />
          </PortalProvider>
        </WindowDimensionsProvider>
      </RootStyleProvider>
    </HelmetProvider>
  );
};

export default ThemedApp;
