"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import bundled from "@/data/site.json";
import {
  editUrl,
  openDraft,
  openLocal,
  validate,
  type Session,
  type Site,
} from "./storage";
import styles from "./editor.module.css";

const sections = ["Projects", "Site text", "Profile & links"];
type Language = "en" | "fa" | "ja";
const languages = { en: "English", fa: "فارسی", ja: "日本語" };
const format = (data: Site) => JSON.stringify(data, null, 2) + "\n";

function download(data: Site) {
  const link = document.createElement("a");
  link.download = "site.json";
  link.href = URL.createObjectURL(
    new Blob([format(data)], { type: "application/json" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function Editor() {
  const [session, setSession] = useState<Session>();
  const [draft, setDraft] = useState(bundled);
  const [local, setLocal] = useState(false);
  const [prepared, prepare] = useState(false);
  const [copied, markCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [section, tab] = useState(0);
  const [index, select] = useState(0);
  const [lang, language] = useState<Language>("en");
  const dirty = !!session && draft !== session.data;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to save changes.",
      );
    } finally {
      setBusy(false);
    }
  }
  function start(file = false) {
    void run(async () => {
      const next = file ? await openLocal() : await openDraft();
      validate(next.data);
      setSession(next);
      setDraft(next.data);
      setLocal(file);
      prepare(false);
      markCopied(false);
      select(0);
      tab(0);
    });
  }
  function save() {
    void run(async () => {
      if (!session) return;
      validate(draft);
      prepare(false);
      markCopied(false);
      setMessage(await session.save(format(draft)));
      if (local) setSession({ ...session, data: draft });
      else prepare(true);
    });
  }
  function update(change: (copy: Site) => void) {
    const copy = structuredClone(draft);
    change(copy);
    prepare(false);
    markCopied(false);
    setDraft(copy);
    setMessage("");
  }
  const project = draft.projects[index];
  function field(
    label: string,
    value: string,
    set: (copy: Site, v: string) => void,
    options?: string[],
    long = false,
  ) {
    const props = {
      value,
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
      ) => update((d) => set(d, e.target.value)),
    };
    return (
      <label key={label}>
        {label.replace(/([a-z])([A-Z])/g, "$1 $2")}
        {options ? (
          <select {...props}>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : long ? (
          <textarea dir="auto" rows={4} {...props} />
        ) : (
          <input
            dir="auto"
            type={label === "color" ? "color" : "text"}
            {...props}
          />
        )}
      </label>
    );
  }
  function fields(get: (data: Site) => Record<string, string | string[]>) {
    return Object.entries(get(draft)).map(([key, value]) =>
      Array.isArray(value)
        ? value.map((v, i) =>
            field(key + " " + (i + 1), v, (d, t) => {
              (get(d)[key] as string[])[i] = t;
            }),
          )
        : field(
            key,
            value,
            (d, t) => {
              get(d)[key] = t;
            },
            undefined,
            ["p1", "p2", "subtitle", "description"].includes(key),
          ),
    );
  }
  function move(delta: number) {
    update((d) => {
      const [p] = d.projects.splice(index, 1);
      d.projects.splice(index + delta, 0, p);
    });
    select(index + delta);
  }
  return (
    <div dir="ltr" lang="en" className={styles.editor}>
      <Link href="/" target="_blank">
        View portfolio ↗
      </Link>
      <h1>Portfolio editor</h1>
      <div role="status">{busy ? "Working…" : message}</div>
      {!session ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            start();
          }}
        >
          <h2>Edit a draft</h2>
          <p>
            Start from the public content on main. Your draft stays in this tab
            until you copy or download it. Only GitHub can authorize changes to
            the site.
          </p>
          <button disabled={busy} className={styles.primary}>
            Open latest content
          </button>
          <p>
            Sign in only on github.com. Never paste passwords or access tokens
            here.
          </p>
          {process.env.NODE_ENV === "development" && (
            <>
              <hr />
              <p>
                Working locally? Choose src/data/site.json in Chrome or Edge.
              </p>
              <button disabled={busy} type="button" onClick={() => start(true)}>
                Open local file
              </button>
            </>
          )}
        </form>
      ) : (
        <fieldset disabled={busy}>
          <div className={styles.row}>
            <strong>
              {local ? "Local file" : "Draft from main"}
              {dirty ? " · Unsaved" : ""}
            </strong>
            <button onClick={() => download(draft)}>Download backup</button>
            <button
              onClick={() => {
                if (!dirty || confirm("Discard unsaved edits?")) {
                  setSession(undefined);
                  setDraft(bundled);
                  setMessage("");
                }
              }}
            >
              Close editor
            </button>
            <button disabled={!dirty} className={styles.primary} onClick={save}>
              {local ? "Save file" : "Prepare for GitHub"}
            </button>
          </div>
          {prepared && !local && (
            <section>
              <h2>Review on GitHub</h2>
              <p>
                Copy the entire draft, then open the file on GitHub and sign in
                there. Replace the file contents, review the diff and commit to
                main only if it matches your edits. If the file changed
                meanwhile, reopen the latest version first.
              </p>
              <div className={styles.row}>
                <button
                  onClick={() =>
                    void run(async () => {
                      await navigator.clipboard.writeText(format(draft));
                      markCopied(true);
                      setMessage(
                        "Copied site.json. The live site is unchanged.",
                      );
                    })
                  }
                >
                  {copied ? "Copy again" : "Copy site.json"}
                </button>
                <a href={editUrl} target="_blank" rel="noopener noreferrer">
                  Open site.json on GitHub ↗
                </a>
              </div>
              <p>
                This tab cannot detect a commit. After committing, close the
                draft and reopen the latest content to verify it.
              </p>
            </section>
          )}
          <p>
            All saved content is public, including hidden entries. Use public
            links only.
          </p>
          <div className={styles.row}>
            {sections.map((s, i) => (
              <button
                key={s}
                aria-pressed={section === i}
                onClick={() => tab(i)}
              >
                {s}
              </button>
            ))}
            <select
              aria-label="Editing language"
              value={lang}
              onChange={(e) => language(e.target.value as Language)}
            >
              {Object.entries(languages).map(([v, name]) => (
                <option key={v} value={v}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          {section === 0 ? (
            <div className={styles.grid}>
              <aside>
                <button
                  onClick={() => {
                    select(draft.projects.length);
                    update((d) =>
                      d.projects.push({
                        title: "New project",
                        slug: "new-project",
                        status: "hidden",
                        group: "web",
                        color: "#264353",
                        language: "",
                        stack: [],
                        github: "",
                        site: "",
                        backend: "",
                        layout: "single",
                        images: [{ src: "", thumb: "", alt: "" }],
                        en: ["", ""],
                        fa: ["", ""],
                        ja: ["", ""],
                      }),
                    );
                  }}
                >
                  + Add project
                </button>
                {draft.projects.map((p, i) => (
                  <button
                    key={i}
                    aria-pressed={index === i}
                    onClick={() => select(i)}
                  >
                    {p.title || "Untitled"}
                  </button>
                ))}
              </aside>
              <section>
                <div className={styles.row}>
                  <button disabled={!index} onClick={() => move(-1)}>
                    Move up
                  </button>
                  <button
                    disabled={index === draft.projects.length - 1}
                    onClick={() => move(1)}
                  >
                    Move down
                  </button>
                  <button
                    disabled={draft.projects.length === 1}
                    onClick={() => {
                      if (
                        confirm("Remove " + project.title + " from the draft?")
                      ) {
                        update((d) => d.projects.splice(index, 1));
                        select(Math.max(0, index - 1));
                      }
                    }}
                  >
                    Remove
                  </button>
                </div>
                <div className={styles.pair}>
                  {(
                    [
                      "title",
                      "slug",
                      "status",
                      "group",
                      "language",
                      "color",
                      "layout",
                      "github",
                      "site",
                      "backend",
                    ] as const
                  ).map((key) =>
                    field(
                      key,
                      project[key],
                      (d, v) => {
                        d.projects[index][key] = v;
                      },
                      key === "status"
                        ? ["published", "soon", "hidden"]
                        : key === "group"
                          ? ["web", "other"]
                          : key === "layout"
                            ? [
                                "single",
                                "windows",
                                "mono",
                                "weather",
                                "othello",
                              ]
                            : undefined,
                    ),
                  )}
                </div>
                {field(
                  "Stack (comma separated)",
                  project.stack.join(","),
                  (d, v) => {
                    d.projects[index].stack = v.split(",");
                  },
                )}
                <h2>{languages[lang]}</h2>
                {["Caption", "Description"].map((key, i) =>
                  field(
                    key,
                    project[lang][i],
                    (d, v) => {
                      d.projects[index][lang][i] = v;
                    },
                    undefined,
                    i === 1,
                  ),
                )}
                <h2>Screenshots</h2>
                <p>
                  Use an existing /path or HTTPS image URL. Leave thumb blank to
                  reuse the full image.
                </p>
                {project.images.map((image, i) => (
                  <div key={i}>
                    <hr />
                    {fields((d) => d.projects[index].images[i])}
                    <button
                      disabled={!i}
                      onClick={() =>
                        update((d) => {
                          const list = d.projects[index].images;
                          list.splice(i - 1, 0, ...list.splice(i, 1));
                        })
                      }
                    >
                      Move earlier
                    </button>
                    <button
                      disabled={project.images.length === 1}
                      onClick={() =>
                        update((d) => d.projects[index].images.splice(i, 1))
                      }
                    >
                      Remove image
                    </button>
                  </div>
                ))}
                <button
                  onClick={() =>
                    update((d) =>
                      d.projects[index].images.push({
                        src: "",
                        thumb: "",
                        alt: "",
                      }),
                    )
                  }
                >
                  + Add image
                </button>
              </section>
            </div>
          ) : section === 1 ? (
            <section>
              {Object.keys(draft.dictionaries[lang]).map((name) => (
                <div key={name}>
                  <h2>{name}</h2>
                  {fields(
                    (d) =>
                      d.dictionaries[lang][
                        name as keyof Site["dictionaries"]["en"]
                      ],
                  )}
                </div>
              ))}
              <h2>Project labels</h2>
              {fields((d) => d.labels[lang])}
            </section>
          ) : (
            <section>
              <h2>Metadata</h2>
              {fields((d) => d.meta)}
              <h2>About</h2>
              {(["portrait", "signature"] as const).map((key) =>
                field(key, draft.about[key], (d, v) => {
                  d.about[key] = v;
                }),
              )}
              {draft.about.tools.map((list, i) =>
                field(
                  "Tools " + (i + 1) + " (comma separated)",
                  list.join(","),
                  (d, v) => {
                    d.about.tools[i] = v.split(",");
                  },
                ),
              )}
              {draft.contacts.map((c, i) => (
                <div key={i}>
                  <h2>Contact {i + 1}</h2>
                  {fields((d) => d.contacts[i])}
                </div>
              ))}
            </section>
          )}
        </fieldset>
      )}
    </div>
  );
}
