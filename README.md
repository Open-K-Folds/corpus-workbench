# Open-K-Folds Corpus Workbench

Corpus Workbench is a local editor for researchers working with recordings and transcripts. Listen alongside the text, correct a word, or annotate a passage. Each saved edit has a named revision, so you can return to the wording behind a research decision and export the corpus with its history. Start with the Windows app below or [build the browser editor from source](#try-the-synthetic-workbench).

## Open the Windows preview

1. Download `open-k-folds-workbench-0.2.0-dev.12-windows-x64.zip` from the [Windows x64 engineering preview release](https://github.com/Open-K-Folds/corpus-workbench/releases/tag/v0.2.0-dev.12).
2. Extract the **entire ZIP** and open `Open-K-Folds Workbench.exe`. The package includes the local server and a practice corpus. Windows shows **Unknown publisher**. The release page provides checksums and GitHub build provenance.
3. Choose **Start a new practice copy**. In **Who gets the notice?**, select “I only heard after the meeting.” and choose **Co-analyse** to see the excerpt and its source words. [Practice walkthrough](docs/CO-ANALYSIS.md)

The earlier v0.2.0-dev.11 release provides the Windows CLI/browser package and Linux amd64 and ARM64 container archives. [CLI and container downloads](https://github.com/Open-K-Folds/corpus-workbench/releases/tag/v0.2.0-dev.11)

## Use an authorized project

| What you have | What to choose in the desktop launcher |
| --- | --- |
| A recording and an existing transcript | **Recording + transcript** accepts UTF-8 text or supported Omnilingual JSON. Select both files, inspect the preview, then choose **Import for review** to create an unreviewed working copy. |
| A TEITOK project | **Import TEITOK package** takes a copy of the whole folder, including settings, XML, schemas, stand-off annotations and referenced media. Bring externally referenced media into the package before import. |
| A saved Workbench project | Choose it under **Recent projects**, or use **Open existing workbench** to select the folder containing `ledger.sqlite` and the `objects` directory. This resumes its corrections and review history. |

The Workbench keeps the original recording and supplied transcript alongside human corrections. When the input gives timing for a whole recording segment, playback uses that segment. Individual word times stay unknown unless supplied. [First research session](docs/FIRST-RESEARCH-SESSION.md) · [Supported inputs and limits](docs/LOCAL-TRANSCRIPT-IMPORT.md)

## Work with a transcript

Use **Tools** to switch between transcript, research and package tools. On a phone, use the **Transcript** button to return from the project files or inspector to the passage you were reading.

- **Correct a word.** In **Workspace settings**, choose **Transcript with library and tools**. Select a word, open **Token**, enter a **Human-corrected reading** and give the revision a name. Choose **Save token**, then open **History** to compare the change with the original. [Transcript editing](docs/TRANSCRIPT-EDITOR-MILESTONE.md)
- **Read an annotation in context.** Open **Annotations** to mark passages, including words that are apart, or to record relations between annotations. Focus a numbered pin to highlight its passage. Open it to read the saved quotation, note and source. **Show in transcript** returns to the words it covers. [Annotation editing](docs/ANNOTATION-MILESTONE.md)
- **Find and compare passages.** **Corpus search** finds exact tokens and shows the surrounding words. **Training collections** lets you label a passage or compare two readings, then export reviewed examples and their source references as JSONL. [Corpus search](docs/CORPUS-SEARCH-MILESTONE.md) · [Training exercise](docs/CO-ANALYSIS.md#collect-training-examples)
- **Check a model’s reading.** In **Co-analyse**, write your own reading, inspect the prompt and check the model’s quotations against the selected words. The desktop can ask a separately running local model. In the browser, copy the prompt and enter the reply yourself. [Co-analysis guide](docs/CO-ANALYSIS.md)

Source builds from `main` after v0.2.0-dev.12 also include **Label meaning**. Select a word or phrase to record an English meaning, optionally with a dictionary sense. **Find a meaning** searches labelled passages across the project and **Show in transcript** opens the matching words. Use **Spoken languages** to define the languages and varieties people speak.

## Review and export

In **Review**, check the revision number, choose a decision, write a rationale and select **Record review**. Approval applies to that saved revision. Editing or restoring the transcript creates a revision that needs its own decision. **Decision history** retains earlier rationales. [Review decisions](docs/REVIEW-DECISIONS.md)

```mermaid
flowchart TD
    saved["Saved revision"] -->|Export complete package| packageCopy["TEITOK package with media and history"]
    saved -->|Review and approve| approved["Approved revision"]
    approved -->|Run local Semantica| validatedGraph["Validated graph"]
    validatedGraph -->|Export validated graph| handoff["Portable graph folder"]
```

**Export complete package** saves a ZIP that you can extract and reopen with **Import TEITOK package**. From the CLI, `corpus-workbench export --store STORE --project ID --out NEW_DIRECTORY` writes to a fresh folder. Both preserve untouched files byte for byte and add revision metadata under `Workbench/exports/<UUID>/`.

To bring back supported token edits made in TEITOK, open **Return copy**, select the complete edited folder and choose **Upload and preview**. Compare the edited values with the exported and currently saved values, resolve any conflicts and choose **Save reviewed changes**. [Returned-copy workflow](docs/EDITED-PACKAGE-MILESTONE.md)

The optional **Research handoff** uses a separately installed local Semantica compiler to build a graph from an approved revision. The graph export carries its contract and receipt. Keep the complete corpus package when you need to reopen the source text and recording. [Semantica handoff](docs/SEMANTIC-HANDOFF.md)

## Try the synthetic workbench

To build the browser editor from this checkout, use Rust 1.90.0, Node.js 24.18.0 with npm, Python 3.10 or later, and a C compiler. On Windows, use an x64 Visual Studio Developer PowerShell with the C++ build tools and Windows SDK installed. SQLite is bundled.

```sh
cargo build --locked
npm ci --prefix ui
npm run build --prefix ui
```

**Windows.** From the checkout root, start the server. This script protects the local demo folders, prepares the synthetic package on first use and reopens the same working copy on later runs.

```powershell
powershell -NoProfile -File .\scripts\start-workbench.ps1
```

**Linux or macOS.** From the checkout root, prepare and import the practice package once.

```sh
mkdir -p .private .runtime
chmod 700 .private .runtime
python3 scripts/prepare-synthetic.py --out .private/demo-package
./target/debug/corpus-workbench import --store .private/demo-authority --project synthetic --package .private/demo-package
```

Start or reopen that demo with the same store and project.

```sh
./target/debug/corpus-workbench serve --store .private/demo-authority --project synthetic --ui ui/dist --port 18910
```

Leave the server running, open `.runtime/Open-Workbench.html` in a browser and follow **Open protected workbench**. On Windows, double-clicking `Open-Workbench.cmd` opens the same file. The server listens on `127.0.0.1:18910`. The launcher and `.runtime/session-code` contain the private session code, which changes on restart. Keep research projects in separate stores from this demo.

For other ways to run the editor, see the [desktop build and backup guide](docs/ELECTRON-DESKTOP.md), [local Docker workflow](docs/CONTAINERS.md) or [private Docker preview with Cloudflare Access](docs/REMOTE-PREVIEW.md).

## Check the implementation

After the browser build above, run the following checks from the checkout root. The root npm install supplies dependencies for the desktop unit tests. On Windows, use `python` for the two `python3` commands.

```sh
cargo fmt --all --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
npm ci --ignore-scripts
npm run test:desktop
npm run test:audio --prefix ui
npm exec --prefix ui -- playwright install chromium
npm run test:e2e --prefix ui
python3 -m unittest discover -s scripts/tests -p 'test_*.py' -v
python3 -m unittest discover -s tests -p 'test_cqp_literal_adapter.py' -v
npm audit --prefix ui --audit-level=low
```

Browser tests use synthetic projects. Set `WB_CHROME` to an installed browser executable to use it with Playwright. CI targets Windows x64 and Linux x64/ARM64 and runs browser and container checks. [CI workflows](.github/workflows) · [Release qualification](docs/RELEASE-QUALIFICATION.md) · [Workspace goals](docs/CODEX-WORKSPACE-GOALS.md)

## Scope and data rights

The Rust backend stores revisions and review decisions in SQLite and preserves source files as immutable objects. The browser and Electron desktop share a TypeScript editor built with Effect UI. Split and merge support specific TEITOK structures. Nested tokens are read-only, unknown layers are preserved, and stale CWB indexes require an adapter rebuild before compatibility export. Multi-user deployment, full CQP query support and physical Raspberry Pi qualification remain open. [Supported split and merge operations](docs/RETOKENIZATION-MILESTONE.md) · [Milestones](MILESTONES.md)

Use synthetic material for all public fixtures and screenshots. The GPL-3.0-or-later license covers the software. Each corpus has its own terms for recordings, transcripts and use in training. [License](LICENSE) · [Notices](NOTICE) · [Dependency inventory](evidence/dependency-inventory.json) · [Provenance](docs/PROVENANCE.md)

The transcript controls draw on Chuanqi Sun’s Spaceship IDE. The annotation pins and evidence cards draw on Beyond Chat’s adaptation in Story Pilot. [Spaceship IDE](https://github.com/chuanqisun/spaceship) · [Story Pilot](https://beyondchat.design/lab/story-pilot/)
