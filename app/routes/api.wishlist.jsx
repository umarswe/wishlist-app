import db from "../db.server";

export async function loader() {
  return {
    ok: true,
    message: "Wishlist API is working",
  };
}

export async function action({ request }) {
  const method = request.method;

  if (method === "POST") {
    try {
      const body = await request.json();
      const { shop, customerName, customerEmail, customerId, productName, productId, productImage } = body;

      // Validate required fields
      if (!shop || !productName || !productId) {
        return Response.json(
          { 
            success: false, 
            message: "Missing required fields: shop, productName, or productId" 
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
          productName,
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
          message: "Failed to add product to wishlist" 
        },
        { status: 500 }
      );
    }
  }

  if (method === "DELETE") {
    try {
      const body = await request.json();
      const { shop, productId, customerId } = body;

      if (!shop || !productId) {
        return Response.json(
          { 
            success: false, 
            message: "Missing required fields: shop or productId" 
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
          message: "Failed to remove product from wishlist" 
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
