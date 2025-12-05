import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ShieldCheck, Calendar, FileCheck, UserCheck } from "lucide-react";

const GDPR = () => {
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
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">GDPR Compliance Statement</h1>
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
          <div className="bg-primary/10 border-l-4 border-primary p-6 rounded-lg mb-8 shadow-sm">
            <p className="text-muted-foreground leading-relaxed">
              TravelRecs is committed to compliance with the General Data Protection Regulation (GDPR) (EU) 2016/679. This statement outlines how we protect the personal data of individuals located in the European Economic Area (EEA).
            </p>
          </div>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <UserCheck className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">1. Your Rights Under GDPR</h2>
              </div>
              
              <p className="text-muted-foreground leading-relaxed mb-4">
                As a data subject under GDPR, you have the following rights:
              </p>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2">Right of Access</h3>
                  <p className="text-sm text-muted-foreground">
                    You have the right to obtain confirmation as to whether your personal data is being processed and access to that data.
                  </p>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2">Right to Rectification</h3>
                  <p className="text-sm text-muted-foreground">
                    You have the right to have inaccurate personal data corrected and incomplete data completed.
                  </p>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2">Right to Erasure</h3>
                  <p className="text-sm text-muted-foreground">
                    You have the right to request deletion of your personal data under certain circumstances.
                  </p>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2">Right to Restrict Processing</h3>
                  <p className="text-sm text-muted-foreground">
                    You have the right to restrict the processing of your personal data in certain situations.
                  </p>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2">Right to Data Portability</h3>
                  <p className="text-sm text-muted-foreground">
                    You have the right to receive your personal data in a structured, commonly used format.
                  </p>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-2">Right to Object</h3>
                  <p className="text-sm text-muted-foreground">
                    You have the right to object to processing of your personal data for direct marketing purposes.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">2. Legal Basis for Processing</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We process your personal data based on the following legal grounds:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li><strong>Consent:</strong> When you provide explicit consent for specific processing activities</li>
                <li><strong>Contractual Necessity:</strong> To fulfill our contractual obligations to you</li>
                <li><strong>Legal Obligation:</strong> To comply with applicable laws and regulations</li>
                <li><strong>Legitimate Interests:</strong> For our legitimate business interests, such as improving our services</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">3. Data Processing Activities</h2>
              
              <div className="bg-card border border-border rounded-lg p-6 mb-4">
                <h3 className="text-xl font-semibold text-foreground mb-3">3.1 Data We Collect</h3>
                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                  <li>Account information (name, email, password)</li>
                  <li>Usage data and analytics</li>
                  <li>Newsletter subscription information</li>
                  <li>Communication data when you contact us</li>
                </ul>
              </div>

              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-xl font-semibold text-foreground mb-3">3.2 How We Use Your Data</h3>
                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                  <li>To provide and maintain our Service</li>
                  <li>To send you newsletters (with consent)</li>
                  <li>To respond to your inquiries</li>
                  <li>To improve our platform and user experience</li>
                  <li>To comply with legal obligations</li>
                </ul>
              </div>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">4. Data Retention</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We retain your personal data only for as long as necessary to fulfill the purposes outlined in our Privacy Policy, unless a longer retention period is required or permitted by law.
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li><strong>Account Data:</strong> Retained while your account is active</li>
                <li><strong>Newsletter Data:</strong> Retained until you unsubscribe</li>
                <li><strong>Analytics Data:</strong> Retained for up to 26 months</li>
                <li><strong>Legal Requirements:</strong> May be retained longer if required by law</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">5. Data Security</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We implement appropriate technical and organizational measures to protect your personal data, including:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Encryption of data in transit and at rest</li>
                <li>Regular security assessments and updates</li>
                <li>Access controls and authentication</li>
                <li>Employee training on data protection</li>
                <li>Incident response procedures</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">6. International Data Transfers</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Your personal data may be transferred to and processed in countries outside the EEA. When we transfer data outside the EEA, we ensure appropriate safeguards are in place, such as:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Standard Contractual Clauses approved by the European Commission</li>
                <li>Adequacy decisions by the European Commission</li>
                <li>Other legally recognized transfer mechanisms</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <FileCheck className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">7. Exercising Your Rights</h2>
              </div>
              
              <p className="text-muted-foreground leading-relaxed mb-4">
                To exercise any of your GDPR rights, please contact us using the information below. We will respond to your request within one month.
              </p>
              
              <div className="bg-muted/50 border border-border rounded-lg p-6">
                <h3 className="text-xl font-semibold text-foreground mb-3">Contact Information</h3>
                <p className="text-muted-foreground mb-2">
                  <strong>Data Protection Officer:</strong><br />
                  Email: <a href="mailto:dpo@travelrecs.com" className="text-primary hover:underline">dpo@travelrecs.com</a>
                </p>
                <p className="text-muted-foreground mb-2">
                  <strong>General Privacy Inquiries:</strong><br />
                  Email: <a href="mailto:privacy@travelrecs.com" className="text-primary hover:underline">privacy@travelrecs.com</a>
                </p>
                <p className="text-muted-foreground">
                  <strong>Postal Address:</strong><br />
                  TravelRecs Data Protection Office<br />
                  [Your Address Here]<br />
                  [City, Country, Postal Code]
                </p>
              </div>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">8. Right to Lodge a Complaint</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If you believe we have not addressed your concerns adequately, you have the right to lodge a complaint with your local data protection authority (DPA). For a list of DPAs, visit: <a href="https://edpb.europa.eu/about-edpb/board/members_en" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">European Data Protection Board</a>
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">9. Updates to This Statement</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update this GDPR Compliance Statement from time to time to reflect changes in our practices or legal requirements. We will notify you of any material changes by posting the updated statement on this page.
              </p>
            </section>
          </div>

          {/* Related Links */}
          <div className="mt-12 pt-8 border-t border-border bg-card rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Related Documents</h3>
            <div className="flex flex-wrap gap-4">
              <a href="/privacy-policy" className="text-primary hover:underline text-sm">Privacy Policy</a>
              <a href="/cookie-policy" className="text-primary hover:underline text-sm">Cookie Policy</a>
              <a href="/terms-of-service" className="text-primary hover:underline text-sm">Terms of Service</a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default GDPR;
