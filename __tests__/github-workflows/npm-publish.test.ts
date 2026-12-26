// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

function read(rel: string): string {
  return readFileSync(path.join(repoRoot, rel), "utf-8");
}

describe("package publishing metadata", () => {
  it("uses the canonical GitHub repository in release metadata", () => {
    const packageJson = JSON.parse(read("package.json"));
    const dockerfile = read("docker/Dockerfile");

    expect(packageJson.repository.url).toBe(
      "https://github.com/mraahul2000-cpu/Hand",
    );
    expect(packageJson.homepage).toBe(
      "https://github.com/mraahul2000-cpu/Hand#readme",
    );
    expect(packageJson.bugs.url).toBe(
      "https://github.com/mraahul2000-cpu/Hand/issues",
    );
    expect(dockerfile).toContain(
      'LABEL org.opencontainers.image.source="https://github.com/mraahul2000-cpu/Hand"',
    );
  });

  it("does not let electron-builder auto-publish during desktop builds", () => {
    const packageJson = JSON.parse(read("package.json"));

    expect(packageJson.scripts["build:desktop"]).toContain("--publish never");
    expect(packageJson.scripts["build:desktop:universal"]).toContain(
      "--publish never",
    );
  });

  it("accepts the PostHog key and survey ID as Docker build args", () => {
    const dockerfile = read("docker/Dockerfile");

    expect(dockerfile).toContain('ARG VITE_POSTHOG_API_KEY=""');
    expect(dockerfile).toContain(
      "ENV VITE_POSTHOG_API_KEY=${VITE_POSTHOG_API_KEY}",
    );
    expect(dockerfile).toContain('ARG VITE_POSTHOG_SURVEY_ID=""');
    expect(dockerfile).toContain(
      "ENV VITE_POSTHOG_SURVEY_ID=${VITE_POSTHOG_SURVEY_ID}",
    );
    expect(dockerfile).not.toContain("VITE_APP_ENV");
  });
});
