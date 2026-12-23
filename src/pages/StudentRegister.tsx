import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import QuestNight from '@/components/students/QuestNight';
import RegisterForm from '@/components/students/RegisterForm';
import { OrcBadge } from '@/components/students/OrcBadge';

/** oromorc.org/students/register: the student registration form on its own page. */
const StudentRegister = () => {
  useEffect(() => {
    document.title = 'Register a student | Oromo Resource Centre Inc';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <QuestNight className="py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex flex-col items-center text-center mb-10">
            <OrcBadge size="lg" />
            <h1 className="text-4xl md:text-6xl font-bold leading-none mt-5">Register a student</h1>
          </div>
          <RegisterForm />
          <div className="text-center mt-8">
            <Link to="/students" className="quest-kick inline-flex items-center gap-2 hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to sign in
            </Link>
          </div>
        </div>
      </QuestNight>
      <Footer />
    </div>
  );
};

export default StudentRegister;
