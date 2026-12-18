import next from "next";
import { existsSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { books } from "../lib/curriculum";
import { studyHits, contents } from "../lib/book-content";
import { lessonReading } from "../lib/lesson-reading";
import { catalog, lessons } from "../lib/load-course";
import { readingCodes, route } from "../lib/course";
import { sources } from "../lib/sources";
import { bankFor, bankQuestions } from "../lib/question-bank";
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
    const all = lessons();
    const links = all.flatMap((l) =>
      lessonReading(l).map((r) => ({
        course: route(l),
        book: r.href.split("#")[0],
        anchor: r.href.split("#")[1],
      })),
    );
    const paths = [
      "/",
      "/progress",
      "/about",
      "/blog",
      "/pricing",
      "/practice",
      "/library",
      "/credits",
      "/labs/textbooks",
      ...books.map((b) => "/practice/chapters?book=" + b.code),
      ...contents().map((x) => x.href),
      "/cheat-sheets",
      "/labs",
      "/labs/real-world-pid?scenario=hydraulicStick",
      ...modules.flatMap((m) => [
        "/course/" + m.id,
        "/course/" + m.id + "?quiz=1",
        "/cheat-sheets/" + m.id,
        ...m.lessons.flatMap((l) => [route(l), "/labs/explore/" + l.id]),
      ]),
    ];
    for (const file of [
      "/practice/flywheel_mpc.m",
      "/practice/control-workbook.ipynb",
    ]) {
      const response = await fetch(root + file);
      assert.equal(response.status, 200, file);
      const text = await response.text();
      if (file.endsWith(".ipynb")) assert.equal(JSON.parse(text).nbformat, 4);
      else assert.match(text, /function .*flywheel_mpc/);
    }
    const diagram = await fetch(root + "/step-response.svg");
    assert.equal(diagram.status, 200);
    assert.match(diagram.headers.get("content-type") ?? "", /image\/svg\+xml/);
    const drawing = await diagram.text();
    assert.match(drawing, /<polyline id="curve"/);
    assert.doesNotMatch(
      drawing,
      /<script|<image|<foreignObject|\bhref="(?!#)/i,
    );
    const csv = await fetch(root + "/question-bank.csv");
    assert.equal(csv.status, 200);
    const exported = await csv.text();
    const notices = await fetch(root + "/third-party-notices.txt");
    assert.equal(notices.status, 200);
    const terms = await notices.text();
    for (const named of [
      "react@",
      "katex@",
      "@fontsource-variable/inter@",
      "lucide-react@",
      "SIL OPEN FONT LICENSE",
      "with Reserved Font Name KaTeX_AMS.",
      "Design Science, Inc.",
      "Copyright (c) Tailwind Labs, Inc.",
      "2014-2024 Denis Pushkarev",
      "Copyright (c) Nicolas Gallagher",
      "Copyright Mathias Bynens",
    ])
      assert.ok(terms.includes(named), named);
    const sharpPackages = existsSync("node_modules/@img")
      ? readdirSync("node_modules/@img")
      : [];
    if (sharpPackages.some((name) => /^sharp-(libvips|win32)-/.test(name)))
      assert.match(terms, /^\| libvips\s*\| LGPL/m);
    const search = await (await fetch(root + "/api/search")).json();
    // 116 formulas, 164 lesson interview cards and 46 standalone bank questions.
    assert.equal(search.length, 326 + studyHits().length);
    for (const item of bankQuestions) {
      const match = search.find((hit: { name: string }) => hit.name === item.q);
      assert.equal(
        match?.href,
        `/course/${item.module}/${item.lesson}#${item.id}`,
      );
      assert.ok(
        exported.includes('"' + item.q.replaceAll('"', '""') + '"'),
        item.id,
      );
    }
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
          assert.ok(body.includes('href="/third-party-notices.txt"'), path);
          assert.ok(body.includes('href="/credits"'), path);
          if (path === "/credits" || path === "/library") {
            for (const [code, s] of Object.entries(sources)) {
              assert.ok(body.includes('id="' + code + '"'), path + "#" + code);
              const link: string = path === "/credits" ? s.url : "/credits#" + code;
              assert.ok(body.includes('href="' + link + '"'), link);
              if (path === "/credits")
                assert.ok(body.includes(s.authors), code);
            }
          }
          if (
            path.startsWith("/library/") ||
            path.startsWith("/practice/chapters")
          ) {
            const code = path.startsWith("/library/")
              ? path.split("/")[2]
              : path.split("=")[1];
            assert.ok(body.includes('href="/credits#' + code + '"'), path);
          }
          if (
            path.startsWith("/cheat-sheets/") ||
            (path.startsWith("/course/") && path.split("/").length === 4)
          ) {
            const items = all.filter(
              (l) => path === route(l) || path === "/cheat-sheets/" + l.module,
            );
            assert.ok(items.length, path);
            for (const l of items)
              for (const code of readingCodes(l.reading))
                assert.ok(
                  body.includes('href="/credits#' + code + '"'),
                  path + " missing " + code,
                );
          }
          if (path === "/practice") {
            for (const item of bankQuestions) {
              assert.ok(body.includes(item.id), item.id);
            }
          }
          if (path === "/progress")
            assert.ok(body.includes("Clear course progress"));
          if (path.includes("real-world-pid"))
            assert.ok(!body.includes('type="email"'));
          if (path.endsWith("?quiz=1"))
            assert.ok(
              body.includes("One new situation per lesson") &&
                body.includes("module-quiz"),
              path,
            );
          if (path.split("/").length === 4 && path.startsWith("/course/")) {
            assert.ok(
              body.includes('id="interview"') &&
                body.includes('id="lab"') &&
                body.includes('id="check"') &&
                body.includes("katex-mathml") &&
                !body.includes("katex-error") &&
                body.includes("#part-") &&
                body.includes('type="number"'),
              path,
            );
            for (const item of bankFor(
              path.split("/")[2],
              path.split("/")[3],
            )) {
              assert.ok(body.includes('id="' + item.id + '"'), item.id);
            }
            const course = modules.find((m) => m.id === path.split("/")[2])!;
            const outline = body.match(
              /<nav aria-label="Lesson sections">([\s\S]*?)<\/nav>/,
            )?.[1];
            const menu = body.match(
              /<nav aria-label="Module lessons">([\s\S]*?)<\/nav>/,
            )?.[1];
            assert.ok(outline && menu, path);
            const sections = Array.from(
              body.matchAll(
                /<section class="lesson-section [^"]+" id="([^"]+)"/g,
              ),
              (m) => m[1],
            );
            const links = Array.from(
              outline.matchAll(/href="#([^"]+)"/g),
              (m) => m[1],
            );
            assert.ok(sections.length > 0, path);
            assert.deepEqual(links, sections, path);
            for (const [id, content] of [
              ["module-links", menu],
              ["lesson-links", outline],
            ]) {
              const panel = body.match(
                new RegExp(`<aside id="${id}"[^>]*>([\\s\\S]*?)</aside>`),
              )?.[1];
              assert.ok(panel?.includes(content), path + " missing " + id);
              assert.ok(body.includes(`aria-controls="${id}"`), path);
            }
            for (const lesson of course.lessons)
              assert.ok(
                menu.includes('href="' + route(lesson) + '"'),
                path + " missing " + lesson.title,
              );
            assert.ok(menu.includes('aria-current="page"'), path);
            if (course.id === "F-0") {
              const topic = all.find((l) => route(l) === path)!;
              assert.ok(
                body.includes("Where you’ll use this in the course"),
                path,
              );
              for (const target of all.filter((l) =>
                topic.applications?.includes(l.id),
              ))
                assert.ok(
                  body.includes('href="' + route(target) + '"'),
                  path + " → " + target.id,
                );
            } else {
              assert.ok(
                body.includes('aria-label="Review prerequisites"'),
                path,
              );
              for (const topic of all.filter((l) =>
                l.applications?.includes(path.split("/").at(-1)!),
              ))
                assert.ok(
                  body.includes('href="' + route(topic) + '"'),
                  path + " → " + topic.id,
                );
            }
          }
          if (/^\/course\/F-[0A-D]\//.test(path)) {
            for (const marker of [
              'id="principle"',
              'id="math"',
              'id="example"',
              'class="worked-values"',
              'id="reflect"',
              'class="reasoning"',
            ]) {
              assert.ok(body.includes(marker), path + " missing " + marker);
            }
            assert.ok(
              body.indexOf('id="example"') < body.indexOf('id="lab"'),
              path,
            );
          }
          for (const edge of links) {
            if (edge.course === path)
              assert.ok(
                body.includes('href="' + edge.book + "#" + edge.anchor + '"'),
                edge.course + " → " + edge.book,
              );
            if (edge.book === path)
              assert.ok(
                body.includes('id="' + edge.anchor + '"') &&
                  body.includes('href="' + edge.course + '"'),
                edge.book + " → " + edge.course,
              );
          }
          if (path.startsWith("/practice/chapters"))
            assert.ok(body.includes("Worked solution"), path);
          if (path.startsWith("/library/")) {
            assert.ok(
              body.includes('class="book-part"') &&
                body.includes("Worked solution"),
              path,
            );
            assert.ok(!body.includes("katex-error"), path);
            for (const hit of studyHits().filter((h) =>
              h.href.startsWith(path + "#"),
            )) {
              const anchor = hit.href.split("#")[1];
              assert.ok(body.includes('id="' + anchor + '"'), hit.href);
            }
          }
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
