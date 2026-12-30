import {
  DefaultStreamlitEndpoints,
  type StreamlitEndpointsProps,
} from "@streamlit/connection";
import { FormDataEncoder, type FormDataLike } from "form-data-encoder";
import type { StliteKernel } from "../kernel";

interface Props extends StreamlitEndpointsProps {
  kernel: StliteKernel;
}

/**
 * Uploads and deletes `st.file_uploader` files through the Stlite kernel, as
 * there is no Streamlit server to send HTTP requests to.
 * Streamlit's `App` creates it through the `createEndpoints` override.
 */
export class StreamlitEndpoints extends DefaultStreamlitEndpoints {
  private readonly kernel: StliteKernel;

  constructor({ kernel, ...props }: Props) {
    super(props);
    this.kernel = kernel;
  }

  // The kernel doesn't report progress, so `onUploadProgress` is never called.
  public override async uploadFileUploaderFile(
    fileUploadUrl: string,
    file: File,
    _sessionId: string,
    _onUploadProgress?: unknown,
    signal?: AbortSignal,
  ): Promise<void> {
    const form = new FormData();
    // Directory uploads keep their structure in the file name, as upstream does.
    form.append(file.name, file, file.webkitRelativePath || file.name);

    const encoder = new FormDataEncoder(form as unknown as FormDataLike);
    const body = await new Blob(encoder as unknown as BufferSource[], {
      type: encoder.contentType,
    }).arrayBuffer();

    const { statusCode } = await this.kernel.sendHttpRequest(
      {
        method: "PUT",
        path: fileUploadUrl,
        body,
        headers: { ...encoder.headers },
      },
      signal,
    );
    if (!isSuccessful(statusCode)) {
      throw new Error(
        `Unexpected status code ${statusCode} when uploading file.`,
      );
    }
  }

  public override async deleteFileAtURL(fileUrl: string): Promise<void> {
    const { statusCode } = await this.kernel.sendHttpRequest({
      method: "DELETE",
      path: fileUrl,
      body: "",
      headers: {},
    });
    if (!isSuccessful(statusCode)) {
      throw new Error(
        `Unexpected status code ${statusCode} when deleting file.`,
      );
    }
  }
}

function isSuccessful(statusCode: number): boolean {
  return statusCode >= 200 && statusCode < 300;
}
