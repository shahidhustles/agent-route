# Relay UI brief: warm studio with a dark stage

This brief is for the implementation subagent. The reference images live in the parent checkout at `/home/shahid/codes/agent-route/docs/design/refs/`, outside your worktree. Read them there before touching code. The goal is a visible design upgrade, not a refactor of the backend.

## The direction

Relay becomes a warm studio with a dark stage.

The app shell and chat use warm paper, ink, one terracotta accent, a serif display face, and mono metadata. The artifact window uses a dark stage for visual artifacts such as slides, code, 3D scenes, and maps. Documents and spreadsheets will use a paper stage on later pages.

The chat stays quiet. The artifact window becomes the hero. The design should feel like a design studio desk, not a generic AI SaaS dashboard.

Reference images and what to take from each:

- `/home/shahid/codes/agent-route/docs/design/refs/01-claude-new-chat-b993bf6a50.jpg`: warm bone background, serif headline, one raised composer, no card stacks.
- `/home/shahid/codes/agent-route/docs/design/refs/02-manus-home-bbb81387f2.jpg`: cream base with product weight, serif headline, one bright surface.
- `/home/shahid/codes/agent-route/docs/design/refs/03-manus-slides-window-16a8032f30.jpg`: the artifact window anatomy. Title and last-modified in a slim top bar, thumbnail rail, centered slide on a gray stage, presenter notes at the bottom, one floating action.
- `/home/shahid/codes/agent-route/docs/design/refs/04-claude-code-artifact-87d3eb4039.jpg`: cream chat with a dark code panel. The artifact gets its own visual world without theming the whole app.
- `/home/shahid/codes/agent-route/docs/design/refs/13-chatgpt-canvas-bd91cdef39.jpg`: a plain document bar and a quiet page. The header does the work.
- `/home/shahid/codes/agent-route/docs/design/refs/14-doctronic-report-ef7908cabd.jpg`: a generated report treated as a page with real margins.

Do not copy the exact layouts. Take the hierarchy, the surface separation, and the calm.

## Design tokens

Add a scoped theme class, `relay-studio`, so the legacy views stay untouched. The preview route and the live shell will use this class.

```css
.relay-studio {
  --studio-bg: #f4f0e6;
  --studio-sidebar: #ede7da;
  --studio-paper: #fffdf8;
  --studio-paper-2: #f9f6ee;
  --studio-ink: #1f1d19;
  --studio-muted: #756f63;
  --studio-faint: #a39c8d;
  --studio-line: #ded6c6;
  --studio-line-strong: #cfc5b2;
  --studio-clay: #b9553a;
  --studio-clay-soft: #f2ddd4;
  --studio-sage: #6c7358;
  --studio-stage: #e7e1d4;
  --studio-stage-line: #d6cdbb;
  --studio-dark: #151619;
  --studio-dark-2: #1d1e22;
  --studio-dark-line: #2b2c31;
  --studio-dark-ink: #f2efe7;
  --studio-dark-muted: #9b978d;
  --studio-shadow-card: 0 1px 0 rgb(31 29 25 / 0.04), 0 16px 40px -28px rgb(31 29 25 / 0.35);
  --studio-shadow-composer: 0 1px 0 rgb(31 29 25 / 0.03), 0 18px 50px -30px rgb(31 29 25 / 0.25);
}
```

Typography:

- Display: `Newsreader` from `next/font/google`, weights 400, 500, 600. Variable `--font-display`.
- UI: the existing `Inter`, weights 400, 500, 600. Variable `--font-chat`.
- Mono: `JetBrains Mono` from `next/font/google`, weights 400, 500. Variable `--font-mono`. If the font fetch fails, use `ui-monospace`.

Sizes:

- Display: 40px/1.1 for the empty state, 28px/1.2 for artifact titles, 24px/1.25 for section headings.
- UI: 15px body, 14px messages, 13px controls, 12px metadata.
- Mono: 10.5px to 11px, letter spacing 0.02em. Uppercase only for small labels.

Radii:

- 4px for chips and inputs, 10px for panels, 16px for cards, 22px for the composer.
- The artifact window is full bleed with no outer radius. The slide is 4px. The document page is 6px.

Rules:

- One border per layer. One shadow per raised layer.
- No nested cards. The artifact panel is the surface; the artifact sits on the stage.
- No gradients except the slide artwork and a very subtle stage vignette.
- No purple. The accent is terracotta.
- Use color for state, type, and one primary action. Do not color every icon.

## Current code map

- `app/assistant.tsx`: the live chat, sidebar, header, composer, `ArtifactPanel` around line 400, `AssistantMessage` around line 490.
- `components/artifact-view.tsx`: the artifact switch, tabs, and per-agent viewers around line 262.
- `components/result-view.tsx`: legacy result view. Do not use it as the model for the new shell.
- `components/assistant-ui/elements/artifact-card.tsx`: the in-chat artifact card.
- `app/globals.css`: tokens and the `.chat-*`, `.artifact-*`, `.sidebar-*` classes.
- `components/blocks/*`: existing artifact renderers for deck, sheet, code, map, scene, mermaid, chart.
- `lib/api.ts`: `Artifact` and `Run` types.
- `app/layout.tsx`: fonts and the Clerk provider.
- `package.json`: scripts `web`, `typecheck`, `build:web`.

The current problems to solve visually:

- The artifact header says the agent label ("Slides") instead of the artifact title.
- The header has no metadata and no actions.
- Every artifact gets the same two black pill tabs and a fixed-height block.
- The panel is a flat `#fafafa` column at 52% with no stage.
- The in-chat card is a file icon and "Click to open preview".
- The app has one typeface and almost no color.

## Page sequence

Page 1 is the shell and the slide artifact window. Do only page 1 in this run.

1. Shell and slide artifact window.
2. Document and spreadsheet stages.
3. Code, map, diagram, and 3D stages.
4. In-chat artifact card, loading states, and mobile sheet.
5. Integration into the live assistant and final polish.

Each page ends with a commit, desktop screenshots, and a short report. Wait for review before starting the next page.

## Page 1 scope

Build a no-auth design preview route at `app/design/page.tsx`. It renders the new shell and the new slide artifact window with realistic mock data. The route takes `?variant=before` or `?variant=after` and `?page=slides`. It must render at 1440x900 without a backend, without Clerk, and without console errors.

Create presentational components under `components/relay/` so later pages can reuse them:

- `studio-shell.tsx`: the app shell with sidebar and main column.
- `studio-sidebar.tsx`: brand, new chat, recorded artifacts, chat list, spend, account.
- `studio-thread.tsx`: header, messages, composer, artifact card.
- `studio-composer.tsx`: textarea, agent toggle, model select, send.
- `studio-message.tsx`: user bubble, assistant text, tool steps.
- `artifact-window.tsx`: the window frame, document bar, tabs, stage slot, status bar.
- `artifact-document-bar.tsx`: type chip, title, metadata, actions.
- `artifact-tabs.tsx`: Preview, Source, Files as a segmented control.
- `artifact-status-bar.tsx`: agent, model, cost, time, pages, zoom.
- `slide-viewer.tsx`: filmstrip, slide stage, presenter notes, floating present button.
- `artifact-preview-card.tsx`: the rich in-chat card with a thumbnail.
- `mock-data.ts`: the deck, messages, and sidebar data.

The preview route must use these components. Do not build a throwaway mock with different markup.

### Shell

- 1440x900. Sidebar 244px. Main column fills the rest.
- Sidebar background `--studio-sidebar`. Brand at the top with a small mark and the word Relay in the UI face, 17px 600.
- Navigation items: New chat, Recorded artifacts. 13px. Active item gets a paper pill.
- Chats label in 10.5px mono uppercase, muted. Four chat rows, 13px, 32px tall, hover paper at 50%.
- Spend block with a hairline top. Account block with a hairline top.
- Main header 64px. Left: Relay in 16px 500, "Chat" in 13px muted. Right: new chat icon button.
- Chat column max width 760px, centered, 24px side padding.
- Empty state is not needed on page 1. Show a real conversation.

### Chat

- User message: paper-2 bubble, 18px radius, 12px 16px, max width 80%, align right. 14px/1.6.
- Assistant message: no bubble. 14px/1.7 ink. Tool steps collapsed into a quiet timeline with a 1px line, tiny mono labels, and 13px step text.
- The artifact card sits under the assistant message. 320px wide, paper, 1px line, 14px radius, padding 10px. Thumbnail 64x44 with a 3px radius, dark slide artwork. Title 13px 500. Meta 10.5px mono muted. Arrow on the right.
- Composer: 760px, paper, 22px radius, 1px line, 12px 14px padding, composer shadow. Textarea 14px, 36px min height. Bottom row: agent toggle, model select, send button. Send button 34px circle, clay background, white icon. Note 11px muted centered below.
- Keep the existing product copy. Do not invent a new brand voice.

### Artifact window

- Width 56% of the main column, min 560px. `border-left: 1px solid var(--studio-line)`. Background `--studio-dark` for slides.
- Document bar 56px, paper background, bottom hairline. Left: type chip `SLIDES` in 9.5px mono uppercase, clay text on clay-soft, 3px radius, 4px 6px. Title 14px 500 ink, truncate. Meta 10.5px mono muted, separated by `·`. Right actions: copy, download, open in new tab, more, close. 28px icon buttons, muted, hover paper-2.
- Tab row 38px, paper background, bottom hairline. Segmented control with three items: Preview, Source, Files. Active item ink with a 2px clay underline. Inactive muted. Right side: "v1 · saved" in 10px mono, muted, with a small sage dot.
- Stage: fill the remaining height, dark background, 1px top border. A subtle radial vignette from `#1b1c20` to `#121316`.
- Filmstrip: 96px wide, `#111214`, right border `--studio-dark-line`, vertical scroll. Four 72x40 thumbnails with 1px border, 3px radius. Active thumbnail has a clay border and a 2px clay left bar.
- Slide: 16:9, max width 760px, centered with 28px padding. 4px radius, deep navy-charcoal gradient, one soft shadow. Content: 42px Newsreader title in warm white, 14px subtitle in warm gray, a 40px clay rule, a small `01 / 08` mono in the corner.
- Presenter notes: 56px bar at the bottom of the stage, `--studio-dark-2`, top border. Label `NOTES` in 9.5px mono, then 12px text in `--studio-dark-muted`.
- Floating action: bottom right, 36px tall, paper background, dark text, 999px radius, 12px 14px, "Present". One shadow. It should not cover the notes.
- Status bar: 28px, `#111214`, top border `--studio-dark-line`. Left: "Slides · GLM 5.3 Flash" in 10px mono. Center: "Page 1 of 8". Right: "Fit · 100%" and "$0.003". All muted. One sage dot for live or saved state.

### Mock content

Use this deck:

- Title: "Between Surface and Silence"
- Subtitle: "A visual journey through water, light, and the human form"
- 8 slides. The first is the title. The filmstrip has four visible thumbnails, each a different dark gradient with a small number.
- Notes: "Open on the title. Hold for two beats, then move to the first image."
- File meta: `PPTX · 8 slides · 1.4 MB`.
- Run meta: Slides, GLM 5.3 Flash, $0.003, 14.2 s.

Use this conversation:

- User: "Make me a deck about the relationship between water, light, and the human form. Minimal, cinematic, 8 slides."
- Assistant: "I'll build a minimal 8-slide deck with a strong title, image-led sections, and a short closing. Starting with the outline."
- Steps: "Routed to Slides · GLM 5.3 Flash", "Wrote 8 slides", "Exported deck.pptx".

Sidebar chats: "Water and light deck", "Q3 budget analysis", "Lisbon map", "Immune system report". Spend: "$0.42 of $5.00". Account: "Shahid" and "shahid@example.com".

### Before variant

The preview route must render a fair before state with the same content at the same viewport. Reuse the current visual language:

- Sidebar `#f9f9f9`, no serif, 14px UI.
- Chat white, user bubble `#f3f3f3`, composer 27px radius.
- Artifact panel 52%, `#fafafa`, 56px white header with a file icon, the word "Slides", and an X.
- Content padding 24px, two black pill tabs "Rendered" and "Raw output", and a flat 420px slide block with no stage.
- No metadata, no actions, no filmstrip, no status bar.

The before and after screenshots must use the same mock content.

## Build and screenshot

Work in your prepared worktree. If `node_modules` is missing, symlink the parent install or run `bun install --frozen-lockfile`.

Run the dev server:

```bash
bun next dev -p 3010
```

Take desktop screenshots with headless Chrome:

```bash
google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
  --window-size=1440,900 --force-device-scale-factor=1 --virtual-time-budget=10000 \
  --screenshot=docs/design/screens/page-1-before.png \
  'http://localhost:3010/design?page=slides&variant=before'

google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
  --window-size=1440,900 --force-device-scale-factor=1 --virtual-time-budget=10000 \
  --screenshot=docs/design/screens/page-1-after.png \
  'http://localhost:3010/design?page=slides&variant=after'
```

Check the PNGs before reporting. If the page is blank or the fonts are not loaded, raise the virtual time budget and check the console with `--dump-dom`.

Copy the final screenshots to the parent checkout:

```bash
mkdir -p /home/shahid/codes/agent-route/docs/design/screens
cp docs/design/screens/page-1-before.png /home/shahid/codes/agent-route/docs/design/screens/
cp docs/design/screens/page-1-after.png /home/shahid/codes/agent-route/docs/design/screens/
```

## Completion criteria

- `http://localhost:3010/design?page=slides&variant=before` and `variant=after` both render at 1440x900.
- The after screen shows the warm studio shell, the chat, the rich artifact card, and the dark slide artifact window with the document bar, tabs, filmstrip, slide, notes, floating present button, and status bar.
- The before screen shows the current flat panel with the same content.
- One border per layer. No nested cards. No purple. No generic gradient backgrounds.
- The design uses Newsreader for display, Inter for UI, and JetBrains Mono for metadata.
- The new components are typed and reusable. The preview route uses them.
- `bunx tsc --noEmit` passes, or the only errors are pre-existing. If the full app build is quick, run it.
- Commit in the worktree with a message like `feat(design): warm studio shell and slide artifact window`.

Do not start page 2. Report back with the worktree path, commit SHA, screenshot paths, what you built, known issues, and what page 2 should cover.
