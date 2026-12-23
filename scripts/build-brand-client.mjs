import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

export async function buildBrandClient() {
  const directory = path.resolve("dist/public/brand-app");
  const result = await build({
    entryPoints: ["client/src/brand-boot.ts"],
    outdir: directory,
    entryNames: "[name]-[hash]",
    chunkNames: "[name]-[hash]",
    bundle: true,
    splitting: true,
    minify: true,
    metafile: true,
    platform: "browser",
    format: "esm",
    target: "es2020",
    jsx: "automatic",
    alias: {
      "@": path.resolve("client/src"),
      "@shared": path.resolve("shared"),
    },
    define: {
      "process.env.NODE_ENV": '"production"',
      "import.meta.env.BASE_URL": '"/"',
      "import.meta.env.DEV": "false",
      "import.meta.env.PROD": "true",
    },
  });
  const entry = Object.entries(result.metafile.outputs).find(
    ([, item]) => item.entryPoint === "client/src/brand-boot.ts"
  );
  if (!entry) throw new Error("Brand bootstrap output missing");
  const bootstrap =
    "/" +
    path
      .relative(path.resolve("dist/public"), path.resolve(entry[0]))
      .replaceAll(path.sep, "/");
  const css = entry[1].cssBundle
    ? fs.readFileSync(entry[1].cssBundle, "utf8")
    : "";
  fs.writeFileSync(
    "dist/brand-runtime.json",
    JSON.stringify({ bootstrap, css })
  );
  fs.writeFileSync(
    "dist/brand-runtime-meta.json",
    JSON.stringify(result.metafile)
  );
}
