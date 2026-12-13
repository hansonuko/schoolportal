import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Default config. Per-client caching/incremental-static-regeneration overrides
// (R2/KV bindings) get added here once a client install needs them — see
// docs/BUILD_PHASES.md Phase 7.
export default defineCloudflareConfig();
