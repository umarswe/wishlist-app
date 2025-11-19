import { redirect } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate, MONTHLY_PLAN } from "../shopify.server";

export async function loader({ request }) {
  const { billing, session } = await authenticate.admin(request);

  let { shop } = session;
  let myShop = shop.replace(".myshopify.com", "");

  try {
    // Check if shop already has an active subscription
    await billing.require({
      plans: [MONTHLY_PLAN],
      isTest: true,
      onFailure: () => {
        throw new Error("No active subscription");
      },
    });

    // If we get here, shop already has an active subscription
    return redirect("/app/pricing");

  } catch (error) {
    // If no active subscription, create a billing request
    if (error.message === "No active subscription") {
      const billingResponse = await billing.request({
        plan: MONTHLY_PLAN,
        isTest: true,
        // eslint-disable-next-line no-undef
        returnUrl: `https://admin.shopify.com/store/${myShop}/apps/${process.env.SHOPIFY_API_KEY}/app/pricing`,
      });

      // Redirect to Shopify's subscription approval page
      return redirect(billingResponse.confirmationUrl);
    }
    
    // For other errors, redirect back to pricing
    console.error("Error in upgrade process:", error);
    return redirect("/app/pricing");
  }
}

// Default component - this route only handles redirects
export default function Upgrade() {
  return (
    <s-page heading="Upgrading...">
      <s-section>
        <s-text>Redirecting to subscription confirmation...</s-text>
      </s-section>
    </s-page>
  );
}

// Shopify needs these headers to be included in the response
export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};