// Fetches every pinned file once and confirms each layer's line range exists
// and contains the symbol it claims to show. Run: node scripts/check-code-links.mjs
import { projects } from "../content/projects.ts";

const cache = new Map();
const load = (url) => {
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url, { signal: AbortSignal.timeout(20_000) }).then((res) => {
        if (!res.ok) throw new Error(`${res.status} ${url}`);
        return res.text();
      }),
    );
  }
  return cache.get(url);
};

const results = await Promise.all(
  projects.flatMap((project) =>
    project.layers.map(async (layer) => {
      const raw = `${project.repo.replace("github.com", "raw.githubusercontent.com")}/${project.commit}/${layer.file}`;
      const lines = (await load(raw)).split("\n");
      const [start, end] = layer.lines;
      const slice = lines.slice(start - 1, end);
      const ok = end <= lines.length && slice.join("\n").includes(layer.symbol);
      const first = slice.find((line) => line.trim())?.trim().slice(0, 60);
      return { ok, label: `${project.slug}/${layer.id} ${layer.file}:${start}-${end}  ${first}` };
    }),
  ),
);

for (const { ok, label } of results) console.log(`${ok ? "ok  " : "FAIL"} ${label}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`${results.length - failed}/${results.length} code links correct`);
process.exit(failed ? 1 : 0);
