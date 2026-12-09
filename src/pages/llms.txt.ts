import type { APIRoute } from "astro";
import { absolute } from "../lib/paths";
import { site, repoUrl, docsUrl, fileUrl } from "../site.config";

/** A plain-text summary for AI assistants and answer engines (https://llmstxt.org). */
export const GET: APIRoute = () =>
  new Response(
    `# ${site.name}

> ${site.name} is a free, open-source (MIT), local-first desktop API client and an alternative to Postman. Collections, requests and environments are plain JSON files that live in a Git repository. There is no account, no cloud sync and no telemetry. It runs on Windows, macOS and Linux.

- Protocols: HTTP (any method, all common body types), GraphQL, WebSocket, server-sent events. No gRPC or MQTT yet.
- Postman migration: imports Postman Collection v2.0/v2.1 files and environment and globals files; a pm.* shim runs common Postman scripts; exports back to Postman v2.1.
- Also imports OpenAPI 3.0/3.1, Swagger 2.0, Bruno collections and cURL; exports OpenAPI 3.1 and Bruno.
- Built-in Git: diff, stage, commit, branches, pull, push, stash, conflict resolution.
- Secrets are kept in the OS credential store, never in the repository.

## Pages

- [Home](${absolute("/")}): overview and downloads
- [Postman alternative](${absolute("/postman-alternative/")}): why teams switch, how to move, what carries over, FAQ
- [Peafowl vs Postman](${absolute("/vs/postman/")}): side-by-side comparison, including where Postman is ahead

## Docs

- [Documentation](${docsUrl})
- [Migrating from Postman](${fileUrl("docs/migrating-from-postman.md")})
- [Import and export](${fileUrl("docs/import-export.md")})
- [Features](${fileUrl("docs/features.md")})
- [Source code](${repoUrl})
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
