import { getCollection, type CollectionEntry } from "astro:content";
import path from "node:path";

export type Note = CollectionEntry<"notes">;

/** A note's title is its file name, as in Obsidian, unless it sets one. */
export const fileTitle = (filePath?: string) =>
  path.basename(filePath ?? "Untitled", ".md");

export async function getNotes(): Promise<Note[]> {
  const notes = await getCollection("notes", ({ data }) => !data.draft);
  for (const note of notes) note.data.title ||= fileTitle(note.filePath);
  return notes.sort((a, b) => a.data.title.localeCompare(b.data.title));
}
