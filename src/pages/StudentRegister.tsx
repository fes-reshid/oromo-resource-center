import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PortalHero from '@/components/students/PortalHero';
import RegisterForm from '@/components/students/RegisterForm';

/** oromorc.org/students/register: the student registration form on its own page. */
const StudentRegister = () => {
  useEffect(() => {
    document.title = 'Register a student | Oromo Resource Centre Inc';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PortalHero title="Register a student" subtitle="Fill in the form and the centre will send your child's login." compact />
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 max-w-4xl">
          <RegisterForm />
          <div className="text-center mt-8">
            <Link to="/students" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to sign in
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default StudentRegister;
