import { useLoaderData } from "react-router";
import { authenticate, MONTHLY_PLAN, ANNUAL_PLAN } from "../shopify.server";

export async function loader({ request }) {
  const { billing } = await authenticate.admin(request);

  try {
    // Attempt to check if the shop has an active payment for any plan
    const billingCheck = await billing.require({
      plans: [MONTHLY_PLAN, ANNUAL_PLAN],
      isTest: true,
      // Instead of redirecting on failure, just catch the error
      onFailure: () => {
        throw new Error('No active plan');
      },
    });

    // If the shop has an active subscription, log and return the details
    const subscription = billingCheck.appSubscriptions[0];
    console.log(`Shop is on ${subscription.name} (id ${subscription.id})`);
    return { billing, plan: subscription };

  } catch (error) {
    // If the shop does not have an active plan, return an empty plan object
    if (error.message === 'No active plan') {
      console.log('Shop does not have any active plans.');
      return { billing, plan: { name: "Free" } };
    }
    // If there is another error, rethrow it
    throw error;
  }
}

let planData = [
  {
    title: "Free",
    description: "Free plan with basic features",
    price: "0",
    action: "Upgrade to pro",
    name: "Free",
    url: "/app/upgrade",
    features: [
      "100 wishlist per day",
      "500 Products",
      "Basic customization",
      "Basic support",
      "Basic analytics"
    ]
  },
  {
    title: "Pro",
    description: "Pro plan with advanced features",
    price: "10",
    name: "Monthly subscription",
    action: "Upgrade to pro",
    url: "/app/upgrade",
    features: [
      "Unlimited wishlist per day",
      "10000 Products",
      "Advanced customization",
      "Priority support",
      "Advanced analytics"
    ]
  },
]

export default function PricingPage() {
  const { plan } = useLoaderData();

  console.log('plan', plan);
  return (
    <s-page heading="Pricing">
      <div style={{ marginBottom: "1rem" }}>
        <s-section>
          <s-box
            padding="base"
            borderWidth="base"
            borderRadius="base"
            background={plan.name === "Monthly subscription" ? "success" : "subdued"}
          >
            <s-stack direction="block" gap="base">
              <s-text variant="strong" size="large">
                {plan.name === "Monthly subscription" 
                  ? "✓ You are currently on the Pro plan" 
                  : "You are currently on the Free plan"}
              </s-text>
              <s-text>
                {plan.name === "Monthly subscription" 
                  ? "All features are unlocked." 
                  : "Upgrade to pro to unlock more features."}
              </s-text>
              {plan.name === "Monthly subscription" && (
                <s-link href="/app/cancel">
                  Cancel Plan
                </s-link>
              )}
            </s-stack>
          </s-box>
        </s-section>
      </div>

      <s-divider />

      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", 
        gap: "1rem",
        marginTop: "1rem" 
      }}>
        {planData.map((plan_item, index) => (
          <div key={index}>
            <s-section>
              <s-box
                padding="large"
                borderWidth="base"
                borderRadius="base"
                background={plan_item.name === plan.name ? "success-subdued" : "surface"}
              >
                <s-stack direction="block" gap="base">
                  <s-text variant="strong" size="large">
                    {plan_item.title}
                  </s-text>
                  
                  <s-text>
                    {plan_item.description}
                  </s-text>
                  
                  {plan_item.price !== "0" && (
                    <s-text variant="strong" size="xlarge">
                      ${plan_item.price}/month
                    </s-text>
                  )}

                  <s-divider />

                  <s-stack direction="block" gap="tight">
                    {plan_item.features.map((feature, idx) => (
                      <s-stack key={idx} direction="inline" gap="tight" alignment="center">
                        <s-text>✓</s-text>
                        <s-text>{feature}</s-text>
                      </s-stack>
                    ))}
                  </s-stack>

                  <s-divider />

                  {plan_item.name === "Monthly subscription" && 
                   plan.name !== "Monthly subscription" && (
                    <s-link href={plan_item.url}>
                      <s-button variant="primary" style={{ width: "100%" }}>
                        {plan_item.action}
                      </s-button>
                    </s-link>
                  )}
                  
                  {plan_item.name === plan.name && (
                    <s-text color="subdued" alignment="center">
                      Current Plan
                    </s-text>
                  )}
                </s-stack>
              </s-box>
            </s-section>
          </div>
        ))}
      </div>
    </s-page>
  );
}
