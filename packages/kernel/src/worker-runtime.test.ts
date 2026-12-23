import fsPromises from "node:fs/promises";
import path from "node:path";
import type { PyodideInterface } from "pyodide";
import type { PyProxy } from "pyodide/ffi";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  suite,
  test,
  vitest,
} from "vitest";
import { getAppHomeDir, resolveAppPath } from "./file";
import { getCodeCompletions } from "./code_completion";
import { getWheelUrls, pyodideUrl } from "./test-utils";
import type {
  WorkerInitialData,
  ReplyMessageHttpResponse,
  OutMessage,
} from "./types";
import type { PostMessageFn } from "./worker-runtime";

interface CallStartWorkerEnvOptions {
  entrypoint: string;
  files: WorkerInitialData["files"];
  requirements?: WorkerInitialData["requirements"];
  env?: WorkerInitialData["env"];
  languageServer?: boolean;
}
async function mockStartWorkerEnv() {
  const pyodideLoader: typeof import("./pyodide-loader") =
    await vitest.importActual("./pyodide-loader");
  const initPyodide = pyodideLoader.initPyodide;

  // Get the Pyodide instance from the initializer called in the worker by spying on it.
  let pyodide: PyodideInterface;
  const initPyodideMock = vitest
    .fn()
    .mockImplementation(async (...args: Parameters<typeof initPyodide>) => {
      pyodide = await initPyodide(...args);
      return pyodide;
    });
  // Use `doMock` to work with the async import of `pyodide-loader` below.
  vitest.doMock("./pyodide-loader", () => ({
    initPyodide: initPyodideMock,
  }));

  // Use async-import here so that the module cache is reset
  // and the module is re-imported when vitest.resetModules() is called.
  const { startWorkerEnv } = await import("./worker-runtime");

  function callStartWorkerEnv(
    options: CallStartWorkerEnvOptions,
    appId?: string,
  ) {
    return new Promise<PyodideInterface>((resolve, reject) => {
      const postMessage: PostMessageFn = (message) => {
        if (message.type === "event:loadFinished") {
          if (!pyodide) {
            throw new Error(
              "Unexpected case; initPyodide must have been called once before this point.",
            );
          }
          resolve(pyodide);
        } else if (message.type === "event:loadError") {
          reject(message.data.error);
        }
      };

      const onMessage = startWorkerEnv(
        pyodideUrl,
        postMessage,
        undefined,
        appId,
      );

      // Send the initializer message to the worker.
      onMessage(
        new MessageEvent("message", {
          data: {
            type: "initData",
            data: {
              files: options.files,
              entrypoint: options.entrypoint,
              wheels: getWheelUrls(),
              archives: [],
              requirements: options.requirements ?? [],
              env: options.env,
              moduleAutoLoad: false,
              prebuiltPackageNames: [],
              languageServer: options.languageServer ?? false,
            },
          },
        }),
      );
    });
  }

  return {
    initPyodideMock,
    callStartWorkerEnv,
  };
}

const TEST_SOURCES: {
  name?: string;
  files: Record<string, string | { content: string }>;
  entrypoint: string;
  requirements?: string[];
  additionalAppTestCode?: string;
}[] = [
  {
    entrypoint: "data.column_config.py",
    requirements: ["faker"],
    files: {
      "data.column_config.py": path.resolve(
        __dirname,
        "../../sharing-editor/public/samples/011_component_gallery/pages/data.column_config.py",
      ),
    },
  },
  {
    entrypoint: "chat.echo.py",
    files: {
      "chat.echo.py": path.resolve(
        __dirname,
        "../../sharing-editor/public/samples/011_component_gallery/pages/chat.echo.py",
      ),
    },
  },
  {
    entrypoint: "media.logo.py",
    files: {
      "media.logo.py": path.resolve(
        __dirname,
        "../../sharing-editor/public/samples/011_component_gallery/pages/media.logo.py",
      ),
      "pages/images/horizontal_red.png": path.resolve(
        __dirname,
        "../../sharing-editor/public/samples/011_component_gallery/pages/images/horizontal_red.png",
      ),
      "pages/images/icon_red.png": path.resolve(
        __dirname,
        "../../sharing-editor/public/samples/011_component_gallery/pages/images/icon_red.png",
      ),
    },
  },
  {
    // Checks if the async customization of st.write_stream() and runtime AST manipulation works.
    entrypoint: "text.write_stream.py",
    files: {
      "text.write_stream.py": path.resolve(
        __dirname,
        "../../sharing-editor/public/samples/011_component_gallery/pages/text.write_stream.py",
      ),
    },
    additionalAppTestCode: `
at.button[0].click()
await at.run(timeout=20)

assert len(at.main) == 4
assert at.main[0].type == "button", "at.main[0].type == 'button'"
assert at.main[1].type == "markdown", "at.main[1].type == 'markdown'"
assert at.main[2].type == "dataframe", "at.main[2].type == 'dataframe'"
assert at.main[3].type == "markdown", "at.main[3].type == 'markdown'"

_LOREM_IPSUM = """
Lorem ipsum dolor sit amet, **consectetur adipiscing** elit, sed do eiusmod tempor
incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
""".strip()

assert at.main[1].value == _LOREM_IPSUM, "at.main[1].value is not valid"
assert at.main[3].value == _LOREM_IPSUM, "at.main[3].value is not valid"
`,
  },
  {
    name: "Use CWD per app",
    entrypoint: "app.py",
    files: {
      "app.py": {
        content: `
import asyncio
import os
from uuid import uuid4

uniq = str(uuid4())  # Unique string per app

with open("data.txt", "w") as f:  # The target file should be in the per-app CWD
    f.write(uniq)

await asyncio.sleep(0.1)  # Task switch; run apps with different appIds

with open("data.txt", "r") as f:  # After task switch, the CWD should be reset
    read_data = f.read()

assert read_data == uniq, "read_data == uniq; CWD should be reset after task switch"

# Create a subdirectory and change the CWD
uniq_subdir = str(uuid4())
os.mkdir(uniq_subdir)
os.chdir(uniq_subdir)

with open("sub_data.txt", "w") as f:
    f.write(uniq)

await asyncio.sleep(0.1)  # Task switch

with open("sub_data.txt", "r") as f:  # After task switch, the CWD should be reset to the per-app CWD that was updated by os.chdir() before the task switch
    read_data = f.read()

assert read_data == uniq, "read_data == uniq; CWD should be reset to the per-app CWD that was updated by os.chdir() before the task switch"
`,
      },
    },
  },
  {
    // Python callbacks that JS invokes outside any asyncio task draw into the script's session:
    // stlite_lib runs a `create_proxy` callback in the Context captured when the proxy was created.
    // Ref: https://github.com/whitphx/stlite/issues/2113
    name: "Streamlit calls from JS-invoked callbacks",
    entrypoint: "app.py",
    files: {
      "app.py": {
        content: `
import asyncio

import js
import streamlit as st
from pyodide.ffi import create_proxy

bar = st.progress(0)
status = st.empty()
errors = []


def on_tick():
    try:
        bar.progress(100)
    except Exception as exc:
        errors.append(repr(exc))


async def on_done():
    try:
        await asyncio.sleep(0)
        status.markdown("done")
    except Exception as exc:
        errors.append(repr(exc))


tick = create_proxy(on_tick)
done = create_proxy(on_done)
js.setTimeout(tick, 0)  # Fires from the JS event loop, outside any Python task
js.setTimeout(done, 0)
await asyncio.sleep(0.1)
tick.destroy()
done.destroy()

assert not errors, errors
`,
      },
    },
    additionalAppTestCode: `
progress = at.get("progress")
assert len(progress) == 1, f"len(progress) == 1, got {len(progress)}"
assert progress[0].proto.value == 100, f"progress value should be 100, got {progress[0].proto.value}"
assert [m.value for m in at.markdown] == ["done"], f"markdown values: {[m.value for m in at.markdown]}"
`,
  },
  {
    // Ref: https://github.com/whitphx/stlite/issues/2178
    name: "Custom components v2",
    entrypoint: "app.py",
    files: {
      "app.py": {
        content: `
import streamlit as st

probe = st.components.v2.component(
    "probe",
    html='<span id="greet"></span>',
    js="export default function() {}",
)
probe(data={"greeting": "hello"}, key="probe")
`,
      },
    },
  },
  {
    // A dataframe with non-string column names, which the serializer must handle. Ref: https://github.com/whitphx/stlite/issues/978
    entrypoint: "layout.columns2.py",
    files: {
      "layout.columns2.py": path.resolve(
        __dirname,
        "../../sharing-editor/public/samples/011_component_gallery/pages/layout.columns2.py",
      ),
    },
  },
  {
    // Keyed data editors with num_rows="fixed" take a separate code path that
    // computes the widget identity from the Arrow schema.
    // Ref: https://github.com/whitphx/stlite/issues/2131
    name: "st.data_editor with key and num_rows='fixed'",
    entrypoint: "app.py",
    files: {
      "app.py": {
        content: `
import pandas as pd
import streamlit as st

df = pd.DataFrame({"a": [1, 2, 3], "b": [4.0, 5.0, 6.0]})

st.data_editor(df.copy())
st.data_editor(df.copy(), key="k1", num_rows="dynamic")
st.data_editor(df.copy(), key="k2")  # num_rows="fixed" (default)
`,
      },
    },
  },
];

// The Streamlit wheel leaves out streamlit.testing, so mount it from the source tree.
function mountAppTest(pyodide: PyodideInterface) {
  const appTestDir: string = pyodide.runPython(
    "import os, streamlit; os.path.join(os.path.dirname(streamlit.__file__), 'testing')",
  );
  if (!pyodide.FS.analyzePath(appTestDir).exists) {
    pyodide.FS.mkdir(appTestDir);
    pyodide.FS.mount(
      pyodide.FS.filesystems.NODEFS,
      { root: path.resolve("../../streamlit/lib/streamlit/testing") },
      appTestDir,
    );
  }
}

async function runStreamlitTest(
  pyodide: PyodideInterface,
  entrypoint: string,
  additionalAppTestCode?: string,
  runtimeHomeDir?: string,
) {
  pyodide.globals.set("__additionalAppTestCode__", additionalAppTestCode);
  mountAppTest(pyodide);

  // The code above setting up the worker env is good enough to check if the worker is set up correctly,
  // but it doesn't check the error occurred inside the Streamlit app running in the worker.
  // So, we use the code below to test if the Streamlit app runs without any error.
  const runTestPyFunc = await pyodide.runPython(`
import ast
import asyncio
import warnings
from streamlit.testing.v1 import AppTest
from stlite_lib.server.task_context import home_dir_contextvar


async def run_streamlit_test(entrypoint, home_dir = None):
    at = AppTest.from_file(entrypoint)

    with warnings.catch_warnings(record=True) as w:  # Test warning messages. Ref: https://docs.python.org/3/library/warnings.html#testing-warnings
        warnings.simplefilter("always")
        warnings.filterwarnings("ignore", message=r"\\n?Pyarrow will become a required dependency of pandas in the next major release of pandas")  # Ignore PyArrow version warning from Pandas (https://github.com/pandas-dev/pandas/blob/v2.2.0/pandas/__init__.py#L221-L231)
        # Pyodide 314's pyodide-unix-timezones 1.0.0 wheel, a dependency of
        # pyarrow, ships without its zoneinfo data, so importing pyarrow (and
        # so pandas) always warns. Apps that use a dataframe now import it
        # during the run instead of at boot.
        warnings.filterwarnings("ignore", message=r"Couldn't install timezone db to /usr/share/zoneinfo", category=ImportWarning)

        if home_dir:
            home_dir_contextvar.set(home_dir)
        await at.run()

        if __additionalAppTestCode__:
            bytecode = compile(__additionalAppTestCode__, "<string>", "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
            result = eval(bytecode)  # A coroutine only when the code contains a top-level await
            if asyncio.iscoroutine(result):
                await result

    assert not at.exception, f"Exception occurred: {at.exception}"
    assert len(w) == 0, f"Warning occurred: {w[0].message if w else None}"


run_streamlit_test
`);

  await runTestPyFunc(entrypoint, runtimeHomeDir);
}

suite("Worker integration test running an app", async () => {
  beforeEach(() => {
    vitest.resetModules();
  });

  afterEach(() => {
    vitest.restoreAllMocks();
  });

  for (const testSource of TEST_SOURCES) {
    test(
      // NOTE: Vitest doesn't support concurrent tests in a single file: https://github.com/vitest-dev/vitest/issues/1530
      testSource.name ?? `Running ${testSource.entrypoint}`,
      {
        timeout: 60 * 1000,
      },
      async () => {
        const files = Object.fromEntries(
          await Promise.all(
            Object.entries(testSource.files).map(
              async ([filename, filepathOrContent]) => {
                const content =
                  typeof filepathOrContent === "string"
                    ? await fsPromises.readFile(filepathOrContent)
                    : filepathOrContent.content;
                return [filename, { data: content }];
              },
            ),
          ),
        );

        const { callStartWorkerEnv, initPyodideMock } =
          await mockStartWorkerEnv();
        const pyodide = await callStartWorkerEnv({
          entrypoint: testSource.entrypoint,
          files,
          requirements: testSource.requirements,
        });
        expect(initPyodideMock).toHaveBeenCalledOnce();

        await runStreamlitTest(
          pyodide,
          testSource.entrypoint,
          testSource.additionalAppTestCode,
        );
      },
    );
  }
});

suite("pyarrow through the real worker boot", async () => {
  beforeEach(() => {
    vitest.resetModules();
  });

  afterEach(() => {
    vitest.restoreAllMocks();
  });

  test(
    "the Streamlit wheel brings the real pyarrow, installed before pandas is first imported",
    { timeout: 120 * 1000 },
    async () => {
      const { callStartWorkerEnv } = await mockStartWorkerEnv();
      const pyodide = await callStartWorkerEnv({
        entrypoint: "app.py",
        files: {
          "app.py": { data: "import streamlit as st\nst.write('ok')\n" },
        },
      });

      const result = pyodide.runPython(`
import pandas as pd
import pyarrow as pa
from streamlit import dataframe_util

ipc = dataframe_util.convert_pandas_df_to_arrow_bytes(pd.DataFrame({"a": [1, 2]}))

# pandas registers its interval/period extension types against pyarrow only
# if pyarrow was installed before pandas was first imported; otherwise this
# raises ArrowKeyError (see the note after the install in worker-runtime.ts).
pa.Table.from_pandas(pd.DataFrame({"iv": pd.interval_range(0, 2)}))

# What the assertions below check: pyarrow's version and stub marker show
# whether the real pyarrow or stlite_lib's stub (_pyarrow_shim.py) was
# imported, and the first 4 bytes show what Streamlit's serializer emitted.
[pa.__version__, hasattr(pa, "__stlite_stub__"), ipc[:4] == b"\\xff\\xff\\xff\\xff"]
`);
      const [version, isStub, isArrowIpcStream] = result.toJs() as [
        string,
        boolean,
        boolean,
      ];
      result.destroy();
      // The stub reports version 0.0.1 and sets `__stlite_stub__`; the real
      // pyarrow from the Streamlit wheel's dependencies does neither.
      expect(version).not.toBe("0.0.1");
      expect(isStub).toBe(false);
      // Arrow IPC streams open with the 0xFFFFFFFF continuation marker.
      expect(isArrowIpcStream).toBe(true);
    },
  );
});

suite("Streamlit config through environment variables", async () => {
  beforeEach(() => {
    vitest.resetModules();
  });

  afterEach(() => {
    vitest.restoreAllMocks();
  });

  // Streamlit converts these values with `click`, so the app fails to start
  // if the Streamlit wheel doesn't bring it in.
  test(
    "STREAMLIT_* variables are applied to the config",
    { timeout: 120 * 1000 },
    async () => {
      const { callStartWorkerEnv } = await mockStartWorkerEnv();
      const pyodide = await callStartWorkerEnv({
        entrypoint: "app.py",
        files: {
          "app.py": { data: "import streamlit as st\nst.write('ok')\n" },
        },
        env: {
          STREAMLIT_THEME_BASE: "dark",
          STREAMLIT_SERVER_MAX_UPLOAD_SIZE: "12",
          STREAMLIT_CLIENT_SHOW_SIDEBAR_NAVIGATION: "false",
        },
      });

      const result = pyodide.runPython(`
from streamlit import config

[
    config.get_option("theme.base"),
    config.get_option("server.maxUploadSize"),
    config.get_option("client.showSidebarNavigation"),
]
`);
      const values = result.toJs();
      result.destroy();
      expect(values).toEqual(["dark", 12, false]);
    },
  );
});

suite(
  "Worker integration test running an app with multiple appId (SharedWorker scenario)",
  async () => {
    beforeEach(() => {
      vitest.resetModules();
    });

    afterEach(() => {
      vitest.restoreAllMocks();
    });

    for (const testSource of TEST_SOURCES) {
      test(
        // NOTE: Vitest doesn't support concurrent tests in a single file: https://github.com/vitest-dev/vitest/issues/1530
        testSource.name ?? `Running ${testSource.entrypoint}`,
        {
          timeout: 60 * 1000,
        },
        async () => {
          const files = Object.fromEntries(
            await Promise.all(
              Object.entries(testSource.files).map(
                async ([filename, filepathOrContent]) => {
                  const content =
                    typeof filepathOrContent === "string"
                      ? await fsPromises.readFile(filepathOrContent)
                      : filepathOrContent.content;
                  return [filename, { data: content }];
                },
              ),
            ),
          );

          const { callStartWorkerEnv, initPyodideMock } =
            await mockStartWorkerEnv();

          const appIds = ["foo", "bar", "baz"];

          const pyodideObjects = await Promise.all(
            appIds.map((appId) =>
              callStartWorkerEnv(
                {
                  entrypoint: testSource.entrypoint,
                  files,
                  requirements: testSource.requirements,
                },
                appId,
              ),
            ),
          );

          // Assert all pyodideObjects[i] are the same reference.
          for (let i = 1; i < pyodideObjects.length; i++) {
            expect(pyodideObjects[i]).toBe(pyodideObjects[0]);
          }
          const pyodide: PyodideInterface = pyodideObjects[0];

          expect(
            initPyodideMock,
            "initPyodide() should be called once across multiple app initializations",
          ).toHaveBeenCalledOnce();

          await Promise.all(
            appIds.map((appId) =>
              runStreamlitTest(
                pyodide,
                resolveAppPath(appId, testSource.entrypoint),
                testSource.additionalAppTestCode,
                getAppHomeDir(appId),
              ),
            ),
          );
        },
      );
    }
  },
);

suite(
  "Worker HTTP request serving binary files",
  {
    timeout: 60 * 1000,
  },
  async () => {
    beforeEach(() => {
      vitest.resetModules();
    });

    afterEach(() => {
      vitest.restoreAllMocks();
    });

    test("should serve a binary media file via HTTP without error", async () => {
      const pyodideLoader: typeof import("./pyodide-loader") =
        await vitest.importActual("./pyodide-loader");
      const initPyodide = pyodideLoader.initPyodide;

      let pyodide: PyodideInterface;
      const initPyodideMock = vitest
        .fn()
        .mockImplementation(async (...args: Parameters<typeof initPyodide>) => {
          pyodide = await initPyodide(...args);
          return pyodide;
        });
      vitest.doMock("./pyodide-loader", () => ({
        initPyodide: initPyodideMock,
      }));

      const { startWorkerEnv } = await import("./worker-runtime");

      // Capture all outgoing messages from the worker.
      const outMessages: OutMessage[] = [];
      let onMessage: ReturnType<typeof startWorkerEnv>;

      await new Promise<void>((resolve, reject) => {
        const postMessage: PostMessageFn = (message) => {
          outMessages.push(message);
          if (message.type === "event:loadFinished") {
            resolve();
          } else if (message.type === "event:loadError") {
            reject(message.data.error);
          }
        };

        onMessage = startWorkerEnv(pyodideUrl, postMessage, undefined);

        // Create a minimal 1x1 red PNG (68 bytes).
        const pngBase64 =
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";
        const pngBytes = Uint8Array.from(atob(pngBase64), (c) =>
          c.charCodeAt(0),
        );

        onMessage(
          new MessageEvent("message", {
            data: {
              type: "initData",
              data: {
                files: {
                  "app.py": {
                    data: `
import streamlit as st

st.image("test.png")
`,
                  },
                  "test.png": {
                    data: pngBytes,
                  },
                },
                entrypoint: "app.py",
                wheels: getWheelUrls(),
                archives: [],
                requirements: [],
                moduleAutoLoad: false,
                prebuiltPackageNames: [],
                languageServer: false,
              },
            },
          }),
        );
      });

      // Run the Streamlit app to register the media file in MemoryMediaFileStorage.
      mountAppTest(pyodide!);
      const mediaUrl = await pyodide!.runPythonAsync(`
import warnings
from streamlit.testing.v1 import AppTest
from streamlit.runtime import get_instance

at = AppTest.from_file("app.py")

with warnings.catch_warnings():
    warnings.simplefilter("ignore")
    await at.run()

assert not at.exception, f"Exception occurred: {at.exception}"

# Get the media file URL from the media file storage.
runtime = get_instance()
storage = runtime.media_file_mgr._storage
file_ids = list(storage._files_by_id.keys())
assert len(file_ids) > 0, "No media files found"
f"/media/{file_ids[0]}"
`);

      const mediaPath: string = mediaUrl.toString();

      // Send an HTTP request through the worker message interface
      // and wait for the response via MessageChannel.
      const httpResponse = await new Promise<
        ReplyMessageHttpResponse["data"]["response"]
      >((resolve, reject) => {
        const channel = new MessageChannel();
        channel.port1.onmessage = (event: MessageEvent) => {
          const msg = event.data;
          if (msg.type === "http:response") {
            resolve(msg.data.response);
          } else if (msg.error) {
            reject(msg.error);
          } else {
            reject(new Error(`Unexpected message type: ${msg.type}`));
          }
        };

        onMessage(
          new MessageEvent("message", {
            data: {
              type: "http:request",
              data: {
                request: {
                  method: "GET",
                  path: mediaPath,
                  headers: {},
                  body: "",
                },
              },
            },
            ports: [channel.port2],
          }),
        );
      });

      expect(httpResponse.statusCode).toBe(200);
      // Use constructor name check instead of `instanceof` because the
      // Uint8Array may come from a different realm (jsdom) in the test env.
      expect(httpResponse.body.constructor.name).toBe("Uint8Array");
      expect(httpResponse.body.length).toBeGreaterThan(0);
    });
  },
);

suite(
  "Worker language server test",
  {
    // the tests take bit longer to execute
    // because we are loading pyodide,files..etc.
    // giving extra buffer time so that the test doesn't timeout
    // usually it takes way less time, max 7-8s
    timeout: 60 * 1000,
  },
  async () => {
    let jedi: PyProxy;
    beforeAll(async () => {
      vitest.resetModules();
      const filePath = path.resolve(
        __dirname,
        "../../sharing-editor/public/samples/011_component_gallery/pages/chat.input.py",
      );
      const content = await fsPromises.readFile(filePath);

      const { callStartWorkerEnv } = await mockStartWorkerEnv();
      const pyodide = await callStartWorkerEnv({
        entrypoint: "chat.input.py",
        files: {
          "chat.input.py": { data: content },
        },
        languageServer: true,
      });
      jedi = await pyodide.pyimport("jedi");
    });
    afterAll(() => {
      vitest.restoreAllMocks();
    });

    test("should give suggestions starting with word after the cursor", async () => {
      // Should give suggestions starting with word after the cursor
      const code = `import streamlit as st
st.te
`;
      const codeCompletions = await getCodeCompletions(jedi, code, {
        line: 2,
        column: 5,
      });

      // Should give suggestions for the word after the comma
      expect(codeCompletions.map((item) => item.name)).toEqual([
        "text",
        "text_area",
        "text_input",
      ]);
    });

    test("should give suggestions starting with word after the cursor even when the cursor is at the middle of the word", async () => {
      const code = `import streamlit as st
st.te
`;
      const codeCompletions = await getCodeCompletions(jedi, code, {
        line: 2,
        column: 3,
      });

      const firstItem = codeCompletions[0];
      expect(firstItem.name).toEqual("altair_chart");
    });

    test("should return suggestions for a module when no prefix after the cursor is present", async () => {
      // Should give suggestions for a module when no prefix is present
      const code = `import streamlit as st
st.
`;
      const codeCompletions = await getCodeCompletions(jedi, code, {
        line: 2,
        column: 3,
      });

      expect(codeCompletions.map((item) => item.name).slice(0, 8)).toEqual([
        "altair_chart",
        "App",
        "area_chart",
        "audio",
        "audio_input",
        "auth_util",
        "badge",
        "balloons",
      ]);
    });

    test("should return function arguments", async () => {
      // Should give function arguments suggestions
      const code = `import streamlit as st
x = {}
st.title()
`;
      const codeCompletions = await getCodeCompletions(jedi, code, {
        line: 3,
        column: 9,
      });

      // the code editors use sortText to sort the items in the list
      // before showing them on the UI
      // function arguments have always bigger priority then other suggestions
      expect(codeCompletions.map((item) => item.name)).toEqual(
        expect.arrayContaining(["anchor=", "body=", "help="]),
      );
    });

    test("should give suggestions for local functions", async () => {
      // Should give suggestions for local functions
      const code = `import json
def handle(param_1: int, limit: str = "default") -> str:
  """
  This function returns the parameters as a string.
  """
  return f"Result - param_1: {param_1}, limit: {limit}"

hand
`;
      const codeCompletions = await getCodeCompletions(jedi, code, {
        line: 8,
        column: 4,
      });

      expect(codeCompletions).toEqual([
        expect.objectContaining({
          name: "handle",
          docstring: "This function returns the parameters as a string.",
        }),
      ]);
    });

    test("should handle invalid requests and return empty response", async () => {
      const code = `import math
math.cos()`;

      const suggestions = await getCodeCompletions(jedi, code, {
        line: 3,
        column: 5,
      });

      expect(suggestions).toEqual([]);
    });

    test("should handle invalid requests when the code contains string literals", async () => {
      const code = `'''`;

      const codeCompletions = await getCodeCompletions(jedi, code, {
        line: 1,
        column: 1,
      });

      // When passing a code that contains string literals directly through
      // the JS Proxy, they are escaped and we are getting completions back
      // as you would get in any IDE
      expect(codeCompletions.length).toBeGreaterThan(1);
    });
  },
);
