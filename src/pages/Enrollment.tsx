import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, GraduationCap, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { submitToWeb3Forms } from '@/lib/web3forms';
import { logSubmissionToSheet } from '@/lib/sheetsLog';
import { submitRegistration } from '@/lib/students/api';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
const schoolHero = '/lovable-uploads/gallery-1.jpg'; // real ORC photo, not a stock image
import content from '@/content/enrollment.json';
import WorkshopRegistration from '@/components/WorkshopRegistration';
import { DOB_PATTERN, DOB_PLACEHOLDER, formatDob } from '@/lib/dob';

const Enrollment = () => {
  const [params] = useSearchParams();
  if (params.get('event') === 'workshop') return <WorkshopRegistration />;
  return <SchoolEnrollment />;
};

const SchoolEnrollment = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const isWorkshop = searchParams.get('event') === 'workshop';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!agreedToTerms) {
      toast({
        title: content.messages.errorTitle,
        description: 'Please agree to the Terms and Conditions before submitting.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const childFirstName = formData.get('childFirstName') as string;
      const childLastName = formData.get('childLastName') as string;
      const childName = `${childFirstName} ${childLastName}`;

      const fields = {
        'Child First Name': childFirstName,
        'Child Last Name': childLastName,
        'Child Date of Birth': (formData.get('childDob') as string) || 'N/A',
        'Parent/Guardian Name': formData.get('parentName') as string,
        'Parent Email': formData.get('parentEmail') as string,
        'Parent Phone': formData.get('parentPhone') as string,
        'Emergency Contact Name': (formData.get('emergencyName') as string) || 'N/A',
        'Emergency Contact Phone': (formData.get('emergencyPhone') as string) || 'N/A',
        'Medical/Allergy Information': (formData.get('medical') as string) || 'N/A',
        'Terms & Conditions Agreed': 'Yes',
        'Additional Notes': (formData.get('notes') as string) || 'N/A',
      };
      const subject = isWorkshop
        ? `New Islamic Workshop registration for ${childName}`
        : `New Saturday School enrollment for ${childName}`;
      await submitToWeb3Forms(subject, fields);
      // Also put the child straight into the student portal's Registrations,
      // waiting for a login. Best effort: the email above is the record.
      const val = (k: string) => String(formData.get(k) ?? '').trim();
      await submitRegistration({
        firstName: childFirstName.trim(),
        lastName: childLastName.trim(),
        dob: val('childDob'),
        program: isWorkshop ? 'Special One-Month Islamic Workshop' : 'Saturday School',
        parentName: val('parentName'),
        parentPhone: val('parentPhone'),
        parentEmail: val('parentEmail'),
        emergencyName: val('emergencyName'),
        emergencyPhone: val('emergencyPhone'),
        medical: val('medical').slice(0, 1000),
        notes: val('notes').slice(0, 1000),
      }).catch(() => undefined);
      await logSubmissionToSheet(isWorkshop ? 'Islamic Workshop Registration' : 'Enrollment', fields);

      toast({
        title: content.messages.successTitle,
        description: content.messages.successDescription,
      });

      form.reset();
      setAgreedToTerms(false);
    } catch (error) {
      console.error('Error submitting enrollment:', error);
      toast({
        title: content.messages.errorTitle,
        description: content.messages.errorDescription,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section with School Photo */}
      <section className="relative h-96 overflow-hidden">
        <img
          src={schoolHero}
          alt="Saturday School Classroom"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-deep-forest/80" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-primary-foreground">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              className="absolute top-8 left-8 text-primary-foreground hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
            <GraduationCap className="h-16 w-16 mx-auto mb-4" />
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              {content.heading}
            </h1>
            <p className="text-xl max-w-2xl mx-auto">
              {content.heroSubheading}
            </p>
          </div>
        </div>
      </section>

      {/* Enrollment Form */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <Card className="border-0 shadow-lg">
            <CardHeader className="text-center pb-8">
              {isWorkshop && (
                <div className="inline-flex items-center gap-2 bg-accent/15 text-accent-foreground px-4 py-2 rounded-full mx-auto mb-4">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold">
                    Registering for: Special One-Month Islamic Workshop
                  </span>
                </div>
              )}
              <CardTitle className="text-3xl text-foreground mb-4">
                {content.heading}
              </CardTitle>
              <p className="text-muted-foreground text-lg">
                {content.formIntro}
              </p>
            </CardHeader>
            <CardContent>
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <h3 className="text-lg font-semibold mb-4">{content.childInfo.sectionHeading}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="childFirstName">{content.childInfo.firstNameLabel}</Label>
                      <Input
                        id="childFirstName"
                        name="childFirstName"
                        placeholder={content.childInfo.firstNamePlaceholder}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="childLastName">{content.childInfo.lastNameLabel}</Label>
                      <Input
                        id="childLastName"
                        name="childLastName"
                        placeholder={content.childInfo.lastNamePlaceholder}
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="childDob">{content.childInfo.dobLabel}</Label>
                      <Input
                        id="childDob"
                        name="childDob"
                        inputMode="numeric"
                        autoComplete="bday"
                        placeholder={DOB_PLACEHOLDER}
                        pattern={DOB_PATTERN}
                        maxLength={10}
                        onChange={(e) => { e.target.value = formatDob(e.target.value); }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">{content.parentInfo.sectionHeading}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="parentName">{content.parentInfo.nameLabel}</Label>
                      <Input
                        id="parentName"
                        name="parentName"
                        placeholder={content.parentInfo.namePlaceholder}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="parentPhone">{content.parentInfo.phoneLabel}</Label>
                      <Input
                        id="parentPhone"
                        name="parentPhone"
                        placeholder={content.parentInfo.phonePlaceholder}
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="parentEmail">{content.parentInfo.emailLabel}</Label>
                      <Input
                        id="parentEmail"
                        name="parentEmail"
                        type="email"
                        placeholder={content.parentInfo.emailPlaceholder}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">{content.emergencyContact.sectionHeading}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="emergencyName">{content.emergencyContact.nameLabel}</Label>
                      <Input
                        id="emergencyName"
                        name="emergencyName"
                        placeholder={content.emergencyContact.namePlaceholder}
                      />
                    </div>
                    <div>
                      <Label htmlFor="emergencyPhone">{content.emergencyContact.phoneLabel}</Label>
                      <Input
                        id="emergencyPhone"
                        name="emergencyPhone"
                        placeholder={content.emergencyContact.phonePlaceholder}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="medical">{content.medical.label}</Label>
                  <Textarea
                    id="medical"
                    name="medical"
                    placeholder={content.medical.placeholder}
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">{content.notes.label}</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder={content.notes.placeholder}
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="agree-terms"
                    checked={agreedToTerms}
                    onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                    required
                  />
                  <Label htmlFor="agree-terms" className="text-sm">
                    I agree to the{' '}
                    <Link to="/terms" target="_blank" className="underline text-primary hover:text-primary/80">
                      Terms and Conditions
                    </Link>{' '}
                    *
                  </Label>
                </div>

                <div className="text-center pt-4">
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full md:w-auto px-12"
                    disabled={isSubmitting || !agreedToTerms}
                  >
                    {isSubmitting ? 'Submitting...' : content.submit.buttonText}
                  </Button>
                  <p className="text-sm text-muted-foreground mt-2">
                    {content.submit.note}
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Enrollment;
