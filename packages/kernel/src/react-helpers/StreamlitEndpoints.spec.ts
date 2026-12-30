import { File as NodeFile } from "node:buffer";
import { describe, expect, it, vi } from "vitest";
import type { StliteKernel } from "../kernel";
import { StreamlitEndpoints } from "./StreamlitEndpoints";

function createEndpoints(statusCode: number) {
  const sendHttpRequest = vi.fn().mockResolvedValue({
    statusCode,
    headers: new Headers(),
    body: new ArrayBuffer(0),
  });
  const endpoints = new StreamlitEndpoints({
    kernel: { sendHttpRequest } as unknown as StliteKernel,
    getServerUri: () => undefined,
    csrfEnabled: false,
    sendClientError: vi.fn(),
  });
  return { endpoints, sendHttpRequest };
}

// jsdom's File and FormData don't work with Node's Blob, which the multipart
// body is built with, so use Node's own ones.
const nodeFormData = await new Response(new URLSearchParams()).formData();
vi.stubGlobal("File", NodeFile);
vi.stubGlobal("FormData", nodeFormData.constructor);

const URL = "/_stcore/upload_file/session/file";

describe("StreamlitEndpoints", () => {
  it("uploads a file to the kernel as multipart form data", async () => {
    const { endpoints, sendHttpRequest } = createEndpoints(204);
    const { signal } = new AbortController();

    await endpoints.uploadFileUploaderFile(
      URL,
      new File(["content"], "a.txt"),
      "session",
      undefined,
      signal,
    );

    const [request, passedSignal] = sendHttpRequest.mock.calls[0];
    expect(request).toMatchObject({ method: "PUT", path: URL });
    expect(request.headers["Content-Type"]).toMatch(/^multipart\/form-data/);
    const body = new TextDecoder().decode(request.body);
    expect(body).toContain('filename="a.txt"');
    expect(body).toContain("content");
    expect(passedSignal).toBe(signal);
  });

  it("keeps the relative path of a file in an uploaded directory", async () => {
    const { endpoints, sendHttpRequest } = createEndpoints(204);
    const file = new File(["content"], "a.txt");
    Object.defineProperty(file, "webkitRelativePath", { value: "dir/a.txt" });

    await endpoints.uploadFileUploaderFile(URL, file, "session");

    const body = new TextDecoder().decode(
      sendHttpRequest.mock.calls[0][0].body,
    );
    expect(body).toContain('filename="dir/a.txt"');
  });

  it("deletes a file through the kernel", async () => {
    const { endpoints, sendHttpRequest } = createEndpoints(204);

    await endpoints.deleteFileAtURL(URL);

    expect(sendHttpRequest).toHaveBeenCalledWith({
      method: "DELETE",
      path: URL,
      body: "",
      headers: {},
    });
  });

  it("rejects when the kernel responds with an error", async () => {
    const { endpoints } = createEndpoints(400);

    await expect(
      endpoints.uploadFileUploaderFile(URL, new File([], "a"), "session"),
    ).rejects.toThrow("400");
    await expect(endpoints.deleteFileAtURL(URL)).rejects.toThrow("400");
  });
});
