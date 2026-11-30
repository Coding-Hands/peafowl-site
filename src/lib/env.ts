/** Build-time environment lookup: .env files (via Vite) first, then the host's process env. */
export function env(name: string): string | undefined {
  const fromVite = (import.meta.env as Record<string, string | undefined>)[name];
  if (fromVite !== undefined && fromVite !== "") return fromVite;
  return typeof process !== "undefined" ? process.env[name] || undefined : undefined;
}
