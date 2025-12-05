import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Cookie, Calendar, Settings } from "lucide-react";

const CookiePolicy = () => {
  const lastUpdated = "January 2024";

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
      <Header />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-primary/10 rounded-xl">
                <Cookie className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">Cookie Policy</h1>
            </div>
            <div className="h-1.5 w-32 bg-gradient-to-r from-primary to-primary/50 rounded-full mb-4"></div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Last Updated: {lastUpdated}</span>
            </div>
          </div>
        </div>
      </div>
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Introduction */}
          <div className="bg-card border border-border rounded-xl p-6 mb-8 shadow-sm">
            <p className="text-muted-foreground leading-relaxed">
              This Cookie Policy explains how TravelRecs uses cookies and similar tracking technologies on our website. By using our Service, you consent to the use of cookies in accordance with this policy.
            </p>
          </div>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">1. What Are Cookies?</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Cookies are small text files that are placed on your device when you visit a website. They are widely used to make websites work more efficiently and provide information to website owners.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Cookies can be "persistent" (remain on your device until deleted) or "session" cookies (deleted when you close your browser).
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">2. Types of Cookies We Use</h2>
              
              <div className="bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-lg p-6 mb-4">
                <h3 className="text-xl font-semibold text-foreground mb-3">2.1 Essential Cookies</h3>
                <p className="text-muted-foreground leading-relaxed mb-2">
                  These cookies are necessary for the website to function properly. They enable basic functions like page navigation and access to secure areas.
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Purpose:</strong> Authentication, security, site functionality<br />
                  <strong>Duration:</strong> Session or up to 1 year<br />
                  <strong>Can be disabled:</strong> No (required for site operation)
                </p>
              </div>

              <div className="bg-card border border-border rounded-lg p-6 mb-4">
                <h3 className="text-xl font-semibold text-foreground mb-3">2.2 Analytics Cookies</h3>
                <p className="text-muted-foreground leading-relaxed mb-2">
                  These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Purpose:</strong> Website analytics, performance monitoring<br />
                  <strong>Duration:</strong> Up to 2 years<br />
                  <strong>Can be disabled:</strong> Yes (via cookie preferences)
                </p>
              </div>

              <div className="bg-card border border-border rounded-lg p-6 mb-4">
                <h3 className="text-xl font-semibold text-foreground mb-3">2.3 Functional Cookies</h3>
                <p className="text-muted-foreground leading-relaxed mb-2">
                  These cookies enable enhanced functionality and personalization, such as remembering your preferences and settings.
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Purpose:</strong> User preferences, personalization<br />
                  <strong>Duration:</strong> Up to 1 year<br />
                  <strong>Can be disabled:</strong> Yes (via cookie preferences)
                </p>
              </div>

              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-xl font-semibold text-foreground mb-3">2.4 Marketing Cookies</h3>
                <p className="text-muted-foreground leading-relaxed mb-2">
                  These cookies are used to deliver relevant advertisements and track campaign effectiveness.
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Purpose:</strong> Advertising, marketing campaigns<br />
                  <strong>Duration:</strong> Up to 1 year<br />
                  <strong>Can be disabled:</strong> Yes (via cookie preferences)
                </p>
              </div>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Settings className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">3. Managing Cookies</h2>
              </div>
              
              <p className="text-muted-foreground leading-relaxed mb-4">
                You can control and manage cookies in several ways:
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.1 Browser Settings</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Most web browsers allow you to control cookies through their settings. You can:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Block all cookies</li>
                <li>Block third-party cookies</li>
                <li>Delete cookies when you close your browser</li>
                <li>Delete existing cookies</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                <strong>Note:</strong> Blocking essential cookies may impact website functionality.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">3.2 Cookie Consent Banner</h3>
              <p className="text-muted-foreground leading-relaxed">
                When you first visit our website, you'll see a cookie consent banner. You can customize your cookie preferences at any time by clicking the cookie settings link in the footer or by clearing your browser cookies and revisiting the site.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">4. Third-Party Cookies</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We may use third-party services that set cookies on your device. These include:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li><strong>Google Analytics:</strong> Website analytics and performance tracking</li>
                <li><strong>Advertising Networks:</strong> For delivering relevant advertisements</li>
                <li><strong>Social Media Platforms:</strong> For social sharing features</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                These third parties have their own privacy policies and cookie practices. We encourage you to review their policies.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">5. Do Not Track Signals</h2>
              <p className="text-muted-foreground leading-relaxed">
                Some browsers include a "Do Not Track" (DNT) feature that signals to websites you visit that you do not want to have your online activity tracked. Currently, there is no standard for how DNT signals should be interpreted. We do not currently respond to DNT browser signals.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">6. Updates to This Policy</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update this Cookie Policy from time to time to reflect changes in our practices or for other operational, legal, or regulatory reasons. We will notify you of any material changes by posting the new Cookie Policy on this page.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">7. Contact Us</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If you have questions about our use of cookies, please contact us:
              </p>
              <div className="bg-muted/50 border border-border rounded-lg p-4">
                <p className="text-muted-foreground">
                  <strong>Email:</strong> <a href="mailto:privacy@travelrecs.com" className="text-primary hover:underline">privacy@travelrecs.com</a><br />
                  <strong>Website:</strong> <a href="/" className="text-primary hover:underline">travelrecs.com</a>
                </p>
              </div>
            </section>
          </div>

          {/* Cookie Preferences Link */}
          <div className="mt-12 pt-8 border-t border-border bg-card rounded-xl p-6 text-center">
            <button
              onClick={() => {
                // Trigger cookie consent banner to show preferences
                const event = new CustomEvent('showCookiePreferences');
                window.dispatchEvent(event);
              }}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Manage Cookie Preferences
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CookiePolicy;
