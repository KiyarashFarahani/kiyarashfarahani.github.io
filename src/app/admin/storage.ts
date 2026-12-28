import type site from "@/data/site.json";

export type Site = typeof site;
export type Session = { data: Site; save: (text: string) => Promise<string> };

const repository = "KiyarashFarahani/kiyarashfarahani.github.io";
const path = "src/data/site.json";
export const editUrl =
  "https://github.com/" + repository + "/edit/main/" + path;

async function readPublished() {
  const response = await fetch(
    "https://api.github.com/repos/" +
      repository +
      "/contents/" +
      path +
      "?ref=main",
    {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
    },
  );
  if (!response.ok)
    throw Error(
      "Could not read site.json on main (" +
        response.status +
        "). Check that the file has been published and try again.",
    );
  const source = await response.json();
  if (!source.sha || source.encoding !== "base64")
    throw Error("Unexpected GitHub file response.");
  const bytes = Uint8Array.from(atob(source.content), (char) =>
    char.charCodeAt(0),
  );
  return {
    sha: source.sha,
    data: JSON.parse(new TextDecoder().decode(bytes)) as Site,
  };
}

// Public read only. The repository owner reviews and commits on github.com.
export async function openDraft(): Promise<Session> {
  const source = await readPublished();
  return {
    data: source.data,
    async save() {
      if ((await readPublished()).sha !== source.sha)
        throw Error(
          "The file on main changed. Download your draft and reopen the latest version before merging your edits.",
        );
      return "Draft checked. Copy the file below and review the changes on GitHub.";
    },
  };
}

export async function openLocal(): Promise<Session> {
  const picker = (
    window as Window & {
      showOpenFilePicker?: () => Promise<FileSystemFileHandle[]>;
    }
  ).showOpenFilePicker;
  if (!picker) throw Error("Open in Chrome or Edge to edit files directly.");
  const [handle] = await picker.call(window);
  if (handle.name !== "site.json")
    throw Error("Choose src/data/site.json in this repository.");
  const read = async () => (await handle.getFile()).text();
  let original = await read();
  return {
    data: JSON.parse(original),
    async save(text) {
      if ((await read()) !== original)
        throw Error("File changed on disk. Download a backup and reopen it.");
      const stream = await handle.createWritable();
      await stream.write(text);
      await stream.close();
      original = text;
      return "Saved to site.json on this computer.";
    },
  };
}

export function validate(data: Site) {
  function https(value: string) {
    return /^https:\/\/[^/]/i.test(value) && URL.canParse(value);
  }
  const image = (value: string) => /^\/[^/\\]/.test(value) || https(value);
  if (![data.about.portrait, data.about.signature].every(image))
    throw Error("Use /paths or HTTPS for profile pictures.");
  if (
    data.contacts.some(
      (c) => !https(c.href) && !/^mailto:[^\s@]+@[^\s@]+$/.test(c.href),
    )
  )
    throw Error("Use HTTPS or mailto links for contacts.");
  if (!data.projects.some((p) => p.status === "published"))
    throw Error("Keep at least one published project.");
  const slugs = new Set();
  for (const p of data.projects) {
    const fail = (message: string) => {
      throw Error((p.title || "Untitled project") + " — " + message);
    };
    if (
      !p.title.trim() ||
      !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) ||
      slugs.has(p.slug)
    )
      fail("Give each project a title and unique lowercase URL slug.");
    slugs.add(p.slug);
    if (p.github && !/^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/.test(p.github))
      fail("Use a public GitHub repository URL.");
    if ([p.site, p.backend].some((v) => v && !https(v)))
      fail("Use HTTPS for links.");
    const min =
      p.layout === "windows"
        ? 3
        : ["mono", "weather"].includes(p.layout)
          ? 2
          : 1;
    if (p.images.length < min)
      fail("This layout needs at least " + min + " images.");
    if (p.layout === "othello" && p.images.length !== 1)
      fail("Use a single board illustration.");
    if (
      p.images.some(
        (i) =>
          (p.layout !== "othello" && !image(i.src)) ||
          (i.thumb && !image(i.thumb)),
      )
    )
      fail("Use /paths or HTTPS for screenshots.");
  }
}
