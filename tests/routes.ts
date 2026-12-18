import next from "next";
import { createServer } from "node:http";
import { catalog } from "../lib/load-course";
import { route } from "../lib/course";
import assert from "node:assert/strict";
async function run() {
  const app = next({ dev: false, hostname: "127.0.0.1" });
  await app.prepare();
  const server = createServer(app.getRequestHandler());
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const addr = server.address();
    if (!addr || typeof addr === "string")
      throw Error("Missing server address");
    const root = "http://127.0.0.1:" + addr.port;
    const modules = catalog();
    const paths = [
      "/",
      "/progress",
      "/practice",
      "/library",
      "/cheat-sheets",
      "/labs",
      "/labs/real-world-pid?scenario=hydraulicStick",
      ...modules.flatMap((m) => [
        "/course/" + m.id,
        "/cheat-sheets/" + m.id,
        ...m.lessons.flatMap((l) => [route(l), "/labs/explore/" + l.id]),
      ]),
    ];
    const search = await (await fetch(root + "/api/search")).json();
    assert.equal(search.length, 335);
    for (let i = 0; i < paths.length; i += 4)
      await Promise.all(
        paths.slice(i, i + 4).map(async (path) => {
          const res = await fetch(root + path);
          const body = await res.text();
          assert.equal(res.status, 200, path);
          assert.ok(
            !body.includes("NEXT_HTTP_ERROR_FALLBACK") &&
              !body.includes('id="__next_error__"'),
            path,
          );
          if (path.split("/").length === 4 && path.startsWith("/course/"))
            assert.ok(
              body.includes('id="interview"') && body.includes('id="lab"'),
              path,
            );
          if (path.startsWith("/labs/explore/"))
            assert.ok(body.includes('class="sandbox"'), path);
        }),
      );
    console.log(
      paths.length + " pages and " + search.length + " search entries verified",
    );
  } finally {
    server.close();
    server.closeAllConnections();
    await app.close();
  }
}
run()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
