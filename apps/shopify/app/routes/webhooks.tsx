import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { topic, shop, session } = await authenticate.webhook(request);

  // No session means the shop was already uninstalled (or this webhook already
  // ran), so there is nothing left to clean up.
  if (!session) {
    return new Response();
  }

  switch (topic) {
    case "APP_UNINSTALLED":
      await db.session.deleteMany({ where: { shop } });
      break;
    // Compliance webhooks are delivered to the Bargain API (see shopify.app.toml).
    case "CUSTOMERS_DATA_REQUEST":
    case "CUSTOMERS_REDACT":
    case "SHOP_REDACT":
    default:
      return new Response("Unhandled webhook topic", { status: 404 });
  }

  return new Response();
};
