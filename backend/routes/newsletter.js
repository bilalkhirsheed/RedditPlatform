import express from "express";
import Subscription from "../models/Subscription.js";
import User from "../models/User.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// @route   POST /api/newsletter/subscribe
// @desc    Subscribe to newsletter
// @access  Private
router.post("/subscribe", authenticate, async (req, res) => {
  try {
    const { email } = req.body;
    const userId = req.user._id;

    // Validation
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    // Check if email matches logged-in user's email
    if (email.toLowerCase() !== req.user.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: "Email must match your account email",
      });
    }

    // Check if user already has a subscription
    let subscription = await Subscription.findOne({ userId });

    if (subscription) {
      // Update existing subscription
      subscription.email = email;
      subscription.subscribed = true;
      subscription.unsubscribeReason = null;
      await subscription.save();
    } else {
      // Create new subscription
      subscription = new Subscription({
        userId,
        email,
        subscribed: true,
      });
      await subscription.save();
    }

    // Update user's subscription field
    await User.findByIdAndUpdate(userId, { subscription: true });

    res.json({
      success: true,
      message: "Successfully subscribed to newsletter",
      data: {
        subscription: {
          email: subscription.email,
          subscribed: subscription.subscribed,
        },
      },
    });
  } catch (error) {
    console.error("Subscribe error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during subscription",
      error: error.message,
    });
  }
});

// @route   POST /api/newsletter/unsubscribe
// @desc    Unsubscribe from newsletter
// @access  Private
router.post("/unsubscribe", authenticate, async (req, res) => {
  try {
    const { reason } = req.body;
    const userId = req.user._id;

    // Find subscription
    const subscription = await Subscription.findOne({ userId });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "No active subscription found",
      });
    }

    // Update subscription
    subscription.subscribed = false;
    subscription.unsubscribeReason = reason || "No reason provided";
    await subscription.save();

    // Update user's subscription field
    await User.findByIdAndUpdate(userId, { subscription: false });

    res.json({
      success: true,
      message: "Successfully unsubscribed from newsletter",
      data: {
        subscription: {
          email: subscription.email,
          subscribed: subscription.subscribed,
        },
      },
    });
  } catch (error) {
    console.error("Unsubscribe error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during unsubscription",
      error: error.message,
    });
  }
});

// @route   GET /api/newsletter/status
// @desc    Get subscription status
// @access  Private
router.get("/status", authenticate, async (req, res) => {
  try {
    const userId = req.user._id;

    const subscription = await Subscription.findOne({ userId });

    if (!subscription) {
      return res.json({
        success: true,
        data: {
          subscribed: false,
          email: req.user.email,
        },
      });
    }

    res.json({
      success: true,
      data: {
        subscribed: subscription.subscribed,
        email: subscription.email,
      },
    });
  } catch (error) {
    console.error("Get status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

export default router;





