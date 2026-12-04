import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../Pages/Login";
import Register from "../Pages/Register";
import ProtectedRoute from "../components/ProtectedRoute";
import DashboardLayout from "../Layouts/DashLayout";
import Dashboard from "../Pages/Dashboard/Dashboard";
import Profile from "../Pages/Profile/Profile";
import ResumeAnalyzer from "../Pages/ResumeAnalyzer/ResumeAnalyzer";
import JobMatcher from "../Pages/JobMatcher/JobMatcher";
import CareerRoadmap from "../Pages/CareerRoadmap/CareerRoadmap";
import InterviewPractice from "../Pages/InterviewPractice/InterviewPractice";
import InterviewHistory from "../Pages/InterviewPractice/InterviewHistory";
import ResumeBuilder from "../Pages/Builder/ResumeBuilder";
import PublicLayout from "../Layouts/PublicLayouts";
import Landing from "../Pages/Landing/Landing";
import Features from "../Pages/Landing/Features";
import About from "../Pages/Landing/About";

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/features" element={<Features />} />
        <Route path="/about" element={<About />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
        <Route path="/job-matcher" element={<JobMatcher />} />
        <Route path="/career-roadmap" element={<CareerRoadmap />} />
        <Route path="/interview-practice" element={<InterviewPractice />} />
        <Route path="/interview-history" element={<InterviewHistory />} />
        <Route path="/resume-builder" element={<ResumeBuilder />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
