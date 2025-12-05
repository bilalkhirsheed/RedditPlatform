import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Shield, Calendar, Lock, Eye, Database } from "lucide-react";

const PrivacyPolicy = () => {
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
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">Privacy Policy</h1>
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
              At TravelRecs, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our travel recommendation platform.
            </p>
          </div>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Database className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">1. Information We Collect</h2>
              </div>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">1.1 Information You Provide</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li><strong>Account Information:</strong> Name, email address, and password when you create an account</li>
                <li><strong>Newsletter Subscriptions:</strong> Email address when you subscribe to our newsletter</li>
                <li><strong>Contact Information:</strong> Information you provide when contacting us</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">1.2 Automatically Collected Information</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li><strong>Usage Data:</strong> Pages visited, time spent, clicks, and navigation patterns</li>
                <li><strong>Device Information:</strong> Browser type, device type, operating system, and IP address</li>
                <li><strong>Cookies and Tracking:</strong> See our <a href="/cookie-policy" className="text-primary hover:underline">Cookie Policy</a> for details</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">1.3 Reddit Data</h3>
              <p className="text-muted-foreground leading-relaxed">
                We aggregate publicly available travel discussions from Reddit communities. This data is collected in accordance with Reddit's Terms of Service and API Terms. We do not collect personal information from Reddit users.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Eye className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">2. How We Use Your Information</h2>
              </div>
              
              <p className="text-muted-foreground leading-relaxed mb-4">We use the information we collect to:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Provide, maintain, and improve our Service</li>
                <li>Personalize your experience and deliver relevant content</li>
                <li>Send you newsletters and updates (with your consent)</li>
                <li>Respond to your inquiries and provide customer support</li>
                <li>Analyze usage patterns to improve our platform</li>
                <li>Detect, prevent, and address technical issues and security threats</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">3. How We Share Your Information</h2>
              </div>
              
              <p className="text-muted-foreground leading-relaxed mb-4">We do not sell your personal information. We may share your information only in the following circumstances:</p>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.1 Service Providers</h3>
              <p className="text-muted-foreground leading-relaxed">
                We may share information with third-party service providers who perform services on our behalf, such as hosting, analytics, email delivery, and customer support.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.2 Legal Requirements</h3>
              <p className="text-muted-foreground leading-relaxed">
                We may disclose your information if required by law or in response to valid requests by public authorities.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.3 Business Transfers</h3>
              <p className="text-muted-foreground leading-relaxed">
                In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">4. Data Security</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We implement appropriate technical and organizational security measures to protect your personal information. However, no method of transmission over the Internet or electronic storage is 100% secure.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We use encryption, secure servers, and access controls to safeguard your data. For security concerns, please see our <a href="/.well-known/security.txt" className="text-primary hover:underline">security.txt</a> file.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">5. Your Rights</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">Depending on your location, you may have the following rights:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li><strong>Access:</strong> Request access to your personal information</li>
                <li><strong>Correction:</strong> Request correction of inaccurate data</li>
                <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                <li><strong>Portability:</strong> Request transfer of your data</li>
                <li><strong>Objection:</strong> Object to processing of your personal information</li>
                <li><strong>Withdraw Consent:</strong> Withdraw consent for data processing</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                To exercise these rights, please contact us at <a href="mailto:privacy@travelrecs.com" className="text-primary hover:underline">privacy@travelrecs.com</a>
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">6. Cookies and Tracking Technologies</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We use cookies and similar tracking technologies to track activity on our Service and hold certain information. For detailed information about our use of cookies, please see our <a href="/cookie-policy" className="text-primary hover:underline">Cookie Policy</a>.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">7. Children's Privacy</h2>
              <p className="text-muted-foreground leading-relaxed">
                Our Service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided us with personal information, please contact us.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">8. International Data Transfers</h2>
              <p className="text-muted-foreground leading-relaxed">
                Your information may be transferred to and maintained on computers located outside of your state, province, country, or other governmental jurisdiction where data protection laws may differ. By using our Service, you consent to the transfer of your information to our facilities and those third parties with whom we share it as described in this policy.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">9. Changes to This Privacy Policy</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. You are advised to review this Privacy Policy periodically for any changes.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">10. Contact Us</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If you have any questions about this Privacy Policy, please contact us:
              </p>
              <div className="bg-muted/50 border border-border rounded-lg p-4">
                <p className="text-muted-foreground">
                  <strong>Email:</strong> <a href="mailto:privacy@travelrecs.com" className="text-primary hover:underline">privacy@travelrecs.com</a><br />
                  <strong>Data Protection Officer:</strong> <a href="mailto:dpo@travelrecs.com" className="text-primary hover:underline">dpo@travelrecs.com</a><br />
                  <strong>Website:</strong> <a href="/" className="text-primary hover:underline">travelrecs.com</a>
                </p>
              </div>
            </section>
          </div>

          {/* GDPR Notice */}
          <div className="mt-12 pt-8 border-t border-border bg-card rounded-xl p-6">
            <p className="text-sm text-muted-foreground text-center">
              For information about your rights under GDPR, please see our <a href="/gdpr" className="text-primary hover:underline">GDPR Compliance Statement</a>.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
