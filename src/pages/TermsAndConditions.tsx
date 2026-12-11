import { FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import content from '@/content/terms.json';

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-10">
            <FileText className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              {content.heading}
            </h1>
            <p className="text-muted-foreground text-lg">{content.intro}</p>
            {content.lastUpdated && (
              <p className="text-sm text-muted-foreground mt-2">Last updated: {content.lastUpdated}</p>
            )}
          </div>

          <div className="space-y-6">
            {content.sections.map((section) => (
              <Card key={section.title} className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl text-foreground">{section.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                    {section.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default TermsAndConditions;
