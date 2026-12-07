import { useEffect, useMemo, useState } from "react";
import type { StliteKernel } from "../kernel";
import { useStliteKernelIfAvailable } from "@stlite/kernel/contexts";

// Ref: https://github.com/streamlit/streamlit/blob/f18f346254049f3b3c09e7a291192ffe4bb8c0f9/frontend/connection/src/DefaultStreamlitEndpoints.ts#L47
const MEDIA_ENDPOINT = "/media";

// Files under `static/` next to the main script, served at `./app/static/`
// when `server.enableStaticServing` is on.
// Ref: https://docs.streamlit.io/develop/concepts/configuration/serving-static-files
const APP_STATIC_URL_PATTERN = /^(?:\.?\/)?app\/static\//;

// Splits `url` into the part before `#` and the fragment, including `#`.
function splitFragment(url: string): [string, string] {
  const index = url.indexOf("#");
  return index < 0 ? [url, ""] : [url.slice(0, index), url.slice(index)];
}

/**
 * Returns the path to request from the Stlite kernel if `rawUrl` points to a
 * resource the Streamlit server serves, or `null` if the browser can fetch
 * `rawUrl` as is. The fragment is never sent to a server, so it is dropped.
 */
export function getStliteServedPath(rawUrl: string): string | null {
  const [url] = splitFragment(rawUrl);
  if (url.startsWith(MEDIA_ENDPOINT)) {
    return url;
  }
  if (APP_STATIC_URL_PATTERN.test(url)) {
    // Relative to the page, these resolve to `<page dir>/app/static/...`
    // on a Streamlit server, so they all mean `/app/static/...` here.
    return "/" + url.replace(/^\.?\//, "");
  }
  return null;
}

// Resolved URLs carry the raw URL's fragment, so strip it to get the object
// URL back. A URL that isn't an object URL is ignored.
function revokeObjectUrl(url: string): void {
  URL.revokeObjectURL(splitFragment(url)[0]);
}

/**
 * Fetches `path` from the Stlite kernel into an object URL, with the
 * fragment of `rawUrl` appended (e.g. an SVG view or a PDF page).
 * Revoke it with `revokeObjectUrl()`.
 */
function resolveStliteObjectUrl(
  kernel: StliteKernel,
  path: string,
  rawUrl: string,
): Promise<string> {
  return kernel
    .sendHttpRequest({
      method: "GET",
      path,
      headers: {},
      body: "",
    })
    .then(({ statusCode, headers, body }) => {
      if (statusCode !== 200) {
        throw new Error(`Failed to fetch media object: ${statusCode}`);
      }

      const type = headers.get("Content-Type");
      const blob = new Blob([body], type ? { type } : undefined);
      return URL.createObjectURL(blob) + splitFragment(rawUrl)[1];
    });
}

// Falls back to `rawUrl` if it can't be resolved, so the logo shows a broken
// image as it would on a Streamlit server missing the file.
function resolveStliteObjectUrlIfNeeded(
  kernel: StliteKernel,
  rawUrl: string,
): Promise<string> {
  const path = getStliteServedPath(rawUrl);
  if (path == null) {
    return Promise.resolve(rawUrl);
  }
  return resolveStliteObjectUrl(kernel, path, rawUrl).catch((error) => {
    console.warn(`Failed to load ${rawUrl}`, error);
    return rawUrl;
  });
}

export function resolveLogo<T extends { image: string; iconImage: string }>(
  kernel: StliteKernel,
  logo: T,
): Promise<T> {
  return Promise.all([
    resolveStliteObjectUrlIfNeeded(kernel, logo.image),
    resolveStliteObjectUrlIfNeeded(kernel, logo.iconImage),
  ]).then(([image, iconImage]) => {
    return {
      ...logo,
      image,
      iconImage,
    };
  });
}

export function useStliteResolvedLogo<
  T extends { image: string; iconImage: string },
>(logo: T | null): T | null {
  const kernel = useStliteKernelIfAvailable();

  const [resolvedLogo, setResolvedLogo] = useState<T | null>(null);
  useEffect(() => {
    if (kernel == null || logo == null) {
      return;
    }

    let released = false;
    const resolvedUrls: string[] = [];

    resolveLogo(kernel, logo).then((resolvedLogo) => {
      if (released) {
        revokeObjectUrl(resolvedLogo.image);
        revokeObjectUrl(resolvedLogo.iconImage);
        return;
      }
      resolvedUrls.push(resolvedLogo.image);
      resolvedUrls.push(resolvedLogo.iconImage);
      setResolvedLogo(resolvedLogo);
    });

    return () => {
      resolvedUrls.forEach(revokeObjectUrl);
      released = true;
    };
  }, [kernel, logo]);

  // Server-backed app (no kernel): the logo URLs are directly fetchable.
  return kernel == null ? logo : resolvedLogo;
}

/**
 * Resolves `rawUrl` to an object URL of the data loaded from the Stlite
 * kernel if it points to a resource the Streamlit server serves.
 * `url` is the object URL once resolved, or the raw URL if the browser can
 * fetch it as is or loading it failed. `pending` is true while loading.
 */
function useStliteServedUrl(rawUrl: string | undefined): {
  url: string | undefined;
  pending: boolean;
} {
  const kernel = useStliteKernelIfAvailable();

  // Cleared when the effect cleanup revokes its object URL. Keyed by the
  // kernel and raw URL it was resolved from too, since a render with new
  // ones comes before that cleanup. A null `url` means loading failed.
  const [resolved, setResolved] = useState<{
    kernel: StliteKernel;
    rawUrl: string;
    url: string | null;
  } | null>(null);
  useEffect(() => {
    if (kernel == null || rawUrl == null) {
      return;
    }

    const path = getStliteServedPath(rawUrl);
    if (path == null) {
      return;
    }

    let released = false;
    const resolvedUrls: string[] = [];
    resolveStliteObjectUrl(kernel, path, rawUrl).then(
      (resolvedUrl) => {
        if (released) {
          revokeObjectUrl(resolvedUrl);
          return;
        }
        resolvedUrls.push(resolvedUrl);
        setResolved({ kernel, rawUrl, url: resolvedUrl });
      },
      (error) => {
        console.warn(`Failed to load ${rawUrl}`, error);
        if (!released) {
          setResolved({ kernel, rawUrl, url: null });
        }
      },
    );

    return () => {
      released = true;
      resolvedUrls.forEach(revokeObjectUrl);
      setResolved(null);
    };
  }, [kernel, rawUrl]);

  // Server-backed app (no kernel): the media URL is directly fetchable.
  if (kernel == null || rawUrl == null || getStliteServedPath(rawUrl) == null) {
    return { url: rawUrl, pending: false };
  }
  if (resolved?.kernel !== kernel || resolved.rawUrl !== rawUrl) {
    return { url: rawUrl, pending: true };
  }
  return { url: resolved.url ?? rawUrl, pending: false };
}

/**
 * Converts a raw media URL into an object URL
 * if it points to an in-memory file
 * by downloading the data from the stlite kernel.
 * Until resolved, the raw URL is returned.
 */
export function useStliteMediaObjectUrl(rawUrl: string): string;
export function useStliteMediaObjectUrl(
  rawUrl: string | undefined,
): string | undefined;
export function useStliteMediaObjectUrl(
  rawUrl: string | undefined,
): string | undefined {
  return useStliteServedUrl(rawUrl).url;
}

/**
 * Like `useStliteMediaObjectUrl()`, but returns `undefined` while a URL the
 * kernel serves is loading, so that an element given it as `src` doesn't
 * request the raw URL from the hosting web server in the meantime, which
 * doesn't serve it. If loading fails, the raw URL is returned, as a
 * Streamlit server missing the file would serve an error for it.
 */
export function useStliteMediaSrc(
  rawUrl: string | undefined,
): string | undefined {
  const { url, pending } = useStliteServedUrl(rawUrl);
  return pending ? undefined : url;
}

/**
 * Takes an array whose type is Array<{ url?: string | null }>
 * and overrides the url of each element by loading data from the stlite kernel
 * for in-memory resources.
 */
export function useStliteMediaObjects<T extends { url?: string | null }>(
  inputMediaObjects: T[],
) {
  const [mediaObjects, setMediaObjects] = useState<T[]>(
    inputMediaObjects.filter((obj) => {
      if (obj.url == null) {
        return true;
      }
      if (getStliteServedPath(obj.url) == null) {
        return true;
      }

      // Exclude image objects whose URLs are not resolved yet.
      // Some components may send HTTP requests to the URLs (such as https://github.com/streamlit/streamlit/blob/f18f346254049f3b3c09e7a291192ffe4bb8c0f9/frontend/lib/src/components/elements/Video/Video.tsx#L97),
      // which leads to errors, so URLs should be excluded that point to the resources on the Streamlit server that are unreachable.
      return false;
    }),
  );

  const kernel = useStliteKernelIfAvailable();
  useEffect(() => {
    if (kernel == null) {
      return;
    }

    let released = false;

    const resolvedUrls: string[] = [];
    // Each result is wrapped, since `Promise.all()` would type a bare `T` as
    // `Awaited<T>`. `null` is an object that failed to load.
    const promises = inputMediaObjects.map(
      (obj): Promise<{ obj: T } | null> => {
        const rawUrl = obj.url;
        if (rawUrl == null) {
          return Promise.resolve({ obj });
        }

        const path = getStliteServedPath(rawUrl);
        if (path == null) {
          return Promise.resolve({ obj });
        }

        return resolveStliteObjectUrl(kernel, path, rawUrl).then(
          (resolvedUrl) => {
            if (released) {
              revokeObjectUrl(resolvedUrl);
              return { obj };
            }
            resolvedUrls.push(resolvedUrl);
            return { obj: { ...obj, url: resolvedUrl } };
          },
          (error) => {
            // Left out, as while unresolved, so that the others still show.
            console.warn(`Failed to load ${rawUrl}`, error);
            return null;
          },
        );
      },
    );

    Promise.all(promises).then((results) => {
      if (released) {
        return;
      }
      setMediaObjects(
        results.flatMap((result) => (result == null ? [] : [result.obj])),
      );
    });

    return () => {
      released = true;
      resolvedUrls.forEach(revokeObjectUrl);
    };
  }, [kernel, inputMediaObjects]);

  // Server-backed app (no kernel): every media URL is directly fetchable, so
  // nothing needs resolving (or filtering out while unresolved).
  return kernel == null ? inputMediaObjects : mediaObjects;
}

/**
 * Takes the `theme.fontFaces` entries and overrides the URL of each one
 * pointing to a file the Streamlit server serves (e.g. `app/static/...` with
 * `server.enableStaticServing`) with an object URL of the file data loaded
 * from the Stlite kernel.
 * Entries whose URLs are not resolved yet, or failed to be, are excluded.
 */
export function useStliteResolvedFontFaces<T extends { url?: string | null }>(
  inputFontFaces: T[],
): T[] {
  const kernel = useStliteKernelIfAvailable();

  // The faces that need no resolution, shown while the others load.
  const unresolvedFontFaces = useMemo(
    () =>
      inputFontFaces.filter(
        (fontFace) =>
          fontFace.url == null || getStliteServedPath(fontFace.url) == null,
      ),
    [inputFontFaces],
  );

  // Kept with the input it was resolved from, so a stale result whose object
  // URLs have been revoked is never returned for a newer input.
  const [resolved, setResolved] = useState<{
    input: T[];
    fontFaces: T[];
  } | null>(null);

  useEffect(() => {
    if (kernel == null) {
      return;
    }

    let released = false;
    const resolvedUrls: string[] = [];
    // Multiple entries may share one file, e.g. for different unicode ranges.
    const resolvingUrls = new Map<string, Promise<string | null>>();
    const resolveUrl = (path: string): Promise<string | null> => {
      if (resolvingUrls.get(path) == null) {
        const promise = resolveStliteObjectUrl(kernel, path, path).then(
          (resolvedUrl) => {
            resolvedUrls.push(resolvedUrl);
            return resolvedUrl;
          },
          (error) => {
            console.error(`Failed to load the font file at ${path}:`, error);
            return null;
          },
        );
        resolvingUrls.set(path, promise);
      }
      return resolvingUrls.get(path) as Promise<string | null>;
    };

    const promises = inputFontFaces.map((fontFace): Promise<T | null> => {
      const url = fontFace.url;
      const path = url == null ? null : getStliteServedPath(url);
      if (url == null || path == null) {
        return Promise.resolve(fontFace);
      }
      // The fetch is shared per path, so each entry re-appends its own
      // fragment, e.g. the face to use from a font collection
      // (`collection.woff2#Bold`).
      const fragment = splitFragment(url)[1];
      return resolveUrl(path).then((resolvedUrl) =>
        resolvedUrl == null
          ? null
          : { ...fontFace, url: resolvedUrl + fragment },
      );
    });
    Promise.all(promises).then((resolvedFontFaces: (T | null)[]) => {
      if (released) {
        return;
      }
      setResolved({
        input: inputFontFaces,
        fontFaces: resolvedFontFaces.filter(
          (fontFace): fontFace is T => fontFace != null,
        ),
      });
    });

    return () => {
      released = true;
      // Revoke after the pending requests settle so late ones don't leak.
      Promise.all(resolvingUrls.values()).then(() => {
        resolvedUrls.forEach((objectUrl) => {
          URL.revokeObjectURL(objectUrl);
        });
      });
    };
  }, [kernel, inputFontFaces]);

  // Server-backed app (no kernel): the static file URLs are directly fetchable.
  if (kernel == null) {
    return inputFontFaces;
  }
  return resolved?.input === inputFontFaces
    ? resolved.fontFaces
    : unresolvedFontFaces;
}
