import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./contexts/LanguageContext";
import { getAppBase } from "./lib/appBase";
import Index from "./pages/Index";
import Enrollment from "./pages/Enrollment";
import FuneralServices from "./pages/FuneralServices";
import VenueBooking from "./pages/VenueBooking";
import Membership from "./pages/Membership";
import CommunityServices from "./pages/CommunityServices";
import Volunteer from "./pages/Volunteer";
import Gallery from "./pages/Gallery";
import ServicesPage from "./pages/ServicesPage";
import School from "./pages/School";
import SpiritualServices from "./pages/SpiritualServices";
import Events from "./pages/Events";
import Donate from "./pages/Donate";
import Azan from "./pages/Azan";
import Students from "./pages/Students";
import StudentRegister from "./pages/StudentRegister";
import Attendance from "./pages/Attendance";
import Course from "./pages/Course";
import TermsAndConditions from "./pages/TermsAndConditions";
import NotFound from "./pages/NotFound";

// Loaded when they are opened, because they bring the course lessons with them.
const Parents = lazy(() => import("./pages/Parents"));
const Listen = lazy(() => import("./pages/Listen"));
const Family = lazy(() => import("./pages/Family"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter basename={getAppBase()}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/enrollment" element={<Enrollment />} />
            <Route path="/funeral-services" element={<FuneralServices />} />
            <Route path="/venue-booking" element={<VenueBooking />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/community-services" element={<CommunityServices />} />
            <Route path="/volunteer" element={<Volunteer />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/school" element={<School />} />
            <Route path="/spiritual-services" element={<SpiritualServices />} />
            <Route path="/events" element={<Events />} />
            <Route path="/donate" element={<Donate />} />
            <Route path="/azan" element={<Azan />} />
            <Route path="/terms" element={<TermsAndConditions />} />
            <Route path="/students" element={<Students />} />
            <Route path="/students/register" element={<StudentRegister />} />
            <Route path="/students/attendance" element={<Attendance />} />
            <Route path="/course" element={<Course />} />
            <Route path="/wudu" element={<Navigate to="/course?course=wudu" replace />} />
            <Route path="/ten-things" element={<Navigate to="/course?course=islam" replace />} />
            <Route path="/parents" element={<Suspense fallback={null}><Parents /></Suspense>} />
            <Route path="/listen" element={<Suspense fallback={null}><Listen /></Suspense>} />
            <Route path="/family" element={<Suspense fallback={null}><Family /></Suspense>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
