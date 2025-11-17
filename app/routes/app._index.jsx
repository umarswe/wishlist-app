import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  
  // Get all wishlist items for this shop
  const wishlists = await db.wishlist.findMany({
    where: {
      shop: session.shop,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Get settings for this shop
  const settings = await db.settings.findFirst({
    where: {
      shop: session.shop,
    },
  });

  return { wishlists, settings };
};

export default function Dashboard() {
  const { wishlists, settings } = useLoaderData();

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <s-page heading="Wishlist Dashboard">
      <s-section heading="Overview">
        <s-stack direction="block" gap="base">
          <s-stack direction="inline" gap="base">
            <s-box
              padding="base"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
              style={{ flex: 1 }}
            >
              <s-stack direction="block" gap="tight">
                <s-text variant="strong" size="large">
                  {wishlists.length}
                </s-text>
                <s-text>Total Wishlist Items</s-text>
              </s-stack>
            </s-box>
            <s-box
              padding="base"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
              style={{ flex: 1 }}
            >
              <s-stack direction="block" gap="tight">
                <s-text variant="strong" size="large">
                  {settings?.appName || "Wishlist App"}
                </s-text>
                <s-text>App Name</s-text>
              </s-stack>
            </s-box>
          </s-stack>
        </s-stack>
      </s-section>

      <s-section heading="Recent Wishlist Items">
        {wishlists.length === 0 ? (
          <s-box
            padding="large"
            borderWidth="base"
            borderRadius="base"
            background="subdued"
          >
            <s-stack direction="block" gap="base" alignment="center">
              <s-text variant="strong" size="large">
                No wishlist items yet
              </s-text>
              <s-text>
                When customers add products to their wishlist, they will appear
                here.
              </s-text>
            </s-stack>
          </s-box>
        ) : (
          <s-box
            padding="none"
            borderWidth="base"
            borderRadius="base"
            style={{ overflow: "hidden" }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "14px",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#f6f6f7", borderBottom: "1px solid #e1e3e5" }}>
                  <th style={{ padding: "12px", textAlign: "left", fontWeight: 600 }}>
                    Customer
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", fontWeight: 600 }}>
                    Product
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", fontWeight: 600 }}>
                    Date Added
                  </th>
                </tr>
              </thead>
              <tbody>
                {wishlists.map((item, index) => (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: index < wishlists.length - 1 ? "1px solid #e1e3e5" : "none",
                    }}
                  >
                    <td style={{ padding: "12px" }}>
                      <s-stack direction="block" gap="tight">
                        <s-text variant="strong">
                          {item.customerName || "Guest"}
                        </s-text>
                        {item.customerEmail && (
                          <s-text size="small" color="subdued">
                            {item.customerEmail}
                          </s-text>
                        )}
                      </s-stack>
                    </td>
                    <td style={{ padding: "12px" }}>
                      <s-stack direction="inline" gap="base" alignment="center">
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          {item.productImage && (
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                style={{
                                  width: "40px",
                                  height: "40px",
                                  objectFit: "cover",
                                  borderRadius: "4px",
                                }}
                              />
                          )}
                          <s-text>{item.productName}</s-text>
                        </div>
                      </s-stack>
                    </td>
                    <td style={{ padding: "12px" }}>
                      <s-text>{formatDate(item.createdAt)}</s-text>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </s-box>
        )}
      </s-section>

      <s-section slot="aside" heading="Quick Info">
        <s-stack direction="block" gap="base">
          <s-box
            padding="base"
            borderWidth="base"
            borderRadius="base"
            background="subdued"
          >
            <s-stack direction="block" gap="tight">
              <s-text variant="strong">Total Items</s-text>
              <s-text size="large">{wishlists.length}</s-text>
            </s-stack>
          </s-box>
          
          <s-box
            padding="base"
            borderWidth="base"
            borderRadius="base"
            background="subdued"
          >
            <s-stack direction="block" gap="tight">
              <s-text variant="strong">Email Notifications</s-text>
              <s-text>
                {settings?.emailNotifications ? "Enabled" : "Disabled"}
              </s-text>
            </s-stack>
          </s-box>
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Quick Actions">
        <s-stack direction="block" gap="base">
          <s-link href="/app/settings">
            <s-button variant="tertiary" style={{ width: "100%" }}>
              Configure Settings
            </s-button>
          </s-link>
        </s-stack>
      </s-section>
    </s-page>
  );
}
