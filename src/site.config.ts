/**
 * Everything that changes between pre-launch and launch lives here.
 *
 * `launched` is false until the Peafowl repository is public. While false,
 * the site hides download buttons, GitHub links and the clone URL, and
 * shows "Launching soon" instead. Flip it with the PEAFOWL_LAUNCHED
 * environment variable on the host (no code change needed).
 */
import { env } from "./lib/env";

export const site = {
  name: "Peafowl",
  url: "https://peafowl.dev",
  tagline: "Your API collections, in Git.",
  description:
    "Peafowl is an open-source, local-first API client. Requests, collections and environments are plain JSON files you share through Git. No account, no cloud, no subscription.",
  launched: env("PEAFOWL_LAUNCHED") === "true",
  repo: "Coding-Hands/Peafowl",
  sampleWorkspace: "https://github.com/Coding-Hands/sample-workspace.git",
  /** Used when the GitHub release lookup isn't available (pre-launch, offline builds). */
  fallbackVersion: "0.2.0",
  installerSizeMb: 5,
} as const;

export const repoUrl = `https://github.com/${site.repo}`;
export const releasesUrl = `${repoUrl}/releases/latest`;
export const docsUrl = `${repoUrl}/tree/main/docs`;
export const fileUrl = (path: string) => `${repoUrl}/blob/main/${path}`;
