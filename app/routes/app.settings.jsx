import { useState, useEffect } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";
import { useLoaderData, useFetcher } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export async function loader({ request }) {
  const { session } = await authenticate.admin(request);
  
  let settings = await db.settings.findFirst({
    where: {
      shop: session.shop,
    },
  });

  // Create default settings if they don't exist
  if (!settings) {
    settings = await db.settings.create({
      data: {
        shop: session.shop,
        appName: "My Wishlist App",
        appDescription: "Allow customers to save their favorite products",
        emailNotifications: false,
      },
    });
  }

  return { settings };
}

export async function action({ request }) {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  
  const appName = formData.get("appName");
  const appDescription = formData.get("appDescription");
  const emailNotifications = formData.get("emailNotifications") === "on";

  await db.settings.upsert({
    where: {
      shop: session.shop,
    },
    update: {
      appName,
      appDescription,
      emailNotifications,
    },
    create: {
      shop: session.shop,
      appName,
      appDescription,
      emailNotifications,
    },
  });

  return { success: true };
}

export default function SettingsPage() {
  const shopify = useAppBridge();
  const { settings } = useLoaderData();
  const fetcher = useFetcher();
  
  const [appName, setAppName] = useState(settings?.appName || "");
  const [appDescription, setAppDescription] = useState(settings?.appDescription || "");
  const [emailNotifications, setEmailNotifications] = useState(settings?.emailNotifications || false);

  useEffect(() => {
    if (fetcher.data?.success) {
      shopify.toast.show("Settings saved successfully");
    }
  }, [fetcher.data, shopify]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("appName", appName);
    formData.append("appDescription", appDescription);
    if (emailNotifications) {
      formData.append("emailNotifications", "on");
    }
    fetcher.submit(formData, { method: "POST" });
  };

  const isLoading = fetcher.state === "submitting";

  return (
    <s-page heading="Settings">
      <fetcher.Form method="POST" onSubmit={handleSubmit}>
        <s-button 
          slot="primary-action"
          style={{ marginBottom: "1rem" }} 
          type="submit"
          {...(isLoading ? { loading: true } : {})}
        >
          Save Settings
        </s-button>

        <div style={{ marginBottom: "1rem", marginTop: "1rem" }}>
          <s-section heading="App Configuration">
            <s-paragraph>
              Configure your wishlist app&apos;s basic information and settings.
            </s-paragraph>
            
            <s-stack direction="block" gap="base">
              <s-box>
                <s-stack direction="block" gap="tight">
                  <label htmlFor="app-name">
                    <s-text variant="strong">App Name</s-text>
                  </label>
                  <input
                    type="text"
                    id="app-name"
                    name="appName"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="Enter your app name"
                    style={{
                      padding: "8px 12px",
                      borderRadius: "4px",
                      border: "1px solid #c9cccf",
                      fontSize: "14px",
                      fontFamily: "inherit",
                      width: "100%",
                      maxWidth: "400px",
                    }}
                  />
                  <s-text size="small" color="subdued">
                    This name will be displayed in your app dashboard
                  </s-text>
                </s-stack>
              </s-box>

              <s-box>
                <s-stack direction="block" gap="tight">
                  <label htmlFor="app-description">
                    <s-text variant="strong">App Description</s-text>
                  </label>
                  <textarea
                    id="app-description"
                    name="appDescription"
                    value={appDescription}
                    onChange={(e) => setAppDescription(e.target.value)}
                    placeholder="Enter your app description"
                    rows="3"
                    style={{
                      padding: "8px 12px",
                      borderRadius: "4px",
                      border: "1px solid #c9cccf",
                      fontSize: "14px",
                      fontFamily: "inherit",
                      resize: "vertical",
                      width: "100%",
                      maxWidth: "600px",
                    }}
                  />
                  <s-text size="small" color="subdued">
                    A brief description of your wishlist app
                  </s-text>
                </s-stack>
              </s-box>
            </s-stack>
          </s-section>
        </div>

        <div style={{ marginBottom: "1rem", marginTop: "1rem" }}>
          <s-section heading="Notification Settings">
            <s-paragraph>
              Configure how you want to receive notifications about wishlist activities.
            </s-paragraph>
            
            <s-box>
              <s-stack direction="inline" gap="base" alignment="center">
                <input
                  type="checkbox"
                  id="email-notifications"
                  name="emailNotifications"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  style={{ cursor: "pointer" }}
                />
                <label htmlFor="email-notifications" style={{ cursor: "pointer" }} aria-label="Email Notifications">
                  <s-stack direction="block" gap="tight">
                    <s-text variant="strong">Email Notifications</s-text>
                    <s-text size="small" color="subdued">
                      Receive email updates when customers add items to their wishlists
                    </s-text>
                  </s-stack>
                </label>
              </s-stack>
            </s-box>
          </s-section>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <s-section slot="aside" heading="Current Settings">
            <s-box
              padding="base"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
            >
              <s-stack direction="block" gap="tight">
                <s-text variant="strong">App Name:</s-text>
                <s-text>{appName || "Not set"}</s-text>
                
                <s-divider />
                
                <s-text variant="strong">Email Notifications:</s-text>
                <s-text>{emailNotifications ? "Enabled" : "Disabled"}</s-text>
              </s-stack>
            </s-box>
          </s-section>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <s-section slot="aside" heading="Help & Resources">
            <s-unordered-list>
              <s-list-item>
                <s-link
                  href="https://shopify.dev/docs/apps/design-guidelines"
                  target="_blank"
                >
                  App design guidelines
                </s-link>
              </s-list-item>
              <s-list-item>
                <s-link
                  href="https://shopify.dev/docs/apps/best-practices"
                  target="_blank"
                >
                  Best practices
                </s-link>
              </s-list-item>
            </s-unordered-list>
          </s-section>
        </div>
      </fetcher.Form>
    </s-page>
  );
}
