/**
 * Reads the Obsidian vault so [[wiki-links]] can be resolved and backlinks
 * listed. Plain Node, used by the Markdown plugin and by the pages.
 */
import fs from "node:fs";
import path from "node:path";

export const VAULT = path.resolve(process.cwd(), "vault");

const SECTIONS = { posts: "blog", notes: "notes" } as const;

export interface VaultFile {
  name: string;
  url: string;
  body: string;
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}/]+/gu, "-")
    .replace(/(^|\/)-+|-+(?=\/|$)/g, "$1");
}

export const WIKILINK = /(!?)\[\[([^\]\n]+?)\]\]/g;

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

/** Every published Markdown file (drafts and _underscore files left out). */
export function vaultFiles(): VaultFile[] {
  return Object.entries(SECTIONS).flatMap(([folder, route]) => {
    const root = path.join(VAULT, folder);
    return walk(root)
      .filter((f) => f.endsWith(".md") && !path.basename(f).startsWith("_"))
      .flatMap((file) => {
        const body = fs.readFileSync(file, "utf8");
        const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(body)?.[1] ?? "";
        if (/^draft:\s*true\s*$/m.test(frontmatter)) return [];
        const id = slugify(path.relative(root, file).replace(/\.md$/, ""));
        return [{ name: path.basename(file, ".md"), url: `/${route}/${id}/`, body }];
      });
  });
}

/** Splits "Note#Heading|shown text" into its parts. */
export function parseLink(inner: string) {
  const [target = "", alias] = inner.split("|");
  const [page = "", heading] = target.split("#");
  return { page: page.trim(), heading: heading?.trim(), alias: alias?.trim() };
}

export function findFile(files: VaultFile[], page: string): VaultFile | undefined {
  const wanted = page.split("/").pop()!.toLowerCase();
  return files.find((f) => f.name.toLowerCase() === wanted);
}

export function findAttachment(name: string): string | undefined {
  const wanted = name.split("/").pop()!.toLowerCase();
  return walk(path.join(VAULT, "attachments")).find(
    (f) => path.basename(f).toLowerCase() === wanted,
  );
}

/** Pages that link to the page at `url`. */
export function backlinks(url: string): VaultFile[] {
  const files = vaultFiles();
  return files.filter((file) => {
    if (file.url === url) return false;
    const prose = file.body.replace(/```[\s\S]*?```|`[^`\n]*`/g, "");
    return [...prose.matchAll(WIKILINK)].some(
      (m) => findFile(files, parseLink(m[2]!).page)?.url === url,
    );
  });
}
