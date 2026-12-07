import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { StliteKernelProvider } from "@stlite/kernel/contexts";
import type { StliteKernel } from "../kernel";
import {
  getStliteServedPath,
  useStliteMediaObjectUrl,
  useStliteMediaObjects,
  useStliteMediaSrc,
  useStliteResolvedFontFaces,
} from "./media";

describe("getStliteServedPath", () => {
  it.each([
    ["/media/abc.png", "/media/abc.png"],
    ["/media/abc.png?x=1", "/media/abc.png?x=1"],
    ["./app/static/logo.png", "/app/static/logo.png"],
    ["app/static/logo.png", "/app/static/logo.png"],
    ["/app/static/logo.png", "/app/static/logo.png"],
    [
      "./app/static/sub/my%20image.png?v=1",
      "/app/static/sub/my%20image.png?v=1",
    ],
    ["./app/static/logo.svg#icon", "/app/static/logo.svg"],
  ])("returns the kernel path for %s", (rawUrl, expected) => {
    expect(getStliteServedPath(rawUrl)).toBe(expected);
  });

  it.each([
    "https://example.com/app/static/logo.png",
    "data:image/png;base64,AAAA",
    "blob:https://example.com/1234",
    "./static/logo.png",
    "../app/static/logo.png",
    "/myapp/app/static/logo.png",
    "./app/statics/logo.png",
  ])("returns null for %s", (rawUrl) => {
    expect(getStliteServedPath(rawUrl)).toBeNull();
  });
});

// A kernel serving the given paths, and 404 for any other.
function createKernel(
  files: Record<string, string>,
  onRequest?: (path: string) => Promise<void>,
): StliteKernel {
  return {
    sendHttpRequest: vi.fn(async ({ path }: { path: string }) => {
      await onRequest?.(path);
      const body = files[path];
      return body == null
        ? { statusCode: 404, headers: new Headers(), body: new Uint8Array() }
        : {
            statusCode: 200,
            headers: new Headers([["Content-Type", "image/svg+xml"]]),
            body: new TextEncoder().encode(body),
          };
    }),
  } as unknown as StliteKernel;
}

function wrapperFor(kernel: StliteKernel) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <StliteKernelProvider kernel={kernel}>{children}</StliteKernelProvider>
    );
  };
}

describe("media hooks", () => {
  let objectUrlCount = 0;
  const revokeObjectURL = vi.fn();

  beforeEach(() => {
    objectUrlCount = 0;
    // jsdom has no object URLs.
    vi.stubGlobal(
      "URL",
      Object.assign(class extends URL {}, {
        createObjectURL: () => `blob:test/${++objectUrlCount}`,
        revokeObjectURL,
      }),
    );
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    revokeObjectURL.mockReset();
  });

  it("keeps the fragment on the object URL but out of the kernel request", async () => {
    const kernel = createKernel({ "/app/static/views.svg": "<svg/>" });
    const { result } = renderHook(
      () => useStliteMediaObjectUrl("./app/static/views.svg#detail"),
      { wrapper: wrapperFor(kernel) },
    );

    await waitFor(() => expect(result.current).toBe("blob:test/1#detail"));
    expect(kernel.sendHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/app/static/views.svg" }),
    );
  });

  it("revokes an object URL that resolves after unmount", async () => {
    let finishRequest = () => {};
    const kernel = createKernel(
      { "/app/static/a.svg": "<svg/>" },
      () => new Promise<void>((resolve) => (finishRequest = resolve)),
    );
    const mediaObjects = [{ url: "./app/static/a.svg#x" }];
    const { unmount } = renderHook(() => useStliteMediaObjects(mediaObjects), {
      wrapper: wrapperFor(kernel),
    });

    unmount();
    await act(async () => finishRequest());

    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test/1");
  });

  it("shows the media objects that load when another one fails", async () => {
    const kernel = createKernel({ "/app/static/b.vtt": "WEBVTT" });
    // Callers pass the same array across renders.
    const mediaObjects = [
      { url: "./app/static/missing.vtt", label: "missing" },
      { url: "https://example.com/a.vtt", label: "remote" },
      { url: "./app/static/b.vtt", label: "b" },
    ];
    const { result } = renderHook(() => useStliteMediaObjects(mediaObjects), {
      wrapper: wrapperFor(kernel),
    });

    // Unresolved ones are left out until they load.
    expect(result.current).toEqual([
      { url: "https://example.com/a.vtt", label: "remote" },
    ]);
    await waitFor(() =>
      expect(result.current).toEqual([
        { url: "https://example.com/a.vtt", label: "remote" },
        { url: "blob:test/1", label: "b" },
      ]),
    );
  });

  it("doesn't return an object URL revoked for a previous kernel", async () => {
    const files = { "/app/static/a.svg": "<svg/>" };
    let kernel = createKernel(files);
    const { result, rerender } = renderHook(
      () => useStliteMediaObjectUrl("./app/static/a.svg"),
      { wrapper: ({ children }) => wrapperFor(kernel)({ children }) },
    );
    await waitFor(() => expect(result.current).toBe("blob:test/1"));

    let finishRequest = () => {};
    kernel = createKernel(
      files,
      () => new Promise<void>((resolve) => (finishRequest = resolve)),
    );
    rerender();

    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test/1");
    expect(result.current).toBe("./app/static/a.svg");
    await act(async () => finishRequest());
    await waitFor(() => expect(result.current).toBe("blob:test/2"));
  });

  it("doesn't return an object URL revoked when the raw URL comes back", async () => {
    let gate: Promise<void> = Promise.resolve();
    const kernel = createKernel({ "/app/static/a.svg": "<svg/>" }, () => gate);
    const { result, rerender } = renderHook(
      ({ rawUrl }: { rawUrl: string | undefined }) =>
        useStliteMediaObjectUrl(rawUrl),
      {
        wrapper: wrapperFor(kernel),
        initialProps: { rawUrl: "./app/static/a.svg" as string | undefined },
      },
    );
    await waitFor(() => expect(result.current).toBe("blob:test/1"));

    rerender({ rawUrl: undefined });
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test/1");

    let finishRequest = () => {};
    gate = new Promise<void>((resolve) => (finishRequest = resolve));
    rerender({ rawUrl: "./app/static/a.svg" });
    expect(result.current).toBe("./app/static/a.svg");
    await act(async () => finishRequest());
    await waitFor(() => expect(result.current).toBe("blob:test/2"));
  });
});

describe("useStliteMediaSrc", () => {
  beforeEach(() => {
    let objectUrlCount = 0;
    // jsdom has no object URLs.
    vi.stubGlobal(
      "URL",
      Object.assign(class extends URL {}, {
        createObjectURL: () => `blob:test/${++objectUrlCount}`,
        revokeObjectURL: vi.fn(),
      }),
    );
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // Given as an element's `src` meanwhile, the raw URL would be requested
  // from the hosting web server, which doesn't serve it.
  it("returns undefined, not the raw URL, while the kernel loads it", async () => {
    let finishRequest = () => {};
    const kernel = createKernel(
      { "/app/static/logo.png": "png" },
      () => new Promise<void>((resolve) => (finishRequest = resolve)),
    );
    const { result } = renderHook(
      () => useStliteMediaSrc("./app/static/logo.png"),
      { wrapper: wrapperFor(kernel) },
    );

    expect(result.current).toBeUndefined();

    await act(async () => finishRequest());
    expect(result.current).toBe("blob:test/1");
  });

  it("falls back to the raw URL when the kernel fails to load it", async () => {
    const kernel = createKernel({});
    const { result } = renderHook(
      () => useStliteMediaSrc("./app/static/missing.png"),
      { wrapper: wrapperFor(kernel) },
    );

    expect(result.current).toBeUndefined();
    await waitFor(() =>
      expect(result.current).toBe("./app/static/missing.png"),
    );
  });

  it.each([
    "https://example.com/logo.png",
    "data:image/png;base64,AAAA",
    undefined,
  ])("returns %s as is, without loading it from the kernel", (rawUrl) => {
    const kernel = createKernel({});
    const { result } = renderHook(() => useStliteMediaSrc(rawUrl), {
      wrapper: wrapperFor(kernel),
    });

    expect(result.current).toBe(rawUrl);
    expect(kernel.sendHttpRequest).not.toHaveBeenCalled();
  });

  it("returns the raw URL without a kernel", () => {
    const { result } = renderHook(() =>
      useStliteMediaSrc("./app/static/logo.png"),
    );
    expect(result.current).toBe("./app/static/logo.png");
  });
});

describe("useStliteResolvedFontFaces", () => {
  const fontFaces = [
    { family: "Inter", url: "app/static/Inter.ttf", weightRange: "500" },
    { family: "Inter", url: "app/static/Inter.ttf", weightRange: "700" },
    { family: "Remote", url: "https://example.com/remote.woff2" },
    { family: "Missing", url: "app/static/missing.ttf" },
  ];

  it("replaces static file URLs with object URLs of the data from the kernel", async () => {
    const sendHttpRequest = vi.fn(async ({ path }: { path: string }) =>
      path === "/app/static/Inter.ttf"
        ? {
            statusCode: 200,
            headers: new Headers({ "Content-Type": "font/ttf" }),
            body: new Uint8Array([0, 1, 2]),
          }
        : { statusCode: 404, headers: new Headers(), body: new Uint8Array() },
    );
    const kernel = { sendHttpRequest } as unknown as StliteKernel;
    const createObjectURL = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:resolved");
    const revokeObjectURL = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});

    const wrapper = ({ children }: { children: ReactNode }) => (
      <StliteKernelProvider kernel={kernel}>{children}</StliteKernelProvider>
    );
    const { result, unmount } = renderHook(
      () => useStliteResolvedFontFaces(fontFaces),
      { wrapper },
    );

    // Unresolved static fonts are excluded at first.
    expect(result.current).toEqual([fontFaces[2]]);

    await waitFor(() => {
      expect(result.current).toEqual([
        { ...fontFaces[0], url: "blob:resolved" },
        { ...fontFaces[1], url: "blob:resolved" },
        fontFaces[2],
      ]);
    });
    // A file shared by multiple entries is fetched once.
    expect(sendHttpRequest).toHaveBeenCalledTimes(2);
    expect(createObjectURL).toHaveBeenCalledTimes(1);

    unmount();
    await waitFor(() => {
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:resolved");
    });
    vi.restoreAllMocks();
  });

  // A result resolved for a previous input holds object URLs that the effect
  // cleanup has revoked, so it must not be returned for a newer input.
  it("doesn't return the faces resolved for a previous input", async () => {
    let finishB: () => void = () => {};
    const bLoaded = new Promise<void>((resolve) => {
      finishB = resolve;
    });
    const sendHttpRequest = vi.fn(async ({ path }: { path: string }) => {
      if (path === "/app/static/B.ttf") {
        await bLoaded;
      }
      return {
        statusCode: 200,
        headers: new Headers({ "Content-Type": "font/ttf" }),
        body: new Uint8Array([0]),
      };
    });
    const kernel = { sendHttpRequest } as unknown as StliteKernel;
    let objectUrlCount = 0;
    vi.spyOn(URL, "createObjectURL").mockImplementation(
      () => `blob:resolved/${++objectUrlCount}`,
    );
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

    const inputA = [{ family: "A", url: "app/static/A.ttf" }];
    const inputB = [
      { family: "B", url: "app/static/B.ttf" },
      { family: "Remote", url: "https://example.com/remote.woff2" },
    ];
    const wrapper = ({ children }: { children: ReactNode }) => (
      <StliteKernelProvider kernel={kernel}>{children}</StliteKernelProvider>
    );
    const { result, rerender } = renderHook(
      ({ input }) => useStliteResolvedFontFaces(input),
      { wrapper, initialProps: { input: inputA } },
    );
    await waitFor(() => {
      expect(result.current).toEqual([{ family: "A", url: "blob:resolved/1" }]);
    });

    // While B loads, A's revoked URL is gone and B's non-static face shows.
    rerender({ input: inputB });
    expect(result.current).toEqual([inputB[1]]);

    finishB();
    await waitFor(() => {
      expect(result.current).toEqual([
        { family: "B", url: "blob:resolved/2" },
        inputB[1],
      ]);
    });
    vi.restoreAllMocks();
  });

  it("keeps each face's fragment for faces sharing a font collection file", async () => {
    const sendHttpRequest = vi.fn(async () => ({
      statusCode: 200,
      headers: new Headers({ "Content-Type": "font/collection" }),
      body: new Uint8Array([0]),
    }));
    const kernel = { sendHttpRequest } as unknown as StliteKernel;
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:collection");
    const revokeObjectURL = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});

    const collectionFaces = [
      { family: "Regular", url: "app/static/collection.ttc#Regular" },
      { family: "Bold", url: "app/static/collection.ttc#Bold" },
      { family: "Whole", url: "app/static/collection.ttc" },
    ];
    const wrapper = ({ children }: { children: ReactNode }) => (
      <StliteKernelProvider kernel={kernel}>{children}</StliteKernelProvider>
    );
    const { result, unmount } = renderHook(
      () => useStliteResolvedFontFaces(collectionFaces),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current).toEqual([
        { family: "Regular", url: "blob:collection#Regular" },
        { family: "Bold", url: "blob:collection#Bold" },
        { family: "Whole", url: "blob:collection" },
      ]);
    });
    // The fragment is never sent: the file is fetched once, by its path.
    expect(sendHttpRequest).toHaveBeenCalledTimes(1);
    expect(sendHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/app/static/collection.ttc" }),
    );

    // The object URL itself, without a fragment, is what gets revoked.
    unmount();
    await waitFor(() => {
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:collection");
    });
    expect(revokeObjectURL).not.toHaveBeenCalledWith(
      expect.stringContaining("#"),
    );
    vi.restoreAllMocks();
  });

  it("returns the font faces as-is without a kernel", () => {
    const { result } = renderHook(() => useStliteResolvedFontFaces(fontFaces));
    expect(result.current).toBe(fontFaces);
  });
});
