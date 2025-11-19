import { redirect, useLoaderData, useSubmit } from "react-router";
import { authenticate, MONTHLY_PLAN, ANNUAL_PLAN } from "../shopify.server";

export async function loader({ request }) {
  const { billing } = await authenticate.admin(request);

  try {
    const billingCheck = await billing.require({
      plans: [MONTHLY_PLAN, ANNUAL_PLAN],
      isTest: true,
      onFailure: () => {
        throw new Error("No active plan");
      },
    });

    const subscription = billingCheck.appSubscriptions[0];
    return { subscription };
  } catch (error) {
    // No active subscription, redirect back to pricing
    if (error.message === "No active plan") {
      return redirect("/app/pricing");
    }
    throw error;
  }
}

export async function action({ request }) {
  const { billing } = await authenticate.admin(request);

  try {
    const billingCheck = await billing.require({
      plans: [MONTHLY_PLAN, ANNUAL_PLAN],
      isTest: true,
      onFailure: () => {
        throw new Error("No active plan");
      },
    });

    const subscription = billingCheck.appSubscriptions[0];

    // Cancel the subscription
    await billing.cancel({
      subscriptionId: subscription.id,
      isTest: true,
      prorate: true,
    });

    return redirect("/app/pricing");
  } catch (error) {
    console.error("Error canceling subscription:", error);
    return { error: "Failed to cancel subscription" };
  }
}

export default function CancelPage() {
  const { subscription } = useLoaderData();
  const submit = useSubmit();

  const handleCancel = () => {
    submit({}, { method: "post" });
  };

  return (
    <s-page heading="Cancel Subscription">
      <s-link href="/app/pricing" slot="action">
        Back to Pricing
      </s-link>

      <div style={{ marginTop: "1rem" }}>
        <s-section>
          <s-box
            padding="large"
            borderWidth="base"
            borderRadius="base"
            background="critical-subdued"
          >
            <s-stack direction="block" gap="base">
              <s-text variant="strong" size="large">
                Are you sure you want to cancel your subscription?
              </s-text>
              
              <s-text>
                You are currently subscribed to <strong>{subscription.name}</strong>.
                If you cancel, you will lose access to all premium features at the end
                of your billing period.
              </s-text>
              
              <s-stack direction="inline" gap="base">
                <s-button variant="critical" onClick={handleCancel}>
                  Yes, Cancel Subscription
                </s-button>
                <s-link href="/app/pricing">
                  <s-button variant="secondary">
                    No, Keep Subscription
                  </s-button>
                </s-link>
              </s-stack>
            </s-stack>
          </s-box>
        </s-section>
      </div>
    </s-page>
  );
}
