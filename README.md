# Claude Takeout

A Chrome extension to export Claude.ai conversations to Markdown, JSON, or comprehensive ZIP archives.

## Features

- **Multiple Export Formats** - Markdown, Markdown + files, ZIP Archive, JSON
- **ZIP Archive Export** - Full archive with responses, artifacts, metadata, code snippets
- **Bulk Export** - Export all your Claude conversations, or only what changed, and your claude.ai artifacts, into a folder or one ZIP, with progress and a Stop button; and your Cowork and Claude Code sessions, each with its own checkbox
- **Project Support** - Exports project files, system prompts, and prefixes filenames with project name
- **Keyboard Shortcuts** - Quick export with Alt+key combinations
- **Branched Conversation Handling** - Correctly follows conversation tree
- **Artifact Extraction** - Extracts and embeds created files
- **Thinking Blocks** - Preserves Claude's reasoning with proper summaries
- **Tool Use Display** - Formatted display of web search, bash, file operations
- **Offline Viewer** - Every ZIP includes `viewer.html`, a page for reading the exported chats in a browser without the extension, with Projects and All chats pages when there are several chats
- **Two sections** - **This chat** and **Everything on claude.ai**, each with its own buttons; a Settings screen holds the few preferences
- **Sidebar Mode** - Keep the exporter open while browsing conversations
- **No Configuration Required** - Auto-detects your organization ID

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the `claude-takeout` folder

**From a release ZIP (beta testers):** unzip `claude-takeout-<version>.zip` into a folder of its own, then follow steps 2-4 and select that folder. To update, unzip the new release over it and click the reload arrow on the extension's card in `chrome://extensions/`.

**Making a release ZIP:** `node tools/package_extension.js` writes `dist/claude-takeout-<version>.zip` with only the files the extension needs (Node 20+). It refuses when a file the extension uses is missing from its list.

## Usage

### Export Current Conversation

1. Navigate to a conversation on [claude.ai](https://claude.ai)
2. Click the Claude Takeout extension icon
3. Choose your export format

### Export Everything on claude.ai

1. Navigate to [claude.ai](https://claude.ai) (any page)
2. Click the Claude Takeout extension icon
3. Under **Everything on claude.ai**, choose:
   - **All** or **Changes only** (what is new or changed since your last export from this browser)
   - **Chats** and/or **Artifacts** (tick one or both; Artifacts alone is what Export Artifacts was)
   - **Folder** or **ZIP**
4. Click **Export selected**. The panel shows each step with a count and a **Stop** button. When it finishes, **Done** says what was saved and where, and lists any warnings.

**Count** is optional: it asks claude.ai how many chats and artifacts there are (and how many changed) and shows the numbers beside the checkboxes. It runs only when you click it, and the numbers are kept for 10 minutes.

Every chat in an Export All already has its own Markdown, JSON and ZIP files, so there are no separate bulk Markdown or JSON buttons.

## Export Formats

### Markdown
**"Markdown"** (under Also as)
- Single `.md` file with full conversation
- Artifacts referenced (compatible with `replace_filepaths.py`)
- Includes thinking blocks, tool use, timestamps

### Markdown + files
**"Markdown + files"** (artifacts inline)
- Single `.md` file with artifacts embedded in code blocks
- Self-contained, no external file references

### ZIP Archive
**"Export ZIP"** (full archive)

Creates a comprehensive archive:

```
[Project_Name-project]_{conversation}_claude-chat.zip
├── README.md                    # Table of contents
├── meta.md                      # Statistics, word counts, metadata
├── prompts.md                   # All prompts with response links
├── responses_text_only.md       # Combined pure text responses
├── full_chat.md                 # Complete conversation (artifacts in code blocks)
├── integrated_chat.md           # Markdown artifacts flow seamlessly
├── integrated_chat.txt          # Plain text version (no markdown formatting)
├── code_snippets.md             # All extracted code blocks
├── links_and_sources.md         # URLs + web search sources by domain
├── errors.txt                   # Warnings with recovery hints, then notes (only when there are some)
├── original.json                # Original JSON export
├── viewer.html                  # Offline viewer (unzip first, then open it)
├── viewer-check.gif             # 1x1 image the viewer uses to detect an unzipped folder
├── viewer-files/part-NNNN.js    # text of large uploads, only when there are some
├── responses/
│   ├── 001_title_response.md       # Pure text response
│   ├── 001_title_response.full.md  # Response with thinking/tools/embedded artifacts
│   └── ...
├── artefacts/                   # Files Claude made, diagrams it drew, files on its messages
│   ├── document.md
│   ├── script.py
│   ├── wiring_diagram.svg
│   └── ...
├── published/                   # Pages Claude published on claude.ai (only when the chat published some; a single-chat ZIP only, Export All uses artifacts/)
│   └── Dining_room_guide_LkJG.../
│       ├── published.json           # Versions, files and which are the same as an artefact
│       └── v1/index.html            # A version's files, when they are not already in artefacts/
├── images/                      # Images Claude looked at, and from its web searches (with permission)
├── attachments/                 # Pasted text files (extracted content)
│   ├── meeting_notes.txt
│   └── ...
├── project/                     # Claude Project data (if conversation is in a project)
│   ├── project.json                # Project metadata
│   ├── prompt_template.md          # System prompt/instructions
│   ├── docs.json                   # Document list metadata
│   ├── research_notes.md           # Full file (from API)
│   ├── large_file_truncated.md     # Truncated file (from view tool fallback)
│   └── ...
└── uploads/                     # Downloaded PDFs, images, etc.
    ├── document.pdf
    ├── image.png
    └── ...
```

*Note: The `[Project_Name-project]_` prefix only appears for conversations that are part of a Claude Project.*

**Offline viewer:** unzip the archive, then open `viewer.html` in Chrome. It lists the chats, searches across them, and shows messages, thinking, tool calls, artifacts, uploads and project files. A mega-ZIP has one `viewer.html` at its root covering every chat. It needs no network. Previews of generated HTML files run their scripts in a sandbox, cut off from the viewer, other chats and your disk, and normal web requests are blocked. The browser doesn't let the viewer block every route, though, so a generated file containing injected code could send out its own text and the `.js` and `.css` files from that chat when previewed. Be careful previewing files from someone else's export.

### JSON
**"JSON"**
- Raw API response with complete data
- Useful for backup or custom processing

### Export Artifacts

Untick **Chats** and leave **Artifacts** ticked under **Everything on claude.ai**, pick **Folder** or **ZIP**, and click **Export selected**. It saves every artifact on claude.ai/artifacts, whichever chat or project made it:

```
claude-takeout-artifacts-<your name>-2026-11-16_1530/
├── viewer.html                      # Browse the artifacts as cards, with previews
├── viewer-files/                    # Preview data (part-NNNN.js) and card pictures (thumbs/)
├── index.html                       # A plain list of the artifacts; no scripts, works from disk
├── index.md                         # The same list as Markdown
├── export-manifest.json             # kind: "artifacts", every artifact's uuid, title, folder and version
├── errors.txt                       # Only when something went wrong
└── <Title>_<id>/                    # One folder per artifact
    ├── artifact.json                # Format 2: title, kind, source, every version with its files and SHA-256, notes
    ├── <version>/                   # One folder per version saved (the current one)
    │   └── <the version's files>
    └── <version>.zip                # The current version zipped, when it has two or more files
```

A Claude Docs document is listed with a link, not saved: its text isn't available as a file. Open `viewer.html` in Chrome, from the unzipped folder.

### ZIP of everything (Bulk Export)
**Everything on claude.ai with Chats ticked, as ZIP**

Creates a single archive containing all your conversations:

```
claude-takeout-2026-01-01.zip
├── index.md                         # Master list with links to all conversations
├── export-manifest.json             # Every chat in the archive, with its updated_at
├── conversation_one/
│   ├── README.md
│   ├── meta.md
│   ├── prompts.md
│   ├── responses_text_only.md
│   ├── full_chat.md
│   ├── integrated_chat.md
│   ├── code_snippets.md
│   ├── links_and_sources.md
│   ├── original.json
│   ├── responses/
│   │   └── ...
│   ├── artefacts/
│   │   └── ...
│   └── project/
│       └── ...
├── conversation_two/
│   └── ... (same structure)
└── ...
```

Each conversation folder has the identical structure to individual ZIP exports, except that pages Claude published are saved once, in the shared `artifacts/` folder at the root, and each chat's README links there.

`artifacts/` holds one folder per artifact, `<Title>_<id>/`, with an `artifact.json` (format 2) and one subfolder per version (every version claude.ai keeps, since v1.21, and each version a chat published; the current version also as `<version>.zip` when it has two or more files), plus `index.html`, `index.md` and, if something failed, `errors.txt`. Every page a chat published gets a folder, also with **Artifacts** unticked; with it ticked (the default), the artifacts claude.ai lists are added, and the index lists pages claude.ai no longer lists under "Published from chats, not in claude.ai's list". Export All writes no `published/` folder. `artifacts` is a reserved name (and `published` stays one), so no chat folder takes it. One `viewer.html` at the root covers the chats and the artifacts.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Alt+Z` | This chat: Export ZIP |
| `Alt+M` | This chat: Markdown |
| `Alt+E` | This chat: Markdown + files (artifacts inline) |
| `Alt+J` | This chat: JSON |
| `Alt+A` | Export selected (Everything on claude.ai); was Export All (Markdown) |
| `Alt+R` | Refresh |

*Shortcuts work when the popup or sidebar is open and showing the main screen, not Settings, Exporting, Done or Export stopped*

## Sidebar Mode

The extension can open as a sidebar panel that stays visible while you browse conversations.

### Opening the Sidebar

**One-time:**
- Right-click the extension icon → **Open side panel**

**Make it default:**
1. Click the extension icon to open popup
2. Click the gear icon (Settings)
3. Enable **"Open as sidebar by default"**
4. Now clicking the icon opens the sidebar instead of the popup

### Benefits of Sidebar Mode

- Stays open while navigating between conversations
- No need to re-open for each export
- Wider view on larger screens
- Auto-updates when conversation data changes

## Technical Features

### Branched Conversation Handling
Correctly traces the conversation tree via `current_leaf_message_uuid` to handle regenerated responses - only exports the active conversation branch.

### Artifact Extraction
Automatically extracts artifacts from both `create_file` and `artifacts` tool calls and makes them available in exports. Supports 24+ content types with automatic file extension mapping (e.g., `text/markdown` → `.md`).

### Text Attachments
Extracts pasted text files that have `extracted_content` in the JSON. These are files you pasted or dropped into the conversation. Saved to the `attachments/` folder in ZIP exports with full text content preserved.

*Note: Binary files (PDF, DOCX, XLSX, etc.) are saved as `.txt` since only the extracted text content is available in the JSON.*

### Project Support
When exporting conversations from Claude Projects, the extension provides comprehensive project data:

**Filename Prefix**: All exports from project conversations are prefixed with `[Project_Name-project]_` for easy identification:
- `[My_Research-project]_conversation_name.md`
- `[My_Research-project]_conversation_name_claude-chat.zip`

The prefix is applied on every export path (single MD / Embedded MD / ZIP / JSON and the bulk equivalents). When the page-side fetch only returns `project_uuid` without the nested `project.name`, the extension transparently resolves the name from the `/projects/<uuid>` endpoint before generating the filename.

**Project Metadata** (ZIP exports):
- `project/project.json` - Full project metadata from API
- `project/prompt_template.md` - System prompt/instructions extracted as markdown
- `project/docs.json` - Document list metadata

**Project Documents**: Full project files are downloaded via API when available. Falls back to extracting viewed portions from conversation if API fails.
- Uploaded knowledge files: `project/files/` in a single-chat ZIP, or the shared `projects/<project>/files/` in a mega-ZIP
- Full files: `project/filename.md`
- Truncated files (from view tool): `project/filename_truncated.md`

### Uploaded Files (PDFs, Images)
Downloads uploaded files (PDFs, images, etc.) directly from Claude's servers using your session authentication. Saved to the `uploads/` folder in ZIP exports. Includes:
- PDF documents (with page count metadata)
- Images (PNG, JPG, etc.)
- Other uploaded file types

The extension tries multiple URL patterns when downloading, including constructing URLs from file UUIDs when no direct URL is available.

*Note: The Python companion script can only extract metadata for uploaded files since it doesn't have browser session access.*

### Web Search Sources
Extracts metadata from web search results, including:
- Source title and URL
- Site domain and name
- Citation status (citable, missing)

Sources are grouped by domain in `links_and_sources.md` alongside conversation links.

### Thinking Block Summaries
Uses Claude's actual `summaries` array when available for accurate thinking block descriptions.

### Dynamic Code Fences
Automatically uses ```` (4 backticks) when content contains ``` to prevent nesting issues.

### UTF-8 Encoding & Mojibake Repair
All markdown files include a UTF-8 BOM (Byte Order Mark) to ensure browsers correctly interpret encoding when opening files via `file://` URLs.

Additionally, text content is scanned and repaired for mojibake (UTF-8 bytes misinterpreted as Windows-1252). Supports comprehensive character ranges including Greek, Cyrillic, box drawing, mathematical symbols, subscripts/superscripts, and emojis.

### Tool Use Display
Specific formatting for common tools:
- `web_search` - Shows query and formatted results
- `web_fetch` - Shows URL being fetched
- `bash_tool` - Shows truncated command
- `str_replace` - Shows "Edit: filename"
- `view` / `read_file` - Shows "Reading: filename"
- `create_file` - Shows "Creating artifact: filename"
- `artifacts` - Shows "Creating/Updating artifact: title"

### Citation References
When Claude uses web search, citations are converted to linked references with Wikipedia-style back-links:

**In text:** `...text about Hildegard[[1]](#ref-1) and more[[1]](#ref-1)...`

**References:**
```
1. [Hildegard of Bingen](https://wikipedia.org/...) - wikipedia.org [[1]](#cite-1), [[1:1]](#cite-1-1), [[1:2]](#cite-1-2)
2. [Another Source](https://example.com/...) - example.com [[2]](#cite-2), [[2:1]](#cite-2-1)
```

- Each citation in text links to its reference
- Back-links `[[1]], [[1:1]], [[1:2]]` link back to each citation position
- Replaces multiple ↩︎ arrows with numbered clickable links

### Statistics & Metadata
ZIP export includes:
- **Model name** - Parsed to show variant (e.g., "Claude 4.5 Sonnet")
- **Duration** - Time between first and last message
- **Starred status** - Whether conversation is starred
- **Features used** - Web Search, Artifacts, Extended Thinking
- Message counts (prompts, responses)
- Word counts (prompts, responses, total)
- Artifact count
- Text attachment count
- Project file count
- Uploaded file count
- Web search sources count
- Code block count with language breakdown
- URL count grouped by domain
- Timeline (first message, last message, export time)

## How It Works

The extension reads the chat in your tab's URL and requests it directly:

- `GET /api/organizations/{orgId}/chat_conversations` - List all conversations
- `GET /api/organizations/{orgId}/chat_conversations/{id}` - Get full conversation

Your existing session cookies are used for authentication (no API keys needed).

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension configuration (Manifest V3) |
| `background.js` | Service worker for sidebar panel behavior |
| `injected.js` | Org ID fallback (runs in page context) |
| `content.js` | Bridge between page and extension |
| `popup.html` | Extension popup UI |
| `sidepanel.html` | Sidebar panel UI |
| `popup.js` | Export logic and markdown conversion |
| `takeout-viewer.js`, `viewer/` | Builds `viewer.html` for ZIP exports |
| `export-core.js` | Extractors shared by the extension and the tools |
| `tools/` | `build_viewer.js`, which adds a viewer to older archives |
| `jszip.min.js` | ZIP generation library |

## Troubleshooting

### "Sign in to claude.ai and open a chat"
The extension couldn't find your organization. Sign in, then open a chat.

### "Open a chat to export it"
You're on Claude but not viewing a specific conversation. Click into a chat. Export All still works.

### "Can't reach this tab"
The extension couldn't connect to the page. Reload the Claude tab.

### Export buttons disabled
The selected chat is loading, couldn't be loaded, or you're not on a chat page. The **This chat** card says which; **Try again** reloads it. Export selected stays available on any claude.ai page.

### Bulk export is slow
Each conversation requires a separate API request. A 300ms delay is added between requests to avoid rate limiting. For 100 conversations, expect ~30 seconds.

### Some conversations failed to export
Check the browser console for error details. Common causes:
- Conversation was deleted
- Network timeout
- Rate limiting (try again later)

### ZIP export fails
- Check browser console for specific error
- Try exporting as Markdown first to verify data capture
- Large conversations may take a moment to process

## Privacy & Security

Claude Takeout runs in your browser and talks only to claude.ai. It has no server, no analytics and no account of its own.

**What it reads.** It uses your existing claude.ai sign-in (the session cookie the site already set) to call the same endpoints claude.ai's own pages use: your chats, projects and their files, uploads, the artifacts list and published pages, Claude Code and Cowork sessions, and your display name (only for the export's file name). It stores no password, token or API key.

**Where the data goes.** Only into the ZIP or folder you save. Nothing is uploaded or sent to anyone. Published pages and artifact card pictures come from claude.ai's own file host (`*.frame.claudeusercontent.com`). The private access token those requests need stays inside the claude.ai tab and is never written into an export, shown or logged.

**What it keeps in Chrome.** In the extension's own storage: your settings, your organization ID, and a record of what the last Export All saved (chat, artifact and session IDs with their update times, no content) so **Changes only** can skip what didn't change. The counts are kept for 10 minutes and cleared when Chrome closes. Removing the extension deletes all of it.

**Permissions Chrome asks for:**

| Permission | Why |
|---|---|
| Read and change your data on claude.ai | To call claude.ai's endpoints as you, and to find your organization ID. It never changes anything on claude.ai: every request reads. |
| `activeTab`, `scripting` | To reach the claude.ai tab you're on, including one that was open before the extension was installed or reloaded. |
| `storage` | Settings and the record above. |
| `sidePanel` | The optional side panel. |
| Optional: read your data on all websites (`https://*/*`) | Only asked when you choose it: Settings > **Web images and card pictures**, or Chrome's prompt during a ZIP export that has such images. Used only to save images from Claude's web searches and artifacts' card pictures, fetched without cookies. Without it those images are links or tiles and nothing else changes. Folder exports never ask. |

**Sessions.** A Claude Code or Cowork session export keeps only the listed fields of each event, removes `<system-reminder>` blocks and masks text shaped like API keys and tokens. It never saves the session's environment settings. The masking catches common key formats, not every secret, so read a session's transcript before you share it.

**Your exports are private.** An export holds the full text of your chats, files and sessions. Treat it like the chats themselves. The offline viewer works with no network; previews of generated pages run in a sandbox (see [USAGE.md](USAGE.md) for what a preview can and can't reach).

**Open source.** Every file the extension runs is in this repository, unminified apart from the vendored libraries (JSZip, marked, KaTeX, highlight.js).

## Technical Documentation

See [TECHNICAL.md](TECHNICAL.md) for a comprehensive technical writeup covering:
- How conversations are loaded, and the JSON structure
- Message chain resolution for branched conversations
- Content blocks and the tools the exporter understands
- Artifact extraction with per-turn versions
- Files: pasted text, uploads, files Claude made, project files
- Web search sources and citations
- The ZIP layout, `errors.txt`, and `replay_bash.py`
- The offline viewer and viewers for older archives
- API endpoints and authentication

## Companion CLIs

Two stdlib-only Python 3 scripts and one Node tool ship with the extension:

| Tool | Purpose |
|---|---|
| `extract_artifacts.py` | Offline reconstruction of every artifact version from `original.json`. Byte-identical output to the extension's `extractArtifacts`. Useful when you only have the JSON, or for validating exports via `diff -r`. |
| `replay_bash.py` | Post-export recovery: replays Claude's `bash_tool` commands in a tmpdir, under an OS sandbox on macOS, with per-command confirmation, to reconstruct artifacts the extension flagged as `artifact_opaque_mutation`. |

`tools/build_viewer.js` (Node 20+) gives archives from before v1.6 an offline viewer. Run it on a folder of exports: `node tools/build_viewer.js <folder> --dry-run` first, then without `--dry-run`.

See [USAGE.md](USAGE.md) for full CLI documentation, and [docs/WASM_REPLAY_APPROACH.md](docs/WASM_REPLAY_APPROACH.md) for the architectural reasoning behind keeping bash replay in a separate CLI rather than embedding it in the extension.

## Changelog

### v1.27.3

- **Files that open on claude.ai no longer fail with HTTP 404** - In some browsers the panel's own requests to claude.ai don't carry your sign-in, although the claude.ai tab is signed in. An export then listed uploads, project documents, project files and the project's details as HTTP 404 in `errors.txt`, while the same links opened fine in the browser. When claude.ai refuses such a request, the extension now asks again through the claude.ai tab, where the chat itself is loaded, and keeps using the tab for the rest of the export. A file over 32 MB can't take that route and still fails in such a browser.

### v1.27.2

- **Damaged session pictures no longer break an export** - claude.ai sent a few pictures in Claude Code sessions whose data doesn't decode. A ZIP export with one of them failed as a whole, and a folder export left an empty image file listed only in `write-errors.txt`. Such a picture is now left out, the transcript says "image not saved (image data is damaged)", and the session's warning counts it. A folder export never leaves an empty file when a file's data doesn't decode.

### v1.27.1

- **The viewer looks like claude.ai today** - `viewer.html` follows claude.ai's current look: a white page (near black in dark mode) with neutral greys, Claude's replies in a 15px serif with claude.ai's line spacing, paragraph and heading gaps, list indents, blue links, plain inline code, full-width tables, and claude.ai's prompt bubbles and column width. It uses claude.ai's own fonts when they are installed on the computer, and otherwise Charter or Georgia. Archives made before keep the look they were made with.
- **Fewer Claude Docs warnings** - When Claude corrected text in a Claude Doc with find-and-replace across bold, italics or a link, the export now makes the same change; it used to look for the text with its formatting marks and warn. Edits to a diagram's code no longer warn either, since the document shows the diagram by its caption.
- **May not match only where it applies** - When an edit couldn't be rebuilt, the viewer now shows **May not match** only on the versions made from that edit on. Earlier versions match the chat and carry no badge.

### v1.27.0

- **Google Docs, Sheets and Slides a chat made are saved** - When Claude made or edited a Google Doc, Sheet or Slides file through claude.ai's Google connectors, the export now downloads it from Google, as it is now, into `google/`, using your Google sign-in in Chrome, and the README links it on Google. By default Docs come as DOCX, PDF and Markdown, Sheets as XLSX and PDF, Slides as PPTX and PDF; **Settings > Google files** picks other formats (ODT, TXT, ODS, ODP) or none. In the viewer each one is a card after the step that last changed it: it opens as its PDF in the side panel, with links to every saved format and to the file on Google. It uses the same permission as web images, now called **Web images, card pictures and Google files** in Settings. A file Google won't hand over is a warning with its link. Files Claude only found in a search are not saved.
- **No script warning for a draft printed to a PDF** - When the command that last changed an HTML draft also made a file Claude then sent (a PDF printed from it, say), the draft is now a quiet note, as drafts beside their delivered files already were, rather than a warning to run `replay_bash.py`.
- **Pasted files get an extension, and CSV shows as a table** - Text pasted into a prompt that claude.ai named without an extension is saved as `.csv` when it reads as CSV, else by its type or as `.txt`, so it opens in the right app. In the viewer, a CSV or TSV file opens as a table, with a **Text** button for the file as written.

### v1.26.3

- **Claude Docs documents from December on are whole again** - claude.ai changed how its Docs tool writes a document's sections, and the export saved new documents with every section marked as not written, plus a warning. It reads the new form now, and also follows claude.ai's newer edits: deleting sections or paragraphs and inserting new text, as when Claude rewrites a document's whole body or adds a diagram. Older chats are rebuilt as before.

### v1.26.2

- **No false script warning after Claude rewrites a file** - When a bash or Python command changed a file the export can't follow, and Claude later wrote the whole file again (`Write`, `create_file`, a heredoc), the export still warned that the file might be out of date, though its saved text was Claude's final one. A whole rewrite now makes the file known again: the earlier commands no longer warn, and later simple edits (`sed -i`, appends, Python text swaps) are replayed again.

### v1.26.1

- **Clearer advice on the artifact list warnings** - When claude.ai's quick list missed some artifacts and the export found them by paging, `errors.txt` gave the advice for an artifact that wasn't saved. It now says they are saved and only their card pictures are missing. A list that couldn't be read in full gets its own advice: compare `index.md` with claude.ai/artifacts.

### v1.26.0

- **Design boards built on claude.ai's templates now work offline** - A Design board that fills in placeholders such as `{{count}}`, repeats lists and shows or hides parts used to show its raw placeholders in the viewer. It now looks as it does on claude.ai, tables included, and in Interact mode or Open alone you can use it: buttons, checkboxes, typing, timers. A board's state starts fresh whenever it is rebuilt (zoomed far out, scrolled far away, Open alone and back). Components from a design system (`<x-import>`) aren't drawn, and the board says so. Older archives get this when their viewer is rebuilt with `build_viewer.js --force`.

### v1.25.7

- **Versions saved counts files only** - The Done screen's count of artifact versions saved no longer includes Claude Docs documents, which have no files to save.
- **Smaller background worker** - The service worker answers only the side panel setting and leaves every other message alone; two unused messages are gone.
- **Tests** - New tests for the background worker and for asking for the card-picture permission; `tests/README.md` lists every test file.

### v1.25.6

- **View-only artifacts say so** - An artifact shared with you to view only can't be downloaded: claude.ai lists its files but refuses them to viewers. The export now asks for one file, stops at the refusal, and gives one plain warning (make your own copy on claude.ai, or ask the owner for edit access) instead of an "HTTP 403" line per file. Its older versions aren't asked for, and its row says "view only".

### v1.25.5

- **Count follows the org** - Count's numbers are kept under the org the claude.ai tab answered for. A count that finishes after you switched org, or that the tab answered for another org, isn't shown ("organization changed").
- **Nothing changed no longer blocks Export selected** - The summary still says it, but the button stays enabled, so a chat made right after a Count can be exported without waiting 10 minutes.
- **Stop is quicker during artifacts** - Stop now ends a version's file downloads before the next file, not after the whole version. The version is left incomplete, fetched again next time, and not counted as a warning.
- **No ZIP of part of a version** - A version with a file that couldn't be saved no longer gets a `<ver>.zip` beside its folder, which looked complete.
- **Settings stay in step** - A change made in the popup reaches an open side panel, and the other way round. A change made while an export runs takes effect when it ends.
- **No names in console messages** - The extension's console messages no longer carry chat, file or project names.

### v1.25.4

- **Privacy & Security rewritten for beta testers** - What the extension reads, where data goes, what it keeps in Chrome, and why it asks for each permission.
- **Side panel names the right folder** - A published page's version that can't open from the viewer said "the published folder" in an Export All, where it is in `artifacts/`. It now says the artifacts folder there, and the published folder only in a single chat's ZIP.

### v1.25.3

- **A Design's boards in the side panel** - A Design that a session published, or that an empty chat was opened from, now shows its canvas right in the side panel: the boards from `project/canvas.json`, drawn offline, with the same zoom, Move and Interact, and Open alone as on the Artifacts screen. The panel's version buttons switch the canvas between versions; a version saved before the Design had boards shows the Design's poster. Other typed artifacts keep the v1.25.2 note linking the Artifacts screen.

### v1.25.2

- **Designs no longer stay on "Loading…" in the side panel** - A Design (or another of claude.ai's typed artifacts) starts from claude.ai's own loader page, which never finishes away from claude.ai. When a session or a chat opened from an artifact shows one in the side panel, the panel now says it only runs on claude.ai and links its canvas on the Artifacts screen, which draws the boards offline. The Code view still shows the files.

### v1.25.1

- **A session's artifacts open beside it in the viewer** - Each page a Cowork or Claude Code session published now gets a card in the reply that published it, as a chat's published page does, instead of a folded step. Click the card and the page opens in the side panel with its preview, its version menu, Open file and Download, read from the copy in the export's `artifacts/` folder. The artifact links in the session's top bar open the same panel, and the panel's **Open artifact** still goes to the Artifacts screen. Back and Forward open and close the panel. A page that isn't in the export shows the card with its claude.ai link. The old-archive tools (`build_viewer.js`, `merge_archives.js`) give sessions the same cards from an archive's artifacts.
- **Chats opened from an artifact** - Opening an artifact on claude.ai makes an empty chat that, on claude.ai, opens straight to the artifact. In the viewer such a chat now says "Opened from the artifact <title>" and opens that artifact in the side panel from the export's `artifacts/` folder; when the export doesn't have it, the line links to the artifact on claude.ai. Its `README.md` and `full_chat.md` say the chat was opened from the artifact and has no messages, with the same link. A chat with messages is unchanged.

### v1.25.0

- **Cowork and Claude Code sessions in Export All** - claude.ai lists Cowork sessions (from the desktop app) and Claude Code sessions (run from the command line with remote control) apart from your chats, so Export All never saved them. A third checkbox on the main screen, **Sessions** ("Claude Code and Cowork", on by default, under Chats and Artifacts), now saves each Cowork session in a `sessions/` folder: `transcript.md` (your prompts, Claude's replies, thinking and one line per tool step), `README.md` (dates, counts and the artifacts it made, linked), `session.json` and its `images/`. `index.md` lists them in a Sessions table. Sessions can be exported alone: then no chat list is asked for and `index.md` says chats were not ticked. **Changes only** takes a session again when it has new activity, also when no chat changed, and works with Sessions alone. Count doesn't count sessions, so with Sessions ticked the panel never says "Nothing changed".
- **Claude Code command-line sessions are off by default** - Their tool output can hold text from your own computer (a `.env` file, a command's output). Tick **Include CLI sessions (run on your computer)** under **Sessions** on the main screen to save them (it is greyed out while Sessions is unticked, and keeps its value); with it off only Cowork (cloud) sessions are fetched, any other kind is left out too, and `index.md` says how many were left out. Before anything is written, `<system-reminder>` text is removed and common key shapes (Anthropic, GitHub, AWS and Slack keys and tokens, AWS temporary keys, bearer tokens, private keys) are replaced by `[masked]`. That is best effort: read a session before you share it.
- **Sessions in the viewer** - A **Sessions** entry (only when the export has sessions) opens a list, and a session opens as a read-only transcript with its steps folded and its pictures. Search finds session prompts and replies. An artifact made in a session says "Made in session" and links to it, and the session links its artifacts. The old-archive tools (`build_viewer.js`, `merge_archives.js`) keep and merge sessions, and recognize an archive that holds only sessions; a merged `index.md` lists the sessions too.
- **Limits** - claude.ai's session list returns at most 100 sessions and can't be paged; a list of exactly 100 warns that it may be incomplete. An account claude.ai gives no sessions (it answers 403 or 404) gets a quiet note, "Code and Cowork sessions: not available for this account", not a warning. The Exporting screen shows its Sessions row only when there are sessions to fetch. A page of events too large to pass to the panel is asked for again in smaller pages. Not saved: the files a session wrote (the artifacts it published are saved), sessions claude.ai doesn't list, and a session's `claude.ai/chat/...` address.

### v1.24.3

- **Faster Export All** - The next chat is fetched while the current one is written, instead of one after the other with a fixed pause after each. Requests to claude.ai keep the same pace (one at a time, at least 200 ms apart), and a chat claude.ai asks to slow down for (429), or fails to send on its side, is tried again up to three times after a pause instead of failing. Images Claude looked at in a chat download four at a time.
- **Faster search in big viewers** - The search index holds each message's text once instead of three times, and a snippet is only cut for the results the sidebar shows, so searching a large Export All uses less memory and answers sooner.
- **Snappier Projects and Chats pages** - Filters remember the folded titles between keystrokes, chats are sorted once, and opening a chat finds its project at once.
- **The panel's This chat card** counts a chat's files once per version of the chat, not on every refresh.

### v1.24.2

- **Drag in the viewer** - A press on a zoomed picture or the Design canvas released outside it no longer leaves the drag on: moving back over it with no button pressed doesn't pan any more.
- **SVG files without a size** - An SVG with no viewBox and no fixed width and height opens as a page again, instead of a cropped 300×150 picture.
- **Projects pages** - Back or Forward to Projects, a project page or Chats finds it as you left it: the filter, the rows shown with Show more and the scroll (the sidebar's entries still start afresh). Long instructions collapse by their drawn height, so wide text such as Chinese or Japanese gets Show more too. A chat's project section names a second project of the same name "Name (2)", as its page does, and that label no longer moves to the other project when it gets a newer chat. A project whose id looks like the key of a project without one can always be opened.

### v1.24.1

- **Export selected from the popup runs in the sidebar** - The popup closes when it loses focus, for example when you click the claude.ai tab, and a ZIP export running inside it was lost with no message. Like a folder export, the popup now opens the sidebar with your choices (ZIP included) carried over; click **Export selected** there. If the sidebar can't open, the choices aren't left behind for later.
- **A closed or reloaded claude.ai tab** - Export All asks the tab again after a reload (re-injecting its helper, only into a claude.ai page) instead of failing every chat that is left. When the tab is gone, it stops asking and finishes with the chats it has, ZIP or folder, with a warning saying how many were not exported; only the exported chats are recorded, so **Changes only** takes the rest next time.
- **Older artifact versions after a sign-out** - When claude.ai answers 401 partway through an artifact's older versions, the artifact is no longer recorded as complete, so the next **Changes only** export fetches the versions it missed.
- **One export at a time across the popup and sidebars** - Two **Export selected** runs in different pages could overwrite each other's record of what was exported. A second one now says another export is running.
- **Shortcuts on macOS** - The Alt (Option) shortcuts now work on a Mac, where Option+letter types a symbol; other keyboard layouts keep the letter they type.

### v1.24.0

- **Projects and All chats in the viewer** - In a viewer with more than one chat, the sidebar now has **Projects** and **Chats** entries above a shorter Recents list of the 30 newest chats, with **View all** below it. **Projects** is a grid of cards (name, description, chat count, last update) with a filter box; a card opens the project's page: its chats, newest first, beside its instructions and knowledge files. **Chats** lists every chat, 200 at a time with **Show more**, each with a link to its project. A chat's project section has **Open project**, and shows "Project · <name>" when the project has no instructions or knowledge. The sidebar shows Projects only when some chat belongs to a project. Filter boxes are on Projects, on Chats, and on a project page only when it has more than 10 chats; press `/` on a page to jump to its filter. The filter ignores case, not accents, and clears when you leave the page. Projects in the viewer now carry their id, description and last update, and the same project in several chats is shown once, from its newest copy.
### v1.23.3

- **Tiles when far out on the Design canvas** - Below 20%, as at Fit for a big design, each board is a plain tile with its title and its page doesn't run, so seeing the whole of a design with many boards stays quick. Zoom in to 20% or more and the boards near the view come back to life.

### v1.23.2

- **A Design canvas like claude.ai's** - The canvas sits in a window as tall as the page and moves inside it, off the edges, with no scrollbars and a dotted background that moves with it. It opens fitted to the width, from the top; **Fit** now shows the whole design, and you can zoom from 10% to 200%. Move and Interact are a pill at the bottom of the canvas, an arrow (Interact) and a hand (Move), also on the keys **V** and **H**; the zoom bar sits at the bottom right. In Interact the wheel or a two-finger swipe over the space between boards moves the canvas, and Ctrl/Cmd with the wheel or a pinch zooms. However far you move it, some of the design stays in view; Tab to a board brings it into view. Far out, boards show only their titles. A one-finger drag on a touch screen moves the canvas; a two-finger pinch there doesn't zoom it, use the buttons.

### v1.23.1

- **Move and Interact on the Design canvas** - The canvas's zoom bar starts with two buttons, **Move** and **Interact**. A canvas opens in Move: the mouse wheel zooms about the pointer (also while the canvas is still smaller than the window), Shift with the wheel or a sideways swipe on a trackpad scrolls sideways, and you drag anywhere, boards included, to move around. The boards' pages keep running, they just don't take the mouse. **Interact** is the canvas as before, where you can click and scroll inside the boards; hold Space there to move for a moment. Cmd with the wheel zooms at the same rate as the plain wheel in Move; Ctrl with the wheel or a pinch zooms faster. The viewer keeps your choice while it is open, including after Open alone and Back.

### v1.23.0

- **Zoom and drag in the viewer** - Pictures zoom from Fit up to 800%, in the gallery, the side panel and the upload pop-ups: pinch on a trackpad, Ctrl or Cmd with the mouse wheel, the buttons of the zoom bar, double-click, or the keys `+`, `-`, `0` and `1`. Drag a zoomed picture to move it. In the gallery the plain mouse wheel zooms too. Diagrams open in the gallery, so they zoom as well.
- **SVG files show as pictures** - An SVG file in the viewer is now a picture that zooms, in the chat viewer and on the Artifacts screen. An SVG with a script, or one the browser cannot read as a picture, stays in the sandboxed frame as before.
- **Zoom bar for pages** - A generated HTML page in the viewer has a zoom bar under it (25% to 200%), with **Fit width** for a page wider than the frame. This works on the Artifacts screen and for Design boards opened alone too.
- **Zoom and drag on the Design canvas** - The canvas zooms from Fit to 200% with the bar, a pinch or Ctrl or Cmd with the wheel, and you drag its background to move around. Back from a board keeps your zoom.

### v1.22.2

- **A notebook edit no longer hides a later change** - When Claude edited a file with `NotebookEdit` and then changed it with a `sed` command, the export replayed the `sed` onto the text from before the notebook edit, and gave no warning. That file now gets a warning pointing at `replay_bash.py`, as other edits the export can't follow do.

### v1.22.1

- **A warning means something is missing** - Many exports turned amber over things that lose nothing. Those are now **notes**: they are listed in the chat's `README.md` under **About some files** and in `errors.txt` under **Notes**, but not counted on the Done screen, in the footer or in `index.md`, and the status stays green. One quiet line on Done says how many there are. Warnings stay for what is really missing.
- **Drafts and helper scripts** - When a command the export can't follow changed a file, and Claude then delivered or presented files from the same folder (or below), the changed file is noted as a draft of them. A draft in `/home/claude` also counts files delivered from claude.ai's outputs folder, when the name matches or a later command copied or built from the draft into it. A script Claude only ran (`.py`, `.sh`, `.bash`, `.pl` or `.rb`, never delivered) is noted as a helper script. The viewer marks them **Draft** and **Helper script**, softer than **May not match**. A file delivered or presented under its own name at or after its last change is the final state: it replaces the rebuilt file and its last version, and nothing is listed. Anything else stays an `artifact_opaque_mutation` warning, now one per file with the number of commands, and under the file's right name: a relative path is read against the command's working directory (`cd` in the same command or an earlier one); when that directory may be wrong and the path names no known file, every file of that name gets the warning.
- **More edits replayed** - Literal `sed -i` substitutions, `cat >> file << 'EOF'` appends and short Python scripts that only read a file, `replace` literal strings and write it back are now replayed, so those files' versions and final state are right without `replay_bash.py`. A command whose result shows it failed is not replayed. Anything else in the command, or any other script, leaves the file to `replay_bash.py` as before; `extract_artifacts.py` replays the same shapes.
- **Renamed files** - Two different files with one name are both kept, as before; the renamed one is now a note (`name_changed`) naming both paths, not a warning.
- **Claude Docs diagrams from Claude's screenshots** - When Claude took a screenshot of a document's diagram, the export's `.md` and `.html` show that picture where the caption stood (from `images/`), and the diagram no longer counts as missing. Each diagram's code is kept as `<document>_diagram<N>.jsx`. The viewer still shows diagrams by caption.
- **Smaller fixes** - claude.ai's empty message right after a complete answer no longer trips the export health check. The Done list names diagram and web-image warnings in plain words, and a web image a site refused (403) or that is gone (404) no longer suggests a setting that can't help. `replay_bash.py` no longer reads `cat >> file` as a new file named `>file`.

### v1.22.0

- **A new panel** - The popup and sidebar now have two sections. **This chat** has **Export ZIP** and three smaller buttons, Markdown, **Markdown + files** (the old Embedded) and JSON, beside a card showing which chat is loaded. **Everything on claude.ai** has **All** or **Changes only**, **Chats** and **Artifacts** checkboxes, **Folder** or **ZIP**, and **Export selected**. Settings is its own screen (file names, thinking blocks, web images and card pictures, open as sidebar, show shortcuts), with the version and a What's new link.
- **Progress, Done and Stop** - A running export shows a step each for chats, artifacts and the viewer and index, with counts, the warnings so far and a **Stop** button. It ends on **Done** (what was saved, where, the warnings and the files that explain them) or **Export stopped**. Stopping a folder export keeps the files already written and writes no viewer, index or manifest, and nothing is recorded, so the next Changes only export takes those chats again. Stopping a ZIP export downloads nothing.
- **A failed chat no longer stops Export All in red** - A chat that can't be exported inside Export All now ends the run on **Done** with a warning (amber) naming it, and the other chats are saved as usual.
- **Count on demand** - **Count** shows how many chats and artifacts claude.ai has, and how many changed since your last export. It runs only when you click it; the numbers are kept for 10 minutes. The panel footer shows your last export and its warnings.
- **Export All (Markdown), (Embedded) and (JSON) are gone** - Every Export All already writes each chat's Markdown and JSON in its own folder, so use those, or **Markdown**, **Markdown + files** and **JSON** under This chat for one chat. **Export Artifacts** is now **Everything on claude.ai** with Chats unticked and Artifacts ticked.
- **Shortcuts** - `Alt+A` now runs **Export selected** (it was Export All (Markdown)); `Alt+E` is Markdown + files. Shortcuts work on the main screen only.
- **Folder export from the popup** - Chrome lets only the sidebar pick a folder, so the popup opens the sidebar with your choices (Changes only, Chats, Artifacts) carried over; click **Export selected** there.
- **Smaller changes** - Settings no longer holds All or changes, Chats, Artifacts and Folder or ZIP; they are on the main screen. A failed reload of the chat now shows **Couldn't load this chat** with **Try again**.

### v1.21.0

- **Every version of every artifact** - Export Artifacts and Export All now save every version claude.ai keeps of each artifact, not only the current one, each in its own `<version>/` folder, so an export is a full backup: if claude.ai deletes a version, or a whole artifact, an export you already made still has it. On a first export this means more files and time (on one account: 68 versions instead of 19). Claude Docs are as before (claude.ai doesn't serve their text as files). Older versions of Cowork and Claude Code pages are saved at the current version's file paths, marked not checked.
- **Export Changes fetches only what's new** - It skips versions an earlier Export All saved (versions never change once made), and fetches again a version that failed. The first Export Changes after updating includes every artifact once, to save the older versions earlier exports didn't. A version claude.ai no longer serves is noted ("N older versions no longer on claude.ai") and not asked for again.
- **Preview older versions** - The version menu on an artifact's page now also shows in the Export Artifacts viewer, and every older version previews as the current one does, with its own files; a Design version shows its own canvas. Older previews use the viewer's preview budget only while a quarter of it is left, which keeps room for the current versions of artifacts still to come.
- **Version order** - claude.ai lists versions newest first; exports up to v1.20.7 kept that order while labelling it oldest first, so the version menu called the current version v1. Versions are now oldest first, and the old-archive tools read older exports the same way.

### v1.20.7

- **Older versions don't borrow later files** - On an artifact's page, an older version shown from a chat's copy no longer runs with the chat's later edits of its other files: it gets the files it was published with when the chat wrote them identically, else only its own page. A version with a preview of its own (a rebuilt or merged archive) is shown from that first. Its badges are its own, not the current version's.
- **Keyboard focus** - Opening an artifact from a chat (its link or the address) puts focus on the artifact's title, not on the hidden chat. Open alone on a Design board focuses Back to the canvas, and Back returns to a board listed under the canvas too.
- **Design canvas** - The canvas follows the window's width when it changes, in place: boards keep running and keyboard focus stays. A board's title row stays on one line and within the board: Open alone first and always whole, the title shortened with an ellipsis, badges shortened first (the whole row shows on hover). A heading whose `maxW` is out of range uses its `w`; at most 2,000 notes are drawn; a `canvas.json` the layout can't handle shows the "needs claude.ai to run" page instead of hanging at Loading.

### v1.20.6

- **Merging a merged archive with an older one** - The merged archive now records when claude.ai's artifact list was taken (`decided_at`, `listed_at` in its manifest). Merging it again with an older export no longer moves an artifact back to an older version or unlists artifacts the newer list had.
- **Complete copies win** - A version found in several sources comes from the newest complete copy, so a newer copy that is missing files no longer replaces an older complete one.
- **Notes and warnings follow the merge** - An artifact no longer says "not exported (see errors.txt)" when the merged archive has its files, and the sources' `artifacts/errors.txt` are collected into the merged one, so remaining "see errors.txt" notes point at something.
- **ZIPs** - The current version keeps its ZIP when another source has one for the same files. A ZIP of a copy that is missing files isn't attached to a complete one. A source ZIP entry that can't be extracted now ends the merge with exit code 1, and the report says why. Card pictures follow the listing, like the current version.

### v1.20.5

- **Export Changes doesn't skip what wasn't saved** - In a folder export, a chat or artifact with a file that could not be written (`write-errors.txt`, including a chat's published pages in `artifacts/`) is no longer recorded as exported, so the next Export Changes tries it again. The same goes for chats whose published pages were skipped after claude.ai answered 401 partway through an Export All; those chats' `errors.txt` now say why their pages are missing.
- **Less memory on a large account** - Each artifact's preview is let go once it is written to `viewer-files/`, instead of being held until the export ends.
- **Unknown sharing counts as someone else's for links** - An artifact claude.ai lists without saying it is yours gets the same care as one shared with you: no link that would open its HTML or SVG from disk, in the viewer and in `index.html`/`index.md`. It stays under Yours, and nothing calls it shared.
- **Docs** - TECHNICAL.md brought up to date (published-page tools, preview caps, the card picture route), the `delivered_file` warning in USAGE, the e2e tests in CLAUDE.md.

### v1.20.4

- **The whole artifact list** - claude.ai's quick artifact list can't be paged and may stop short on a large account. Export Artifacts and Export All now also page through claude.ai's full list (the one claude.ai/artifacts reads) and save any artifact the quick list missed, at its current version, without a card picture; `errors.txt` counts them. Export Changes fetches such an artifact again only when claude.ai's update time for it changes. If the full list can't be read, or has more than 100 pages of 100 entries (folders count too), `errors.txt` says the export may be incomplete. The old warning for a round number of artifacts is gone.

### v1.20.3

- **Older versions show their own files** - On an artifact's page, picking an older version that has a preview of its own (a merged archive or a rebuilt viewer) showed the current version's file list against the older version's folder and preview data, so Open file and Download could open or save the wrong file under a name. Each version in the menu now carries its own files.

### v1.20.2

- **Design canvas layout** - A board's title row (title, Open alone, badges) now sits above the board, as on claude.ai, instead of pushing the board down onto the notes below it. A heading note is as wide as claude.ai allows it (`maxW`), so it no longer wraps into a narrow column.

### v1.20.1

- **Design canvas fixes** - A board or note placed or sized far out of range (beyond 100,000 pixels from the origin, or wider or taller than 20,000) is left off the canvas and listed under it, so it can't shrink everything else to nothing; a very wide canvas is shown at no less than 10% and scrolls. **Back to the canvas** puts keyboard focus back on the board you opened.

### v1.20.0

- **Design canvas** - A Design artifact's page on the Artifacts screen now shows its boards the way its canvas on claude.ai lays them out: each board at its place and with its title, notes as text, all scaled to fit, each board in the viewer's sandbox. **Open alone** shows one board at its size. A board that uses claude.ai's templates shows as saved, with its placeholders, and says so; uploaded images aren't in the export and the board says that too. Archives exported earlier get the canvas once their viewer is rebuilt with `build_viewer.js --force`.
- **Fewer "needs claude.ai to run" labels** - A page claude.ai served with its frame code at the top (a public page shared with you) is no longer labelled for that code alone; its own scripts still decide. Applies to new exports.
- **JSON files in artifact previews** - An artifact's `.json` files are kept in the viewer's preview data, so they get Download too.

### v1.19.0

- **Download in the viewer** - Popups and the file panel have a **Download** button beside Copy, and an artifact's page has one for its start file and for each file in its list that the viewer holds. It saves the file the viewer holds (text, and preview images on the Artifacts screen) under its own name, HTML and SVG included: the file is saved, not opened, so nothing runs. A large upload gets the button once its text has loaded. Images, PDFs and other files the viewer only links to keep **Open file**, since a page opened from disk can't read them.
- **A ZIP per artifact** - Export All and Export Artifacts write `<version>.zip` beside an artifact's current version folder when that version has two or more files, and `artifact.json` names it (`zip`). The artifact's page shows **Download ZIP** ("some files missing" when the version is incomplete). `merge_archives.js` copies the ZIP of the merged current version, and `build_viewer.js` links it when it is there.

### v1.18.0

- **One folder per artifact** - Export All now keeps every artifact in one folder, `artifacts/<Title>_<id>/`, with an `artifact.json` (format 2) and one subfolder per version, the current one and each older version a chat published. `published/` is gone from Export All (a single chat's ZIP keeps it), so nothing is saved twice. Every page a chat published gets a folder, also pages claude.ai no longer lists and exports made with **Artifacts** unticked; `artifacts/index.html` and `index.md` list those under "Published from chats, not in claude.ai's list". Export Artifacts uses the same per-version layout. The viewer reads it: an Artifacts entry shows for any artifact folder or any file Claude made in a chat, the version menu follows claude.ai's history order, and All, Yours and Shared with you say "claude.ai's list isn't in this export" when the list wasn't fetched. A Claude Docs row says "Text rebuilt from the chat <title>." when that chat is in the export.
- **The old-archive tools handle artifacts** - `build_viewer.js` and `merge_archives.js` no longer refuse an archive with artifacts. They read every layout (chat archives with `published/`, 1.17 combined archives, 1.18 archives, standalone Export Artifacts exports). `merge_archives.js` always writes the new layout: one `artifacts/` store with each version taken whole from its newest source, and the links in the merged chats' Markdown rewritten from `published/` to it.

### v1.17.1

- **Cowork pages aren't saved twice** - In Export All, a page a chat published that claude.ai gives no checksum for, such as Cowork pages and pages published with the `Artifact` tool, was saved once in `published/` and again in `artifacts/`. The artifact now points at the copy in `published/`, and its note says the files weren't checked against claude.ai's checksum, as before.

### v1.17.0

- **Export All saves your artifacts too** - Export All also saves what claude.ai/artifacts lists into an `artifacts/` folder (the same files and `index.html` as Export Artifacts), and skips a second download of any page a chat already saved. Turn it off with **Include artifacts in Export All** in Settings. Export Changes takes only the artifacts whose version changed. The Export Artifacts button is unchanged. Export All never asks for the card-picture permission: without it, cards are tiles.
- **One viewer for chats and artifacts** - An Export All's `viewer.html` has an Artifacts screen beside the chats, with tabs All, Yours, Shared with you and In chats (files Claude made inside the chats). A chat links to the artifacts it made or published, and an artifact links back to its chats. Older archives with an `artifacts/` folder are refused by `build_viewer.js` and `merge_archives.js`, since their viewer is already complete (no longer: see v1.18.0).

### v1.16.1

- **Pages published with the Artifact tool are saved** - Newer chats publish a page with claude.ai's `Artifact` tool instead of `publish_files`. Those pages are now saved in `published/` like any other: a card with the claude.ai link in the viewer, "Published on claude.ai" in `full_chat.md`, and no second copy when the published page is the same as the file Claude wrote. An `Artifact` call that only opens an artifact publishes nothing and shows as a step, "Opened an artifact".

### v1.16.0

- **Export Artifacts has a viewer** - The export now includes `viewer.html`, a page that looks like claude.ai/artifacts: a grid of cards with the artifact's picture, and tabs for All, Yours and Shared with you. Open a card to preview the page in place (HTML and SVG run in a sandbox, Markdown and images are shown), with its saved files listed and an **Open file** link for your own. Claude Docs documents, Design and other artifacts that need claude.ai show their details and a link to claude.ai. The card pictures are saved in `viewer-files/thumbs/` and `index.html` says "Card pictures: N of M"; they need the same optional permission as web-search images (Settings > Save web images and artifact card pictures), which Export Artifacts asks for when saving a ZIP, and a card without a picture shows a tile. Unzip a ZIP export before opening the viewer. Artifacts shared with you get no **Open file** link for a start file that is anything but documents, images, media, archives and plain data files, in the viewer or in `index.html` and `index.md`. A preview has no network access except the WebRTC gap noted in USAGE, its pages can't link to each other, and its storage is not kept. Use Folder for a large account: a ZIP is built in memory.

### v1.15.0

- **Export Artifacts** - A new **Export Artifacts** button saves every artifact on claude.ai/artifacts, from any chat, project or Claude Code session, and any shared with you (marked "shared with you"), in its current version (every version since v1.21). Each goes in its own folder with an `artifact.json`, and `index.html` and `index.md` list them all. The list is fetched first, and nothing is written when it is empty or fails. Claude Docs documents are listed with a link, since their text isn't available as a file; artifacts built on claude.ai's own page code are marked "needs claude.ai to run". Like Export All it saves into a folder (or a ZIP, see **Export All and Export Artifacts save as** in Settings); use the folder for a large account, since a ZIP is built in memory. It needs a claude.ai tab open and signed in. Since v1.20.4 the export pages through claude.ai's full list too, so the list is complete unless `errors.txt` says otherwise. Artifacts from Cowork and Claude Code, and those shared with you, are saved too; claude.ai gives no checksum for their files, so they are marked as not checked.

### v1.14.0

- **Pages Claude published are saved** - When Claude published a page on claude.ai, the export now saves its files in `published/<page>/`, one folder per version, with a `published.json` listing them. A version that is the same as a file already in `artefacts/` is not copied again; the README and `full_chat.md` link the one that is there. Export All keeps one copy of a page at the root, however many chats published it. A file too large (over 32 MB, or 50 MB for one version) or that fails its checksum is left out and listed in `errors.txt`. Needs a fresh export, with a claude.ai tab open and signed in.
- **One card per published page** - The viewer shows a published page once, as a card on Claude's message, with its versions, a link to open it on claude.ai, and "Same as published" when the saved file matches it. A page built on claude.ai's own page code shows its source and "Needs claude.ai to run". The old-archive and merge tools understand `published/`.

### v1.13.0

- **Product cards and comparisons** - When Claude shows products as cards on claude.ai, the viewer now shows them the same way: a carousel of cards with arrows and dots, a single featured card, or a comparison table of two products with a row per feature. Each card has its pictures (saved in `images/` like other web images, with the site on each; a click opens the gallery), its name, description and price. `full_chat.md` lists the products with their pictures and the comparison as a table, instead of raw JSON.
- **Questions Claude asked** - claude.ai's multiple-choice questions aren't shown in the viewer once answered, as on claude.ai; your answers are the next prompt. `full_chat.md` lists the questions and their options.
- **Citations as pills** - A citation shows as a small pill with the site's name ("SoundGuys"), as on claude.ai, where the chat names the site; otherwise it keeps its number.
- **Searches show their query** - "Searched the web" is followed by what was searched, in grey.
- **Web images a site refused stay out of the mosaic** - As on claude.ai, the mosaic of web-search pictures uses the ones that were saved; one a site refused to send only gets a "Not in this export" tile when none was saved. The gallery still lists it, and `errors.txt` still says why.

### v1.12.2

- **Project documents open** - claude.ai keeps some project documents only as text it extracted, under the original file's name, such as `Paper.pdf`. The export saved that text as `project/Paper.pdf`, which no PDF reader opens. A project document whose name isn't a text type is now saved with `.txt` added (`project/Paper.pdf.txt`), and the viewer lists it so.
- **Links in prompts** - In the viewer, a web address in your prompt is a link, as on claude.ai. A full stop or bracket after it stays text.
- **A single step is its own line** - When Claude took one step before answering, the viewer shows that step as claude.ai does instead of a group: a page Claude read is "Read github.com" with the address as a link, where it said "Fetched a page".

### v1.12.1

- **Export All names carry the time, in lowercase** - The folder and the Mega-Zip are now named `claude-takeout-<your name>-<YYYY-MM-DD>_<HHMM>`, in your local time and all lowercase, as Grok Takeout and Gemini Takeout name theirs (for example `claude-takeout-michael-2026-11-15_2142`). Before, the date was in UTC, so an evening export could carry tomorrow's date, and a second export that day got `_2`.

### v1.12.0

- **Export All saves to a folder** - Like Grok Takeout and Gemini Takeout, Export All now writes into a folder you choose instead of downloading one ZIP: it makes a new folder inside it, named like the ZIP would be (`claude-takeout-<your name>-<date>`), and writes each chat as it goes, so nothing waits for a huge download at the end. The folder holds what the ZIP holds, viewer included. The button reads **Export All (Folder)**. Set **Export All saves as: ZIP** in Settings for the old Mega-Zip. Chrome only lets the side panel ask for a folder, so from the popup the button opens the side panel, where you click it again. A file the folder refuses (a name your disk doesn't allow) is listed in `write-errors.txt`, and the rest is saved.
- **Long prompts fold as on claude.ai** - In the viewer, a long prompt shows its first lines, fading out, with **Show more** (and **Show less**). Code in a prompt wraps instead of scrolling sideways. A search match inside a folded prompt opens it.

### v1.11.0

- **Diagrams Claude draws in the chat are exported** - A diagram or chart Claude shows inline with claude.ai's visualize tool is now saved in `artefacts/` as `<title>.svg` (or `<title>.html` when it isn't an SVG), styled as claude.ai draws it, in light and dark. `full_chat.md` and the response files show the picture and link the file, and a diagram Claude redraws under the same title gets `_v1`, `_v2` versions. The viewer shows it inline where Claude drew it, as claude.ai does, with a … menu: Copy as image, Download as SVG, Download as PNG, and Open in sidebar. `extract_artifacts.py` writes the same files.
- **Images from web searches are saved** - The images Claude found with image search are saved in `images/` and shown in `full_chat.md` and the response files, each with a link to the page it came from, instead of raw JSON. The viewer shows them as claude.ai does: a mosaic in the response, and a full-screen gallery with the title, site and page link of each. Saving them needs Chrome's permission to fetch images from other sites: Export ZIP asks for it the first time a chat has such images, or turn on Settings > Save images from web searches beforehand (Export All can't ask midway). Without it, or when a site refuses, the images are listed as links and `errors.txt` says so (`web_image`).
- **Published pages are linked** - When Claude publishes a page on claude.ai, `full_chat.md` says "Published on claude.ai" with the page's link.
- **Tool guidance is left out of the Markdown** - The instructions a tool hands Claude (the visualize and artifact tools' guides, which can run to 60 KB) show as one line instead of in full.
- **Steps fold as on claude.ai** - In the viewer, everything Claude did before its answer folds into one line, as claude.ai shows it: "Read 9 files, ran 2 commands", or "Created a file, read a file, and 4 more steps", with small pictures of what it looked at. Opened, the steps are rows: thinking by its summary (or "Thought for 23s"), Claude's text between steps, each command by the description Claude gave it, each file by its name, and "Failed" where a step failed. A row opens to its request and response. Diagrams show inline where Claude drew them, and web images and published pages after the steps, as their own output. Thinking with nothing to show only adds to the time, and the diagram tool's guide isn't a step.
- **Images Claude looked at are saved** - A photo Claude opened with Read, or a page it rendered and checked, is downloaded from claude.ai into `images/`, shown in its step in the viewer and under the step in `full_chat.md`. An image that can't be downloaded is listed in `errors.txt` (`tool_image`).
- **Claude's own files are not uploads** - A file claude.ai attaches to Claude's message, such as a page it published, was saved in `uploads/` numbered like one of your uploads, and twice when Claude had written it. It now goes in `artefacts/`, once, and the viewer shows it on Claude's message. The old-archive tool also finds it where older exports put it. Needs a fresh export.

### v1.10.1

- **Extension icon on the extensions page** - `chrome://extensions` showed a grey letter instead of the Claude Takeout icon, because the manifest set the icon only for the toolbar button. It now sets it for the extension too. Reload the extension to see it.

### v1.10.0

- **Claude Docs diagrams: a note says where to find them** - claude.ai draws a document's diagrams only on the document's own page, so the export shows each by its caption. When Claude made a self-contained HTML copy of the document in the chat (you asked it to export the document as HTML), the document's `.md` and `.html` now say so under the title and link that copy in `artefacts/`. When there is no copy, a **Diagram not included** note says so and how to get one: ask Claude in the chat for a self-contained HTML file, then export again. `errors.txt` lists those documents as `doc_diagram`. A copy is found from the turn that exported the document, or by a page whose title is the document's. Needs a fresh export.

### v1.9.2

- **Claude Docs documents come out complete** - A section Claude filled together with a diagram, a correction Claude made by find-and-replace, and a section Claude planted inside another one are now rebuilt, so the exported `.md` and `.html` match the document on claude.ai and no longer show **May not match** for these edits. A diagram appears as `[embedded content: <caption>]`, as in claude.ai's own Markdown export. Edits made by hand on claude.ai still aren't in the chat. `extract_artifacts.py` rebuilds the same way. Needs a fresh export.

### v1.9.1

- **Wrap long lines** - Popups and the file panel's Code view have a **Wrap** button next to Copy, so a text file with long lines, such as a transcript, reads without scrolling sideways. The viewer remembers the choice. Older exports get this when their viewer is rebuilt with `--force`.

### v1.9.0

- **Search inside files** - The viewer's search box has a new **Also search inside files** checkbox. When ticked, search also looks in the text of uploads and of files Claude made, loading their text part by part, and lists matches under "Inside files". Off by default, since it is slower on a large archive. Older exports get this when their viewer is rebuilt with `--force`.

### v1.8.0

- **Combining archives** - New `tools/merge_archives.js` combines a full Mega-Zip with the change archives after it, or any set of exports, into one new archive with one viewer. Each chat is taken once, from its newest copy; your source archives are only read. See USAGE.md, "Combining archives".

### v1.7.2

- **Your name in the Mega-Zip's file name** - A Mega-Zip is now `claude-takeout-<your display name>-<date>.zip`, so archives from different accounts don't mix. The name comes from your claude.ai account; only the display name is read.
- **Open on claude.ai** - The viewer links each chat back to its page on claude.ai, next to the model and date.

### v1.7.1

- **Export Changes is a setting** - The separate Export Changes button is gone. **Mega-Zip exports** in Settings chooses what the Mega-Zip button exports: **All chats** (the default) or **Only new or changed**, which makes it Export Changes (Mega-Zip).

### v1.7.0

- **Export Changes** - A new **Export Changes (Mega-Zip)** button makes a mega-ZIP of only the chats that are new or changed since the last mega-ZIP from this browser, so a regular backup no longer downloads every chat again. The first time it exports everything and says so; when nothing changed, it says so and downloads nothing. A chat that failed is tried again next time.
- **export-manifest.json** - Every mega-ZIP now lists the chats it holds, with each chat's `updated_at`, in `export-manifest.json` at its root, so an archive records what it contains without the browser that made it.

### v1.6.23

- **Warning badges in the viewer** - A file the export warned about (changed by a command it can't replay, an edit it couldn't replay, or a Claude Docs edit it couldn't rebuild) now shows a **May not match** badge on its card and in the Files list, and the file panel says why and how to rebuild it. Before, such files looked normal in the viewer and the warning was only in `errors.txt`. Older exports get the badges when their viewer is rebuilt with `--force`; the tool reads them from `errors.txt`.

### v1.6.22

- **Export health check** - Each export now checks that claude.ai's data looks complete, since an unannounced change to its API could otherwise leave an export thin without anything saying so. A chat with no messages although it was used, messages that came back empty, a branched chat with no current branch, content the exporter doesn't show yet, or several uploads that all failed is listed in `errors.txt` under `export_health`, and the status line turns amber. Markdown and JSON exports show it in the status line. A mega-ZIP's `index.md` counts these chats and shows how many chats claude.ai listed.

### v1.6.21

The last fixes from the second full review: the tool that adds a viewer to older archives, and the docs.

- **No false projects warning** - `tools/build_viewer.js` no longer warns that a mega-archive's shared `projects/` folder "is not there" when it is.
- **A linked `projects/` folder is not read** - When `projects/` at an archive's root is a link to another folder, the tool leaves it alone and says so, as it already did for `project/`, `uploads/` and `artefacts/`.
- **Uploads that differ only in case** - `Photo.PNG` and `photo.png` in one prompt are matched to the files the export saved, instead of one being reported missing.
- **Less memory for big ZIPs** - The tool lets go of a ZIP's bytes once it is extracted, before building the viewers.
- **A file whose text can't load** - When `viewer-files/` is missing or blocked, a large generated file now says its text couldn't load and that it is in the artefacts folder, instead of "not in this export".
- **Docs** - TECHNICAL.md and CLAUDE.md describe what `viewer-files/` parts hold, every warning type, and where the shared export code lives.

### v1.6.20

Viewer fixes from the second full review. Rebuild an older export's viewer with `--force` to get them; see [Updating a viewer](USAGE.md#updating-a-viewer).

- **Match counts agree with the page** - Words in link addresses and in math are no longer counted, so the match bar no longer shows "3 of 3" with Next still on, or highlights inside hidden math.
- **No dead steps** - When the next match turns out not to be on the page, the bar stays on the last one it showed and turns Next (or Previous) off, instead of losing the highlight. A result with nothing to show opens its message without the bar.
- **Text with a Turkish İ** - Matches in a paragraph holding İ, or another letter that changes length in lowercase, are highlighted and stepped to.
- **Faster search** - Counting matches for the results list is about ten times faster, so typing no longer freezes a large viewer.
- **Search hits far down a long chat** open sooner: the messages before them are drawn in bigger batches.
- **Results summary** - Past 200 chats, the summary says its match count covers the first 200.
- **Group titles** open the first match the conversation shows, not a hit in a file name or pasted text.
- **Highlights and colors** - Clearing the search removes every highlight. Stepping makes only code blocks that hold the word plain, and they get their colors back when the bar closes.
- **Files list** - A regenerated reply's artifacts and documents stay under Outputs. A file Claude wrote and then sent is listed once. A file presented on another branch opens that branch's copy. Tab out of the list closes it, and a file opened from it takes keyboard focus to the panel and back to the Files button.

### v1.6.19

Fixes from a second full review of the export code. None were critical.

- **Heredocs written either way round** - `cat << 'EOF' > file` and `cat >file << EOF` now count as file writes, like `cat > file << EOF`, in the extension, `extract_artifacts.py` and `replay_bash.py`.
- **Titles in any script** - Artifact and Claude Docs titles in Cyrillic, Greek, Japanese and other scripts keep their letters in file names, instead of becoming `.md`, `.md_2`, ...
- **Claude Docs** - A document whose tool reply is missing from the chat is still exported, with a warning. Edits made with a batch, and updates with no section text, now warn instead of passing silently. Date and mention chips inside a section are filled in, a comment of several paragraphs stays one list item, and odd block shapes no longer stop `extract_artifacts.py`.
- **Documents in the Markdown files** - `full_chat.md` links each document by the name it was saved under (two documents with one title are `Notes.md` and `Notes_2.md`). A single Markdown file links the live document instead of a ZIP path, and a multi-paragraph comment stays one quote.
- **Document pages** - In a document's `.html`, text after an inline `<code>` tag is escaped, and link and image attributes are escaped once. The page's name never clashes with another file in a different case, and README.md lists it.
- **Presented files** - A presented file is matched to the file Claude wrote at that exact path, so a draft with the same name elsewhere no longer stands in for it.
- **Changed-file warnings** - A command that changes several tracked files warns for each one. Python `Path` variables, `open(file=...)`, `./name`, globs such as `*.html` and `awk -i inplace` are recognized. Text inside a heredoc or in quotes is no longer read as a redirect.
- **integrated_chat.txt** - Link paths and words such as `MAX_RETRIES` keep their underscores, and `2 * 3 * 4` keeps its stars.
- **Pasted files** - `Notes.txt` and `notes.txt` pasted in one prompt are saved as two files on every system.
- **Export buttons** - A bulk export keeps the other export buttons off until it has finished, and a button that was off before an export stays off after it.

### v1.6.18

- **Files list no longer hidden behind the project bar** - In a chat that belongs to a project, the top of the Files list (the Outputs heading and the first file) was drawn under the project bar. It now opens above it, and above the match bar. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.17

- **Claude Docs documents are exported** - When Claude writes a Claude Docs document (the editable docs on claude.ai), the export rebuilds it from the chat: `artefacts/<title>.md`, with Claude's comments and a link to the live document at the end, and a matching `artefacts/<title>.html` to read, print or share, styled for light and dark and with no scripts. A document written over several turns gets `_v1`, `_v2` versions like other files. In the viewer it has a card and appears under Outputs in the Files list; `full_chat.md` shows the document instead of raw tool calls, and the tool steps read "Created a document" and "Edited the document". Edits the chat can't rebuild are flagged in `errors.txt` with the link to the live document; edits made by hand on claude.ai aren't in the chat. `extract_artifacts.py` rebuilds the `.md` the same way. Needs a fresh export.

### v1.6.16

- **Working files kept apart** - In the Files list, Outputs now holds only what Claude shared with you (sent, presented, saved to its outputs folder, or made as an artifact), as on claude.ai. Helper scripts and other files it wrote along the way are listed under a new Working files group.
- **Search counts match the match bar** - Each chat in the results now says how many matches it has and in how many messages ("144 matches in 47 messages"), counted the way the match bar counts them, and the summary gives the total matches. A chat that matches only in pasted text or file names says so.

Both reach older exports when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.15

- **Step through every match in a chat** - Opening a search result shows a bar at the top of the conversation: “survey” · 1 of 144 · ‹ › ✕. The arrows, or Enter and Shift+Enter, go to the next or previous occurrence, highlighted, including matches on an earlier version of a response and far down a long chat. Escape or ✕ closes it, as does clearing the search or opening another chat. It counts the words the conversation shows: pasted text and file names still lead search to a chat, but aren't stepped through. Older exports get it when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.14

- **Files list in the viewer** - A Files button in each chat's top bar, with a count, lists everything in that chat in one place: Outputs (each file Claude made or sent, once, newest first, with how many versions it has) and Uploads (your uploads and pasted text). An output opens in the file panel at its latest version, an upload in the popup. Like claude.ai's own files panel, but it also lists the working files Claude wrote along the way. Older exports get it when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.13

Better search in the viewer. Older exports get it when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

- **One result per chat, best first** - Results are grouped by chat, with how many messages match and up to three snippets. Chats whose title matches come first, then those with the most matches. Nothing is cut off at 50 rows any more.
- **Matched words in bold** - In titles and snippets.
- **Clear button** - A ✕ in the search box clears it; Escape still works. Press `/` anywhere to jump to the box.
- **Words in any order** - `survey feedback` finds messages with both words wherever they are. `"survey feedback"` finds the exact phrase, `survey OR poll` either word, and `survey -draft` leaves out messages with "draft".
- **Keyboard** - The arrow keys move from the box through the results, and Enter opens one.

### v1.6.12

Cleanup and the last fixes from the code review.

- **Heredocs** - A file written with an empty heredoc no longer swallows the commands after it, and `<<-` heredocs lose their leading tabs as bash removes them. A heredoc without quotes around its delimiter, whose text bash would expand (`$`, a backtick or `\`), now gets the `artifact_opaque_mutation` warning pointing to `replay_bash.py`, since the file Claude got differs from the text. Text inside a heredoc is no longer mistaken for a command that changes another file. Same in `extract_artifacts.py` and `replay_bash.py`.
- **A file named `__proto__`** is kept, as it already was in `extract_artifacts.py`.
- **One export at a time** - The export buttons are disabled while an export runs, so a second click or shortcut can't start another.
- **Small fixes** - The progress line no longer shows "undefined" while a project chat's ZIP fetches project files; Export All no longer fails silently in the side panel on a tab that isn't claude.ai; Embedded Markdown keeps its `_embedded` suffix on long titles.
- **`replay_bash.py` reads results without following links** - Each folder and file is opened so no link can redirect the read out of the temporary folder, and a file with more than one hard link is skipped. A process a command left running can no longer slip a file from elsewhere into the export.
- **`extract_artifacts.py`** writes `.md` files with the BOM an export gives them, so `diff -r` against an export compares cleanly.
- **Cleanup** - Two unused functions and a comment describing removed code are gone, and USAGE.md now says which downloads the Filename style and thinking settings affect.

### v1.6.11

Smaller viewer fixes from the code review. Older exports get them when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

- **Keyboard version switching** - Pressing Enter on ‹ or › under a message kept focus on the control, so you can step through versions without tabbing back from the top.
- **One search highlight at a time** - Opening a search result clears the previous one.
- **Sources on long responses** - A response shown as plain text, because it was too complex to format, still lists its sources.
- **Projects with the same name** - Two different projects with one name are listed apart in the sidebar, the second as "Name (2)".
- **Uploads with no file ID** - Two uploads with the same name in different prompts each open their own file; before, both opened the later one. This needs a fresh export or a rebuilt viewer.
- **Faster on long chats** - Switching versions or opening a search result in a chat with thousands of messages no longer freezes the page.
- **Less memory** - Only the last two loaded `viewer-files/` parts are kept; an older one loads again when needed. Syntax coloring skips blocks that have left the screen.
- **Phone layout** - The file panel's Copy button comes after the file name.
- **A damaged chat can't hang an export** - A loop in the message parents in `original.json` ends the walk instead of running until memory runs out, in the extension, `extract_artifacts.py` and `replay_bash.py`.

### v1.6.10

Fixes to `tools/build_viewer.js`, the tool that gives older exports a viewer, from the code review.

- **Files with less common types keep their text** - A rebuilt viewer showed Claude's `.mmd` diagrams, `Makefile`s and other files whose type isn't on the text list as binary, with no preview. They keep their text now, as in an export's own viewer.
- **Linked folders are not followed** - A `project/`, `uploads/` or `artefacts/` folder that is a link to somewhere else is no longer read, so files from outside the archive can't end up in `viewer.html`. The report says the link was skipped.
- **Each ZIP is read once** - A ZIP was read from disk and parsed three times; now once.
- **Safer ZIP handling** - A ZIP named `foo.partial.zip` no longer blocks `foo.zip`; the tool's own work folder is now hidden (`.foo.partial`). A ZIP in which two entries end up with the same name is refused instead of silently losing one.
- **Uploads go to the right prompt** - When several uploads could match one file on disk, none of them gets it and the report says so, instead of the first one taking it.
- **Rebuilding after deleting `viewer.html`** - The tool's own `viewer-check.gif` and `viewer-files/` are replaced as expected; only a file the tool didn't write stops it, and the message names that file.
- **Project links** - A chat folder taken out of a mega-ZIP lists its project files without links, since the files are outside the folder; before, the links pointed nowhere.
- **Your `index.md` is listed** - An `index.md` you added to a single-chat archive shows under "Archive files". Only a mega-ZIP's own `index.md` is left out.

Rebuilt viewers of two real exports are identical to before.

### v1.6.9

Viewer size and export memory, from the code review.

- **Large files Claude made load when opened** - Their text over 64 KB now goes into `viewer-files/` like large uploads, instead of into `viewer.html`. Stylesheets and scripts stay, because previews use them. On an 18-chat archive `viewer.html` went from 15 to 8.8 MB, and the page used 17 MB of memory instead of 29 MB; all 218 files open as before. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).
- **The viewer keeps one copy of its data** - The page no longer holds the raw data text beside the parsed copy for as long as it is open.
- **Less memory while exporting** - An upload is turned into an inline image only when one of Claude's files refers to it, instead of every upload being encoded and held until the chat finished.
- **One fetch per project in a mega-ZIP** - Chats in the same project reuse its metadata and documents, instead of fetching them again for each chat.
- **Faster viewer building** - Finding duplicate projects and escaping the data each take one cheap pass over large archives.

### v1.6.8

More fixes from the code review, to the Markdown files and to file names. They need a fresh export from claude.ai.

- **Pasted text in Markdown exports** - The single Markdown and Embedded Markdown exports left out text pasted into a prompt. It is now written under the prompt, and uploaded files are named. In a ZIP, `full_chat.md` and `integrated_chat.md` link to the files in `attachments/` and `uploads/` instead.
- **Links in `prompts.md` work** - Upload links were rebuilt from the original names, so two pasted `image.png` files, names with accents, or an upload that failed gave broken links. They now point to the names actually saved, and a failed upload is named with a note instead of a link. `Photo.PNG` and `photo.png` no longer overwrite each other on macOS or Windows.
- **Files Claude showed you are all kept** - Two shown files with one name from different folders (`en/index.html`, `de/index.html`) now become `index.html` and `index_2.html`, with a warning; before, one was lost. When a script changed a file in a way the export can't replay, the copy Claude showed is downloaded and used as the final version. `full_chat.md` links shown binary files such as `.docx` instead of saying "(not found)".
- **`code_snippets.md` stays readable** - A file containing code fences no longer breaks the rest of the page, and code blocks inside Claude's files aren't listed twice.
- **Project documents with the same title are all kept** - Two documents named `notes.md`, or one named `project.json`, overwrote each other or the project's own files. They now get `_2` names.
- **Titles in any script** - Chats titled in Cyrillic, Japanese and other scripts get readable file and folder names instead of underscores or "untitled". English titles give the same names as before.
- **Safe names** - A name from the chat containing `/`, `\`, `..` or control characters can no longer create folders or escape its place in the ZIP.

### v1.6.7

Fixes from a full code review. These change what goes into a new export, so they need a fresh export from claude.ai; rebuilding a viewer doesn't apply them.

- **Edits made with the older artifacts tool are kept** - Chats that used claude.ai's earlier `artifacts` tool exported the first draft only: its `update` edits (old text to new text) and `rewrite` commands were ignored. They are now applied, with a version per turn, and an edit that can't be applied is listed in `errors.txt`.
- **A file Claude named `report_v1.html` no longer overwrites a version** - When Claude edited `report.html` and also saved its own `report_v1.html`, one silently replaced the other, because the export writes versions under those names. The later file is now renamed (`report_v1_2.html`) with a warning. `extract_artifacts.py` and `replay_bash.py` follow the same names.
- **An upload rebuilt from the chat is the right text** - When an upload can't be downloaded, its text is recovered from the chat. A folder listing that mentioned the file, a partial read, or a file with a similar name could be saved in its place. Only a full read of that file is used now.
- **More script edits are flagged** - Commands that changed a file with `open(p, 'w', encoding=...)`, `Path(p).write_text`, `sed -E -i` or `--in-place`, `perl -i`, `tee`, `cp` or `mv` went unnoticed, so the exported file could be out of date with no pointer to `replay_bash.py`. They now get the `artifact_opaque_mutation` warning. On 87 real chats the warnings are unchanged, so nothing new is flagged by mistake.
- **`integrated_chat.txt` keeps code intact** - Code blocks lost underscores, asterisks and backticks (`__init__` became `init`, `a*b*c` became `abc`). Code is now kept as written, between separator lines.

### v1.6.6

- **Copy a whole file** - Upload and pasted-text popups, the file panel and the "Archive files" panel have a Copy button in their header. It copies the file's text, and in Preview it copies the source, not the rendered page. Images, PDFs and other non-text files have none. A large upload's Copy appears once its text has loaded. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).
- **Underscores no longer turn Markdown italic** - A file named like `sept21_part1` in a Markdown heading made the rest of the file italic in Code view. An underscore inside a word now starts nothing, and italics or bold stop at a blank line, as in Markdown itself. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.5

- **Preview scripts with `<!--` run** - A generated file whose script held `<!--` inside a regular expression with the `u` flag failed to run in the viewer's preview. It now runs. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).
- **A large upload that can't load points to its copy** - If an upload's text can't load from `viewer-files/`, the popup says so and shows the upload's own file in `uploads/`, with an open link where the file type allows it. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).
- **Reopening a large upload is instant** - Text that finished loading after its popup was closed is kept. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.4

- **Large uploads load when opened** - Upload text over 64 KB is no longer stored inside `viewer.html`. It goes into `viewer-files/` beside it, and loads when you open the upload. Search works as before, since it never read upload text. A test archive's viewer shrank from 81 to 44 MB and opens in under a second. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).
- **Pasted text is labeled** - Text pasted into a prompt shows as "Pasted text" in the viewer, numbered when a prompt has several, instead of "Untitled". An upload with no name shows the name of its saved file. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.3

- **Smaller viewers for mega-ZIPs** - A project shared by several chats is stored once in `viewer.html`, instead of once per chat. A test archive with four chats in one project shrank from 97 to 81 MB. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.2

- **Syntax colors in the viewer** - Labeled code blocks, plus files in Code view and text uploads, now have colors, in light and dark themes. Blocks are colored as they scroll into view, in the background, so a long chat stays quick. Blocks with no language label stay plain, as do blocks over 200 KB and any that take too long. Older exports get this when their viewer is rebuilt with `--force`; see [Updating a viewer](USAGE.md#updating-a-viewer).

### v1.6.1

- **Viewer for older archives** - `tools/build_viewer.js` gives exports made before v1.6 a `viewer.html`, from a folder or a ZIP. It changes none of the existing files. Files you added to an archive show in the viewer under "Archive files". See [USAGE.md](USAGE.md#adding-a-viewer-to-older-archives).
- **Open file limited to safe types** - In every viewer, the Open file link appears only for documents, images, audio, video, archives and plain data files. HTML, SVG and other types that run in the browser can still be previewed in the sandbox, but have no link that opens them directly.

### v1.6.0

- **Offline viewer** - Every ZIP export now includes `viewer.html` (plus a small `viewer-check.gif`). Unzip, then open `viewer.html` to browse, search and read the exported chats, with artifacts and uploads previewed in place. A mega-ZIP gets one viewer for all chats, with project chats grouped. The other export files are unchanged. If the viewer can't be built, the export still downloads and the status line says so. Chats that couldn't be added to it are listed in `errors.txt`.
- **Copy in the viewer** - Every prompt and response has a Copy button. A prompt copies as you typed it; a response copies its Markdown text, without thinking, tool steps, file cards or citation markers. The button says "Copy failed" if the browser refused, and code blocks do the same.
- **Thought process** - Shows every summary claude.ai provides, and says so when the full thinking isn't in the export.
- **Code in prompts** - Fenced code in a prompt shows as a code block in the viewer, as it does in a response.
- **Project instructions in the viewer** - A project's instructions sit in their own fold at the top of the chat, above a separate fold for its files, even for a project with no files. Very long instructions are cut in the viewer, with the whole text still in `project/prompt_template.md`.

### v1.5.10

- **Smaller mega-ZIPs for projects** - Each project's knowledge files are stored once in a `projects/` folder and linked from each chat's `README.md`, instead of being copied into every chat. Moving a chat folder elsewhere leaves those files behind. Single-chat ZIPs are unchanged.

### v1.5.9

- **`replay_bash.py` covers newer chats** - It now replays the `Bash`, `Write` and `Edit` tools, and finds uploads where those sessions keep them. `artifact_opaque_mutation` warnings from `Bash` commands now have a recovery path.

### v1.5.8

- **Refresh stays put** - Refresh reloads the current chat in place, instead of reloading your tab and closing the popup or panel. The button now just says Refresh.
- **No refresh needed to start** - The first-use instruction to refresh the page is gone, along with messages that mentioned it.
- **Dead capture removed** - The extension no longer watches for conversations on the page, which stopped working when claude.ai changed how it loads them. Old cached copies are cleared from storage.

### v1.5.7

- **Project files exported** - Files added to a project's knowledge, such as PDFs, are now saved to `project/files/` with their metadata in `project/files.json`. They were missing with no warning, because claude.ai lists them outside `/docs`.
- **Missing project content is reported** - `errors.txt` now warns if a project reports more items than the export found.

### v1.5.6

- **Failed tool calls no longer change artifacts** - A `create_file`, `str_replace`, `Write` or `Edit` that failed in the conversation was still replayed, so an artifact could contain an edit that never happened, or content the tool had rejected. They're now skipped, in `extract_artifacts.py` and `replay_bash.py` too. Re-export chats that relied on this.
- **All heredocs tracked** - `cat > file << DELIM` now works with any delimiter, not only `EOF`, and with several in one command. `artifact_opaque_mutation` also checks commands that contain a heredoc.
- **Fewer false `str_replace_failed` warnings** - No warning for edits that really failed, or for files downloaded in their final state.

### v1.5.5

- **`replay_bash.py` is now isolated** - Earlier versions called it sandboxed, but commands ran with your full permissions and network. On macOS, commands now run under a deny-by-default `sandbox-exec` profile. Without it the tool refuses to run unless you pass `--no-isolation`, which can't be combined with `--all`.
- **Safer replay** - Commands get a minimal environment, conversation paths can't escape the tmpdir, symlinks can't pull in outside files, and prompts show control characters safely and say when a command is cut off. Originals are saved to `artefacts_before_replay/`.
- **Correct replay** - File edits and scripts now run in conversation order, commands start in `/home/claude`, bare `/home/claude` and `/tmp` paths are rewritten, and artifacts sharing a basename no longer overwrite each other.

### v1.5.4

- **Binary files no longer corrupted** - Files Claude presented, such as PDF, DOCX, ODT, PNG and ZIP, were decoded as text and came out unreadable. They now stay as raw bytes. Re-export any archive you rely on.
- **Delivered files exported** - Files Claude sends through `SendUserFile` are saved to `artefacts/`. A file delivered more than once keeps every copy as `_vN`, with the latest under its plain name. A delivered file that shares a name with a replayed artifact gets a `_delivered` suffix.
- **Failed uploads recovered** - Downloads now try the `/files/<uuid>/contents` endpoint, which serves uploads the old URLs reported as 404.
- **Newer tools supported** - `Write` and `Edit` count as artifacts, `Bash` counts like `bash_tool`, and `Read` results can recover blob files.
- **Mega-ZIP folders stay separate** - Chats whose titles match, or match once shortened, get a numbered folder instead of merging.
- **Smaller fixes** - Compaction summaries appear in the Markdown, filenames are normalized to NFC, and `meta.md` reports the features a chat used and any failed uploads.

### v1.5.3

- **Side panel follows the selected chat** - The panel now updates when you select another chat or switch tabs. Previously it stayed on the chat it opened with, and its export buttons exported that old chat.
- **Chats load by ID** - claude.ai now loads chats over an RPC stream that the fetch interceptor can't read, so the extension fetches the chat in the tab URL itself. Single-chat exports fetch it again first, so they include the latest messages, and report an error rather than export an older copy. Export is disabled while a chat loads and on pages that aren't a chat.
- **Open tabs keep working after an extension reload** - The panel injects its content script into a tab that doesn't have one, so the tab no longer needs reloading. Load failures now show the real error rather than "Refresh page to capture data."
- **Active org** - The `lastActiveOrg` cookie now decides which organization requests go to, ahead of any captured or stored ID.

### v1.5.2

- **Per-turn artifact versioning + `str_replace` replay** - `extractArtifacts` now walks the message chain in chronological order, replays `str_replace` edits against running content, and snapshots each artifact at the end of every assistant turn in which it changed. Edited artifacts get `<base>_v1<ext>` … `<base>_vN<ext>` plus the unversioned final. Fixes the "artifacts frozen at v1" data-loss bug.
- **`extract_artifacts.py` companion** - stdlib-only Python 3 port of `extractArtifacts` for offline reconstruction; byte-identical output.
- **`replay_bash.py` recovery CLI** - sandboxed post-export replay of `bash_tool` commands. Handles every case the extension can't reconstruct declaratively (Python heredocs that mutate artifacts, `sed -i`, `awk`, multi-step pipelines). Per-command confirmation, timeout, `--dry-run` / `--all` modes.
- **`artifact_opaque_mutation` warning** - any `bash_tool` command that mutates a tracked artifact path is now flagged in `errors.txt` with the exact recovery command. Variable bindings (`f='foo.html'; open(f,'w')`) are detected as artifact references.
- **Sandbox-path → base64 inlining** - any artifact reference to `/mnt/user-data/uploads/<filename>` is automatically rewritten as a `data:` URI in the on-disk export, producing self-contained HTML for the common case.
- **`docs/WASM_REPLAY_APPROACH.md`** - architecture record evaluating Pyodide-in-the-extension as an alternative to the post-export CLI.

### v1.5.1
- **Reliable project prefix on every export path** - `[Project_Name-project]_` is now applied to single MD/Embedded MD/ZIP/JSON exports and to all four bulk export paths, not just the ones whose captured payload happened to include `project.name`. When the page-side fetch only returns `project_uuid`, the extension resolves the name from `/api/organizations/<orgId>/projects/<projectUuid>` before generating the filename.
- **Structured error report with recovery hints** - `ExportErrorCollector` produces a categorized `errors.txt` (errors + warnings, HTTP status, URLs tried, fallback results, troubleshooting guide) when any file extraction fails.
- **Warning status state** - Popup and sidebar now show a distinct amber warning state for partial-success exports (e.g. ZIP succeeded but one upload couldn't be downloaded).

### v1.5.0
- **Presented files download** - Files created via bash/Python scripts and presented to user are now downloaded and included in artefacts folder
- **Comprehensive error reporting** - Failed file extractions logged to `errors.txt` with:
  - Detailed error messages and HTTP status codes
  - All URLs attempted for each failed file
  - Recovery hints for manual fixing
  - Troubleshooting guide with common solutions
  - Warnings for truncated project files
- **Markdown escaping in README** - Response titles with special characters (backticks, asterisks, etc.) are now properly escaped to prevent malformed rendering
- **Artifact embedding in full_chat.md** - Artifacts from `create_file` tool now embedded as code blocks in `full_chat.md` and included in `code_snippets.md`
- **Plain text integrated chat** - Generates `integrated_chat.txt` with clean ASCII formatting (no markdown syntax)
- **Blob file path normalization** - Files with special characters (semicolons, parentheses, commas, periods) now correctly extracted from view tool fallback when API returns 404
- **Sanitized path fallback for API** - When downloading files via wiggle endpoint, also tries sanitized path (underscores for special chars)
- **Project filename prefix** - Exports from project conversations prefixed with `[Project_Name-project]_`
- **Full project file download** - Downloads complete project files via API (falls back to truncated view tool results)
- **Project metadata export** - Saves `project.json` and `docs.json` in ZIP exports
- **System prompt extraction** - Extracts `prompt_template` field as `prompt_template.md`
- **Truncated file indicator** - Files from view tool fallback named with `_truncated` suffix
- **UTF-8 BOM for markdown files** - Ensures browsers correctly render files opened via `file://` URLs
- **Bash heredoc artifact extraction** - Extracts files created via `bash_tool` with `cat > file << 'EOF'` commands
- **Mojibake repair** - Fixes UTF-8 encoding corruption with comprehensive character support:
  - Greek letters (α β γ ζ), Cyrillic
  - Box drawing (┌ ─ │ └), geometric shapes (□ ◇ ○)
  - Math symbols (∀ ∃ ∈ ∅), arrows (→ ← ↔)
  - Subscripts/superscripts (₀ ₁ ² ³)
  - Emojis (🔥 😀 🚀 🤔)

### v1.4.0
- **Project files extraction** - Extracts files from Claude Projects that were viewed during conversation
- **Attachment linking in prompts** - Attachments now properly linked in prompts.md, including auto-generated filenames
- **Empty filename handling** - Attachments without filenames get generated names like `attachment_1.txt`

### v1.3.0
- **Web search sources extraction** - Extracts and displays sources from web search results
- **Combined links_and_sources.md** - Links and web sources in a single file, grouped by domain
- **Model name detection** - Parses model to show variant (e.g., "Claude 4.5 Sonnet")
- **Enhanced metadata** - Duration, starred status, features used (Web Search, Artifacts, Extended Thinking)
- **Image URL construction** - Constructs download URLs for images without direct URLs in JSON
- **Binary attachment handling** - PDF/DOCX/etc. attachments saved as .txt (extracted text only)
- Renamed `embedded_full_chat.md` to `integrated_chat.md`

### v1.2.0
- Added sidebar mode (stays open while browsing)
- New setting: "Open as sidebar by default"
- Added Export All (Embedded) - bulk embedded markdown export
- Added Export All (Mega-Zip) - single zip with all conversations
- Each mega-zip conversation folder matches individual zip structure
- Added support for `artifacts` tool (in addition to `create_file`)
- Automatic file extension mapping for 24+ content types
- Individual response.full.md files now embed associated artifacts with syntax highlighting
- ZIP exports now include uploaded files (PDFs, images) downloaded from Claude's servers
- ZIP exports now include pasted text attachments with extracted content
- Citation footnotes - web search citations converted to footnote-style references
- Added background service worker
- Renamed to Claude Takeout

### v1.1.0
- Added ZIP export with full archive structure
- Added keyboard shortcuts
- Improved tool handling (bash, str_replace, view, etc.)
- Better thinking block summaries using summaries array
- Dynamic code fence selection
- Branched conversation handling
- Progress indicator for operations
- Enhanced error handling

### v1.0.0
- Initial release
- Markdown and JSON export
- Bulk export all conversations
- Basic artifact handling

## License

MIT License - Feel free to modify and distribute.
