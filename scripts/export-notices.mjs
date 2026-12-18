import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const read = (path) => readFileSync(path, "utf8");
const { packages } = JSON.parse(read("package-lock.json"));
const fallback = {
  "client-only": "node_modules/react/LICENSE",
  "victory-vendor": "docs/licenses/victory.txt",
  "remark-math": "docs/licenses/remark-math.txt",
  "rehype-katex": "docs/licenses/remark-math.txt",
};
const inventory = [],
  notices = new Map();
function add(label, path) {
  const terms = read(path).replaceAll("\r", "").trim();
  if (!terms) throw Error("Empty license for " + label);
  const labels = notices.get(terms) ?? [];
  labels.push(label);
  notices.set(terms, labels);
}
for (const [dir, info] of Object.entries(packages)) {
  // The private lint workspace and its local link are project files.
  // Include its installed dependencies in the inventory like any others.
  if (!dir || info.link || dir === "tools/next-lint") continue;
  const name = dir.split("node_modules/").at(-1);
  const label = name + "@" + info.version;
  const source = "https://www.npmjs.com/package/" + name + "/v/" + info.version;
  inventory.push(
    [label, info.license, info.dev ? "development" : "runtime", source].join(
      " | ",
    ),
  );
  if (info.dev || !existsSync(dir)) continue;
  const files = readdirSync(dir, { withFileTypes: true }).filter(
    (f) => f.isFile() && /^(licen[cs]e|copying|notice)([._-]|$)/i.test(f.name),
  );
  // Unix platforms ship libvips separately. Windows bundles it with sharp.
  // Both publish their library-by-library licensing table in the README.
  const separateVips = name.startsWith("@img/sharp-libvips-");
  if (separateVips || name.startsWith("@img/sharp-win32-")) {
    const path = join(dir, "README.md");
    const notice = read(path);
    if (
      !/^## Licensing\s*$/m.test(notice) ||
      !/^\| libvips\s*\| LGPL/m.test(notice)
    )
      throw Error("Review libvips notices for " + label);
    add(label, path);
  }
  if (separateVips && !files.length) continue;
  if (!files.length && fallback[name]) add(label, fallback[name]);
  else if (!files.length) throw Error("Review license for " + label);
  for (const f of files) add(label, join(dir, f.name));
}
for (const dir of [
  "node_modules/next/dist/compiled",
  "node_modules/victory-vendor/lib-vendor",
]) {
  for (const entry of readdirSync(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (entry.isFile() && /^(licen[cs]e|notice)([._-]|$)/i.test(entry.name)) {
      const path = join(entry.parentPath, entry.name);
      add(path.replaceAll("\\", "/").split("node_modules/").at(-1), path);
    }
  }
}
// These are shipped in CSS, font files and the legacy browser bundle.
add("Tailwind CSS / Preflight", "node_modules/tailwindcss/LICENSE");
add(
  "modern-normalize (basis for Preflight)",
  "docs/licenses/modern-normalize.txt",
);
add(
  "KaTeX math fonts · SIL Open Font License 1.1",
  "docs/licenses/katex-fonts.txt",
);
const polyfill = read(
  "node_modules/next/dist/build/polyfills/polyfill-nomodule.js",
);
if (!polyfill.includes("core-js/blob/v3.38.1/LICENSE"))
  throw Error("Review the core-js version and license bundled by Next.js");
add("core-js@3.38.1 (bundled by Next.js)", "docs/licenses/core-js-3.38.1.txt");
add(
  "Punycode.js (basis for core-js URL conversion)",
  "node_modules/punycode/LICENSE-MIT.txt",
);
const output = [
  "Field Controls Lab | Third-party notices",
  "The project rights notice does not apply to third-party components.",
  "The inventory includes optional platforms and tools. Notices cover installed runtime packages, bundled components of Next.js and Victory, Tailwind CSS and KaTeX math fonts.",
  inventory.sort().join("\n"),
  ...[...notices].map(
    ([terms, labels]) => labels.sort().join("\n") + "\n\n" + terms,
  ),
];
writeFileSync("public/third-party-notices.txt", output.join("\n\n") + "\n");
console.log(
  inventory.length +
    " locked entries and " +
    notices.size +
    " distinct notice texts.",
);
