import "server-only";
import { requireUser } from "./auth";
import { audit } from "./audit";

type Handler<C> = (request: Request, context: C) => Promise<Response>;

/**
 * Обёртка для административных API: 401/403 без роли admin (US-03, НФТ-06)
 * и запись успешных изменяющих операций в журнал (US-15).
 */
export function withAdmin<C>(handler: Handler<C>, action?: string): Handler<C> {
  return async (request, context) => {
    const auth = await requireUser(["admin"]);
    if (!auth.ok) return auth.response;
    const response = await handler(request, context);
    if (action && response.ok) {
      const path = new URL(request.url).pathname;
      await audit(auth.user, action, path.split("/").slice(2, 4).join("/"), path);
    }
    return response;
  };
}
