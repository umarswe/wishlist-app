import db from "../db.server";

// This route handles public requests from the storefront via app proxy
// URL pattern: /apps/wishlist (on storefront) -> proxied to this route

export async function loader({ request }) {
  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");
  const customerId = url.searchParams.get("customerId");

  if (!shop) {
    return Response.json(
      { 
        success: false, 
        message: "Missing shop parameter" 
      },
      { status: 400 }
    );
  }

  try {
    // Fetch wishlist items for this customer
    const wishlistItems = await db.wishlist.findMany({
      where: {
        shop,
        customerId: customerId || null,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return Response.json({
      success: true,
      items: wishlistItems,
      count: wishlistItems.length
    });
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    return Response.json(
      { 
        success: false, 
        message: "Failed to fetch wishlist items",
        error: error.message 
      },
      { status: 500 }
    );
  }
}

export async function action({ request }) {
  const method = request.method;

  // Parse the shop from the request
  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");

  if (!shop) {
    return Response.json(
      { 
        success: false, 
        message: "Missing shop parameter" 
      },
      { status: 400 }
    );
  }

  if (method === "POST") {
    try {
      const body = await request.json();
      const { customerName, customerEmail, customerId, productName, productId, productImage } = body;

      // Validate required fields
      if (!productId) {
        return Response.json(
          { 
            success: false, 
            message: "Missing required field: productId" 
          },
          { status: 400 }
        );
      }

      // Check if this item already exists in the wishlist
      const existing = await db.wishlist.findFirst({
        where: {
          shop,
          productId,
          customerId: customerId || null,
        },
      });

      if (existing) {
        return Response.json({
          success: false,
          message: "Product already in wishlist",
        });
      }

      // Add to wishlist
      const wishlistItem = await db.wishlist.create({
        data: {
          shop,
          customerName: customerName || null,
          customerEmail: customerEmail || null,
          customerId: customerId || null,
          productName: productName || `Product ${productId}`,
          productId,
          productImage: productImage || null,
        },
      });

      return Response.json({
        success: true,
        message: "Product added to wishlist",
        data: wishlistItem,
      });
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      return Response.json(
        { 
          success: false, 
          message: "Failed to add product to wishlist",
          error: error.message 
        },
        { status: 500 }
      );
    }
  }

  if (method === "DELETE") {
    try {
      const body = await request.json();
      const { productId, customerId } = body;

      if (!productId) {
        return Response.json(
          { 
            success: false, 
            message: "Missing required field: productId" 
          },
          { status: 400 }
        );
      }

      // Remove from wishlist
      await db.wishlist.deleteMany({
        where: {
          shop,
          productId,
          customerId: customerId || null,
        },
      });

      return Response.json({
        success: true,
        message: "Product removed from wishlist",
      });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      return Response.json(
        { 
          success: false, 
          message: "Failed to remove product from wishlist",
          error: error.message 
        },
        { status: 500 }
      );
    }
  }

  return Response.json(
    { message: "Method not allowed" },
    { status: 405 }
  );
}

