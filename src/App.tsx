import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig, motion } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { CustomCursor } from './components/CustomCursor';
import { BackgroundDynamics } from './components/BackgroundDynamics';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { useRemoteConfig } from './hooks/useRemoteConfig';
import { AlertTriangle } from 'lucide-react';
import PushNotificationManager from './components/PushNotificationManager';
import { CommandPalette } from './components/CommandPalette';
import { useTracking } from './hooks/useTracking';

const AnalyticsTracker: React.FC = () => {
  useTracking();
  return null;
};

// Lazy load pages for performance
const Home = React.lazy(() => import('./pages/Home'));
const About = React.lazy(() => import('./pages/About'));
const Projects = React.lazy(() => import('./pages/Projects'));
const Playground = React.lazy(() => import('./pages/Playground'));
const Capabilities = React.lazy(() => import('./pages/Capabilities'));
const Experience = React.lazy(() => import('./pages/Experience'));
const Contact = React.lazy(() => import('./pages/Contact'));
const Blog = React.lazy(() => import('./pages/Blog'));
const BlogPost = React.lazy(() => import('./pages/BlogPost'));
const Admin = React.lazy(() => import('./pages/Admin'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Guestbook = React.lazy(() => import('./pages/Guestbook'));
const Rubik = React.lazy(() => import('./pages/Rubik'));
const GamesLab = React.lazy(() => import('./pages/GamesLab'));
const ProjectDetail = React.lazy(() => import('./pages/ProjectDetail'));
const NeuralLab = React.lazy(() => import('./pages/NeuralLab'));
const RecruiterCV = React.lazy(() => import('./pages/RecruiterCV'));
const GoogleDrive = React.lazy(() => import('./pages/GoogleDrive'));
const GoogleDocs = React.lazy(() => import('./pages/GoogleDocs'));
const GoogleSheets = React.lazy(() => import('./pages/GoogleSheets'));
const GoogleGmail = React.lazy(() => import('./pages/GoogleGmail'));
const GoogleCalendar = React.lazy(() => import('./pages/GoogleCalendar'));
const GoogleChat = React.lazy(() => import('./pages/GoogleChat'));
const GoogleTasks = React.lazy(() => import('./pages/GoogleTasks'));
const AIAssistant = React.lazy(() => import('./components/AIAssistant'));

const BauhausSkeletonFallback: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 animate-pulse">
    <div className="flex items-center gap-3 mb-6">
      <div className="w-8 h-8 bg-bauhaus-red border-2 border-black dark:border-white" />
      <div className="w-8 h-8 rounded-full bg-bauhaus-blue border-2 border-black dark:border-white" />
      <div className="w-8 h-8 bg-bauhaus-yellow border-2 border-black dark:border-white" />
    </div>
    <div className="h-16 sm:h-24 w-3/4 bg-black/10 dark:bg-white/15 border-4 border-black dark:border-white mb-8" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-56 bg-white dark:bg-[#1C1B1B] border-4 border-black dark:border-white p-6 flex flex-col justify-between"
        >
          <div className="h-6 w-2/3 bg-black/15 dark:bg-white/15" />
          <div className="space-y-2">
            <div className="h-3 w-full bg-black/10 dark:bg-white/10" />
            <div className="h-3 w-5/6 bg-black/10 dark:bg-white/10" />
          </div>
          <div className="h-8 w-1/3 bg-bauhaus-yellow/70 border-2 border-black" />
        </div>
      ))}
    </div>
  </div>
);

const AppRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      <Suspense fallback={<BauhausSkeletonFallback />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/capabilities" element={<Capabilities />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:id" element={<BlogPost />} />
          <Route path="/guestbook" element={<Guestbook />} />
          <Route path="/rubik" element={<Rubik />} />
          <Route path="/games" element={<GamesLab />} />
          <Route path="/neurallab" element={<NeuralLab />} />
          <Route path="/cv" element={<RecruiterCV />} />
          <Route path="/drive" element={<GoogleDrive />} />
          <Route path="/docs" element={<GoogleDocs />} />
          <Route path="/sheets" element={<GoogleSheets />} />
          <Route path="/gmail" element={<GoogleGmail />} />
          <Route path="/calendar" element={<GoogleCalendar />} />
          <Route path="/chat" element={<GoogleChat />} />
          <Route path="/tasks" element={<GoogleTasks />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </Suspense>
    </motion.div>
  );
};

function App() {
  const { showMaintenance, welcomeMessage } = useRemoteConfig();

  if (showMaintenance) {
    return (
      <div className="min-h-screen bg-bauhaus-black flex flex-col items-center justify-center text-white p-8 text-center">
        <AlertTriangle size={80} className="text-bauhaus-yellow mb-8 animate-pulse" />
        <h1 className="text-6xl font-black uppercase mb-4 tracking-tighter italic">
          Under Maintenance
        </h1>
        <p className="text-xl font-bold opacity-60 max-w-md">{welcomeMessage}</p>
        <div className="mt-12 w-full max-w-xs h-2 bg-white/10 overflow-hidden">
          <div className="h-full bg-bauhaus-red w-1/2 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <AnalyticsTracker />
            <CustomCursor />
            <BackgroundDynamics />
            <div className="flex flex-col min-h-screen transition-colors duration-300">
              <Navbar />
              <main className="flex-grow">
                <AppRoutes />
              </main>
              <Footer />
              <PushNotificationManager />
              <Suspense fallback={null}>
                <AIAssistant />
                <CommandPalette />
              </Suspense>
            </div>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
