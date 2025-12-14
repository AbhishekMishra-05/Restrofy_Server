// routes/notificationRoutes.js
import express from "express";
import admin from "../config/firebaseAdmin.js";

const router = express.Router();

/**
 * ✅ Send Order Notification to Merchant (supports multiple devices)
 */
router.post("/sendOrderNotification", async (req, res) => {
  try {
    const { restaurantId, orderId, total } = req.body;

    if (!restaurantId || !orderId) {
      return res.status(400).json({ error: "Missing restaurantId or orderId" });
    }

    // 🔹 Fetch restaurant document from Firestore
    const restaurantRef = admin.firestore().collection("restaurants").doc(restaurantId);
    const docSnap = await restaurantRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    const data = docSnap.data();
    const tokens = data.fcmTokens || [];

    if (!tokens.length) {
      return res.status(400).json({ error: "No FCM tokens found for this restaurant" });
    }

    // 🔹 Notification payload
    const message = {
      notification: {
        title: "🍽️ New Order Received!",
        body: `Order #${orderId} - Total ₹${total}`,
      },
      data: {
        orderId: String(orderId),
        type: "new_order",
      },
    };

    // ✅ Send to all devices using sendEachForMulticast
    const response = await admin.messaging().sendEachForMulticast({
      tokens,
      ...message,
    });

    console.log("✅ Notification results:", response);

    // 🔹 Handle invalid tokens (cleanup)
    const invalidTokens = [];
    response.responses.forEach((res, index) => {
      if (!res.success) {
        const errorCode = res.error?.code;
        if (
          errorCode === "messaging/invalid-registration-token" ||
          errorCode === "messaging/registration-token-not-registered"
        ) {
          invalidTokens.push(tokens[index]);
        }
      }
    });

    // 🔹 Remove invalid tokens from Firestore
    if (invalidTokens.length > 0) {
      const validTokens = tokens.filter((t) => !invalidTokens.includes(t));
      await restaurantRef.update({ fcmTokens: validTokens });
      console.log("🧹 Removed invalid tokens:", invalidTokens);
    }

    return res.json({
      success: true,
      sent: response.successCount,
      failed: response.failureCount,
      invalidTokens,
    });
  } catch (error) {
    console.error("❌ Error sending notification:", error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
