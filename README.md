# <img src="readme/logo.svg" alt="Spacetime SQL" height="28" align="center" /> Spacetime SQL

> A fast, modern GUI for [SpacetimeDB](https://spacetimedb.com/) — like TablePlus, but for your modules. Browse tables, write SQL, edit rows inline, call reducers, and run every `spacetime` CLI command from one clean interface.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Bun](https://img.shields.io/badge/Bun-1.3+-fbf0df?logo=bun&logoColor=black)
![React](https://img.shields.io/badge/React-18-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-2-60a5fa?logo=biome&logoColor=white)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-22c55e.svg)

![Spacetime SQL](readme/02-browse.png)

---

## 🧐 Why

Working with SpacetimeDB usually means living in the terminal: `spacetime sql ...` to read a table,
`spacetime describe ...` to inspect a schema, `spacetime call ...` to invoke a reducer. It works, but
there's no fast way to *see* your data, scan a schema, or fix a bad row.

**Spacetime SQL** gives SpacetimeDB the desktop-database experience developers expect — a sidebar of
tables and reducers, a dense data grid, a real SQL editor, and visual editing. It connects to any
database over the HTTP API and reads the schema at runtime, so **no code generation is required**.

---

## ✨ Features

| Feature | What it does |
|---------|--------------|
| 🔌 **One-click connect** | Auto-detects your local server and lists its databases. Save multiple connections (local or [Maincloud](https://spacetimedb.com/)). |
| 🗂️ **Schema sidebar** | Every table and reducer, searchable, with public/private indicators. No `spacetime generate` — the schema is read live. |
| 🧮 **SQL editor** | CodeMirror with schema-aware autocomplete. Runs `SELECT` and DML; reports row counts, timing, and write stats. |
| 🧾 **Type-aware grid** | Every column shows its SpacetimeDB type (`U64`, `Identity`, `Timestamp`, `Option<…>`, enums). Big integers stay lossless. |
| ✏️ **Visual editing** | **Update** a cell by double-clicking, **insert** a row from a typed form, **delete** with confirmation — no SQL required. |
| ⚡ **Reducers** | Typed argument forms generated from the schema; call any reducer over HTTP. |
| 🖥️ **CLI Command Center** | Run **every** `spacetime` command from the UI — including `describe`, `logs`, and `call` — with streamed output and guards on destructive commands. |
| 🌗 **Light & dark** | [Geist](https://vercel.com/font) typography, keyboard-friendly, theme-aware. |

> 💡 You can **update, delete, insert, describe, and call** straight from the interface — no need to
> remember CLI flags.

---

## 📸 Screenshots

| Connect | Browse |
|---------|--------|
| ![Launcher](readme/01-launcher.png) | ![Browse](readme/02-browse.png) |
| **Auto-detected databases, one click to launch** | **Type-aware grid with primary keys and live counts** |

| SQL editor | Reducers |
|------------|----------|
| ![SQL](readme/03-sql.png) | ![Reducers](readme/04-reducers.png) |
| **Autocomplete, results, and timing** | **Typed argument forms from the schema** |

| CLI Command Center | Structure |
|--------------------|-----------|
| ![CLI](readme/05-cli.png) | ![Structure](readme/06-structure.png) |
| **Run any `spacetime` command with streamed output** | **Columns, types, and keys (describe, in the UI)** |

---

## 🚀 Getting started

### Prerequisites

- [Bun](https://bun.sh) `1.3` or newer
- The [`spacetime`](https://spacetimedb.com/install) CLI (used by the Command Center and auto-detect)
- A running SpacetimeDB instance — e.g. `spacetime start`

### Install & run

```bash
git clone https://github.com/GGotha/spacetimedb-sql-client.git
cd spacetimedb-sql-client
bun install
bun dev
```

Open **http://localhost:5173**. The launcher auto-detects your local server — pick a database and go.
For a remote/Maincloud database, use **New connection** and paste the host and a token.

---

## 🧭 Usage

| I want to… | Where |
| --- | --- |
| See a table's rows | Sidebar → **Tables** → pick one |
| Edit a value | Double-click a cell, type, press <kbd>Enter</kbd> |
| Add a row | **+ Row** → fill the typed form |
| Delete a row | Hover the row → trash icon → confirm |
| Run a query or DML | Top bar → **SQL** → write → <kbd>⌘/Ctrl</kbd> + <kbd>Enter</kbd> |
| Call a reducer | Sidebar → **Reducers** → fill args → **Call** |
| Run a `spacetime` command | Top bar → **CLI** → pick a command → **Run** |
| Inspect a schema | Open a table → **Structure** tab |

> **Auth.** Public tables are readable anonymously. For private tables, paste a token when creating a
> connection (`spacetime login show --token` gives you one for your local server). Auto-detect fills
> it in for you.

---

## 🔧 How it works

Spacetime SQL talks to SpacetimeDB's HTTP API directly from the browser:

| Endpoint | Used for |
|----------|----------|
| `GET /v1/database/{db}/schema?version=9` | Schema — tables, columns, types, primary keys, reducers |
| `POST /v1/database/{db}/sql` | Queries and `INSERT` / `UPDATE` / `DELETE` |
| `POST /v1/database/{db}/call/{reducer}` | Reducer calls |

A small **Bun server** runs alongside the app to shell out to the `spacetime` CLI and stream its
output back over Server-Sent Events — that's what powers the Command Center and local auto-detect.

> SpacetimeDB SQL supports `WHERE`, `JOIN`, `LIMIT`, and `COUNT`, plus `INSERT`/`UPDATE`/`DELETE`, but
> not `ORDER BY` or `OFFSET`. 64/128-bit integers are parsed losslessly as `bigint`.

---

## 🧱 Architecture

Clean architecture with the Dependency Inversion Principle — the core never depends on a framework or
on SpacetimeDB.

```
src/
├── domain/          entities + port interfaces (no framework imports)
├── application/     use cases (execute query, update row, call reducer, …)
├── infrastructure/  adapters: SpacetimeDB HTTP, CLI-over-SSE, localStorage
├── presentation/    React UI (shadcn/ui), hooks, state
└── libs/utils/      lossless JSON, algebraic-type decoder, SQL builders
server/              Bun server: serves the app + runs the spacetime CLI
```

---

## 🛠 Tech stack

**Bun** · **Vite** · **React** · **TypeScript** · **Tailwind CSS** · **shadcn/ui** · **Geist** ·
**TanStack Table / Query** · **Zustand** · **CodeMirror 6** · **Biome**

---

## 🤝 Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and coding standards.

```bash
bun test          # unit tests
bun run typecheck # tsc --noEmit
bun run check     # Biome format + lint
```

---

## 📄 License

[MIT](LICENSE) © [GGotha](https://github.com/GGotha)
