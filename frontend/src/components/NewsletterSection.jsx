import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { API_ENDPOINTS } from "@/config/api";
import { toast as showToast } from "@/hooks/use-toast";
import UnsubscribeDialog from "./UnsubscribeDialog";
import newsletterBg from "@/assets/newsletter-background.jpg";

const NewsletterSection = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, token } = useAuth();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [showUnsubscribeDialog, setShowUnsubscribeDialog] = useState(false);

  // Load subscription status and set email
  useEffect(() => {
    if (isAuthenticated && user) {
      setEmail(user.email || "");
      checkSubscriptionStatus();
    } else {
      setIsCheckingStatus(false);
    }
  }, [isAuthenticated, user]);

  const checkSubscriptionStatus = async () => {
    if (!token) {
      setIsCheckingStatus(false);
      return;
    }

    try {
      const response = await fetch(API_ENDPOINTS.NEWSLETTER.STATUS, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setIsSubscribed(data.data.subscribed);
          if (data.data.email) {
            setEmail(data.data.email);
          }
        }
      }
    } catch (error) {
      console.error("Error checking subscription status:", error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleSubscribe = async () => {
    // Check if user is logged in
    if (!isAuthenticated) {
      showToast({
        title: "Login Required",
        description: "Please login to subscribe to our newsletter.",
        variant: "destructive",
      });
      setTimeout(() => {
        navigate("/login");
      }, 1500);
      return;
    }

    // Check if email is provided
    if (!email.trim()) {
      showToast({
        title: "Email Required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }

    // Check if email matches logged-in user's email
    if (email.toLowerCase() !== user.email.toLowerCase()) {
      showToast({
        title: "Email Mismatch",
        description: "Email must match your account email. Please use your registered email address.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(API_ENDPOINTS.NEWSLETTER.SUBSCRIBE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSubscribed(true);
        showToast({
          title: "Successfully Subscribed!",
          description: "You will now receive our newsletter updates.",
        });
      } else {
        showToast({
          title: "Subscription Failed",
          description: data.message || "Failed to subscribe. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Subscribe error:", error);
      showToast({
        title: "Error",
        description: "Network error. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsubscribeClick = () => {
    if (!isAuthenticated) {
      showToast({
        title: "Login Required",
        description: "Please login to manage your subscription.",
        variant: "destructive",
      });
      return;
    }
    setShowUnsubscribeDialog(true);
  };

  const handleUnsubscribe = async (reason) => {
    setIsLoading(true);

    try {
      const response = await fetch(API_ENDPOINTS.NEWSLETTER.UNSUBSCRIBE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSubscribed(false);
        setShowUnsubscribeDialog(false);
        showToast({
          title: "Unsubscribed",
          description: "You have been unsubscribed from our newsletter.",
        });
      } else {
        showToast({
          title: "Unsubscribe Failed",
          description: data.message || "Failed to unsubscribe. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Unsubscribe error:", error);
      showToast({
        title: "Error",
        description: "Network error. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <section className="relative py-12 sm:py-16 md:py-20 lg:py-28 overflow-hidden">
        {/* Background Image with Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${newsletterBg})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/90 to-secondary/70" />
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-[500px] mx-auto text-center">
            <Mail className="h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 text-primary mx-auto mb-4 sm:mb-6" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-white tracking-tight mb-3 sm:mb-4 px-2">
              {isSubscribed ? "Stay Connected" : "Join Our Newsletter"}
            </h2>
            <p className="mt-1.5 text-gray-50 text-xs sm:text-sm mb-6 sm:mb-8 px-2">
              {isSubscribed
                ? "You're subscribed! We'll keep you updated with the latest travel insights."
                : "Stay updated with the latest Reddit travel trends and insights. Get weekly recommendations delivered to your inbox."}
            </p>

            {!isAuthenticated && (
              <div className="mb-6 bg-yellow-50/90 border border-yellow-200 rounded-lg p-4 text-left">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">
                      Login Required
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      Please login to subscribe to our newsletter and receive updates.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {isCheckingStatus ? (
              <div className="text-white/70 text-sm">Loading...</div>
            ) : isSubscribed ? (
              <div className="space-y-4">
                <div className="bg-green-50/90 border border-green-200 rounded-lg p-4">
                  <p className="text-sm text-green-800">
                    ✓ You're subscribed with: <strong>{email}</strong>
                  </p>
                </div>
                <Button
                  onClick={handleUnsubscribeClick}
                  disabled={isLoading}
                  className="h-11 sm:h-12 px-6 bg-white text-secondary hover:bg-gray-100 font-semibold rounded-lg text-sm sm:text-base w-full sm:w-auto"
                >
                  {isLoading ? "Processing..." : "Unsubscribe"}
                </Button>
              </div>
            ) : (
              <div className="relative max-w-xl mx-auto px-2">
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-0 sm:relative">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!isAuthenticated || isLoading}
                    className="h-11 sm:h-12 bg-background border-0 text-foreground text-sm sm:text-base flex-1 sm:pr-28 md:pr-32"
                  />

                  <Button
                    onClick={handleSubscribe}
                    disabled={!isAuthenticated || isLoading || !email.trim()}
                    className="h-11 sm:h-10 sm:absolute sm:right-1 sm:top-1/2 sm:-translate-y-1/2 px-4 sm:px-6 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-lg text-sm sm:text-base w-full sm:w-auto shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "Subscribing..." : "Sign Up"}
                  </Button>
                </div>
                {isAuthenticated && email && email.toLowerCase() !== user?.email?.toLowerCase() && (
                  <div className="mt-2 bg-yellow-50/90 border border-yellow-200 rounded-lg p-3 text-left">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-yellow-800">
                        Email must match your account email ({user?.email})
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <p className="text-xs sm:text-sm text-white/70 mt-4 px-2">
              No spam, unsubscribe anytime. We respect your privacy.
            </p>
          </div>
        </div>
      </section>

      <UnsubscribeDialog
        open={showUnsubscribeDialog}
        onOpenChange={setShowUnsubscribeDialog}
        onUnsubscribe={handleUnsubscribe}
        isLoading={isLoading}
      />
    </>
  );
};

export default NewsletterSection;
