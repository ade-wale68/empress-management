import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const path = new URL(request.url).pathname;
    if ((path === "/admin" || path === "/admin/") && (request.method === "GET" || request.method === "HEAD")) {
      try {
        const dashboard = await fetch("https://br-square-mud-bgzjzq8a-agencyadmin.compute.c-9.eu-central-1.aws.neon.tech/dashboard.html", {
          method: request.method,
          signal: AbortSignal.timeout(6000),
        });
        if (dashboard.ok && dashboard.headers.get("x-empress-dashboard") === "neon") {
          return new Response(dashboard.body, {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "private, no-store",
              "X-Empress-Dashboard": "neon",
              "X-Content-Type-Options": "nosniff",
            },
          });
        }
      } catch {
        // Serve the bundled dashboard if the Neon host is temporarily unavailable.
      }
    }
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    return runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
  },
};

export default worker;
