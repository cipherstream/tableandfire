/** Turns Obsidian's [[links]] and ![[image embeds]] into ordinary Markdown. */
import path from "node:path";
import {
  WIKILINK, findAttachment, findFile, parseLink, slugify, vaultFiles,
} from "../utils/vault";

const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;

export default function remarkWikilinks() {
  return (tree: any, file: any) => {
    const files = vaultFiles();
    const from = path.dirname(file.path);

    const convert = (value: string) => {
      const out: any[] = [];
      let last = 0;
      for (const match of value.matchAll(WIKILINK)) {
        const [whole, bang, inner] = match;
        const { page, heading, alias } = parseLink(inner!);
        if (match.index > last) out.push({ type: "text", value: value.slice(last, match.index) });
        last = match.index + whole.length;

        const attachment = bang && IMAGE.test(page) ? findAttachment(page) : undefined;
        if (attachment) {
          const url = path.relative(from, attachment).split(path.sep).map(encodeURIComponent).join("/");
          const alt = alias && !/^\d+(x\d+)?$/.test(alias) ? alias : page.replace(IMAGE, "");
          out.push({ type: "image", url, alt });
          continue;
        }

        const label = alias ?? (page || heading || "");
        const target = page ? findFile(files, page) : undefined;
        if (page && !target) {
          out.push({ type: "text", value: label });
          continue;
        }
        const hash = heading ? `#${slugify(heading)}` : "";
        out.push({
          type: "link",
          url: `${target?.url ?? ""}${hash}`,
          children: [{ type: "text", value: label }],
        });
      }
      if (last < value.length) out.push({ type: "text", value: value.slice(last) });
      return out;
    };

    const visit = (node: any) => {
      if (!node.children || node.type === "link") return;
      node.children = node.children.flatMap((child: any) => {
        if (child.type === "text") return convert(child.value);
        visit(child);
        return [child];
      });
    };
    visit(tree);
  };
}
