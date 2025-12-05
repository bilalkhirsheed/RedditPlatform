import { useState, useEffect } from "react";
import { Cookie, X, Settings, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const CookieConsent = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState({
    essential: true, // Always true, cannot be disabled
    analytics: false,
    functional: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem("cookieConsent");
    if (!consent) {
      setShowBanner(true);
    } else {
      const savedPreferences = JSON.parse(consent);
      setPreferences(savedPreferences);
    }

    // Listen for preference panel trigger
    const handleShowPreferences = () => {
      setShowPreferences(true);
      setShowBanner(true);
    };
    
    // Listen for banner show trigger (for testing/demo)
    const handleShowBanner = () => {
      setShowBanner(true);
      setShowPreferences(false);
    };
    
    window.addEventListener("showCookiePreferences", handleShowPreferences);
    window.addEventListener("showCookieBanner", handleShowBanner);
    return () => {
      window.removeEventListener("showCookiePreferences", handleShowPreferences);
      window.removeEventListener("showCookieBanner", handleShowBanner);
    };
  }, []);

  const handleAcceptAll = () => {
    const allAccepted = {
      essential: true,
      analytics: true,
      functional: true,
      marketing: true,
    };
    setPreferences(allAccepted);
    localStorage.setItem("cookieConsent", JSON.stringify(allAccepted));
    setShowBanner(false);
    setShowPreferences(false);
  };

  const handleRejectAll = () => {
    const onlyEssential = {
      essential: true,
      analytics: false,
      functional: false,
      marketing: false,
    };
    setPreferences(onlyEssential);
    localStorage.setItem("cookieConsent", JSON.stringify(onlyEssential));
    setShowBanner(false);
    setShowPreferences(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem("cookieConsent", JSON.stringify(preferences));
    setShowBanner(false);
    setShowPreferences(false);
  };

  const togglePreference = (key) => {
    if (key === "essential") return; // Essential cookies cannot be disabled
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[10000] p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl p-6">
          {!showPreferences ? (
            // Simple Banner View
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Cookie className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-2">We Use Cookies</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We use cookies to enhance your browsing experience, analyze site traffic, and personalize content. By clicking "Accept All", you consent to our use of cookies. You can manage your preferences at any time.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href="/cookie-policy"
                    className="text-xs text-primary hover:underline"
                  >
                    Learn more
                  </a>
                  <span className="text-muted-foreground">•</span>
                  <button
                    onClick={() => setShowPreferences(true)}
                    className="text-xs text-primary hover:underline"
                  >
                    Customize preferences
                  </button>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRejectAll}
                  className="w-full md:w-auto"
                >
                  Reject All
                </Button>
                <Button
                  size="sm"
                  onClick={handleAcceptAll}
                  className="w-full md:w-auto"
                >
                  Accept All
                </Button>
              </div>
            </div>
          ) : (
            // Preferences Panel View
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Settings className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-bold text-foreground">Cookie Preferences</h3>
                </div>
                <button
                  onClick={() => {
                    setShowPreferences(false);
                    if (localStorage.getItem("cookieConsent")) {
                      setShowBanner(false);
                    }
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 mb-6">
                {/* Essential Cookies */}
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-foreground">Essential Cookies</h4>
                        <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded">Always Active</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        These cookies are necessary for the website to function and cannot be switched off. They are usually set in response to actions made by you.
                      </p>
                    </div>
                    <div className="ml-4">
                      <div className="w-12 h-6 bg-primary rounded-full flex items-center justify-end px-1 cursor-not-allowed opacity-50">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Analytics Cookies */}
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground mb-2">Analytics Cookies</h4>
                      <p className="text-sm text-muted-foreground">
                        These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.
                      </p>
                    </div>
                    <button
                      onClick={() => togglePreference("analytics")}
                      className={`ml-4 w-12 h-6 rounded-full flex items-center transition-colors ${
                        preferences.analytics ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 bg-white rounded-full transition-transform ${
                          preferences.analytics ? "translate-x-6" : "translate-x-1"
                        }`}
                      ></div>
                    </button>
                  </div>
                </div>

                {/* Functional Cookies */}
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground mb-2">Functional Cookies</h4>
                      <p className="text-sm text-muted-foreground">
                        These cookies enable enhanced functionality and personalization, such as remembering your preferences.
                      </p>
                    </div>
                    <button
                      onClick={() => togglePreference("functional")}
                      className={`ml-4 w-12 h-6 rounded-full flex items-center transition-colors ${
                        preferences.functional ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 bg-white rounded-full transition-transform ${
                          preferences.functional ? "translate-x-6" : "translate-x-1"
                        }`}
                      ></div>
                    </button>
                  </div>
                </div>

                {/* Marketing Cookies */}
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground mb-2">Marketing Cookies</h4>
                      <p className="text-sm text-muted-foreground">
                        These cookies are used to deliver relevant advertisements and track campaign effectiveness.
                      </p>
                    </div>
                    <button
                      onClick={() => togglePreference("marketing")}
                      className={`ml-4 w-12 h-6 rounded-full flex items-center transition-colors ${
                        preferences.marketing ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 bg-white rounded-full transition-transform ${
                          preferences.marketing ? "translate-x-6" : "translate-x-1"
                        }`}
                      ></div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 justify-end pt-4 border-t border-border">
                <Button
                  variant="outline"
                  onClick={handleRejectAll}
                >
                  Reject All
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const allAccepted = {
                      essential: true,
                      analytics: true,
                      functional: true,
                      marketing: true,
                    };
                    setPreferences(allAccepted);
                  }}
                >
                  Accept All
                </Button>
                <Button
                  onClick={handleSavePreferences}
                >
                  Save Preferences
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;

