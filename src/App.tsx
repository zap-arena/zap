import { Analytics } from "@vercel/analytics/react";
import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LivePresenceBadge from "./components/LivePresenceBadge";
import RouteTransitionLoader from "./components/RouteTransitionLoader";
import Snowfall from "./components/Snowfall";
import { Toaster } from "./components/ui/sonner";
import { FEATURES } from "./config/features";
import CodeWarPage from "./pages/CodeWarPage";
import ContestEntryPage from "./pages/ContestEntryPage";
import ContestLandingPage from "./pages/ContestLandingPage";
import ContestsPage from "./pages/ContestsPage";
import CurriculumDSAPage from "./pages/CurriculumDSAPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import AIBasicsGuidePage from "./pages/guide/AIBasicsGuidePage";
import ApiBasicsGuidePage from "./pages/guide/ApiBasicsGuidePage";
import DjangoReactGuidePage from "./pages/guide/DjangoReactGuidePage";
import DP1DGuidePage from "./pages/guide/DP1DGuidePage";
import DP2DGuidePage from "./pages/guide/DP2DGuidePage";
import FlaskApiGuidePage from "./pages/guide/FlaskApiGuidePage";
import GraphDsaGuidePage from "./pages/guide/GraphDsaGuidePage";
import HashingDsaGuidePage from "./pages/guide/HashingDsaGuidePage";
import LinkedListDsaGuidePage from "./pages/guide/LinkedListDsaGuidePage";
import OopsGuidePage from "./pages/guide/OopsGuidePage";
import OopsVisualGuidePage from "./pages/guide/OopsVisualGuidePage";
import QueueDsaGuidePage from "./pages/guide/QueueDsaGuidePage";
import RecursionDsaGuidePage from "./pages/guide/RecursionDsaGuidePage";
import SdlcGuidePage from "./pages/guide/SdlcGuidePage";
import SlidingWindowDsaGuidePage from "./pages/guide/SlidingWindowDsaGuidePage";
import SqlGuidePage from "./pages/guide/SqlGuidePage";
import StackDsaGuidePage from "./pages/guide/StackDsaGuidePage";
import TreeDsaGuidePage from "./pages/guide/TreeDsaGuidePage";
import TreeMediumCourseIndexPage from "./pages/guide/TreeMediumCourseIndexPage";
import TreeMediumDsaGuidePage from "./pages/guide/TreeMediumDsaGuidePage";
import TrieBasicsCourseIndexPage from "./pages/guide/TrieBasicsCourseIndexPage";
import TrieBasicsDsaGuidePage from "./pages/guide/TrieBasicsDsaGuidePage";
import TwoPointerDsaGuidePage from "./pages/guide/TwoPointerDsaGuidePage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import QuizListPage from "./pages/QuizListPage";
import QuizTakingPage from "./pages/QuizTakingPage";
import RegisterPage from "./pages/RegisterPage";
import SqlWorkflowPage from "./pages/SqlWorkflowPage";
import WorkflowPuzzlePage from "./pages/WorkflowPuzzlePage";
import { useAuth } from "./store/auth";

const AdminQuizzes = lazy(() => import("./pages/admin/AdminQuizzes"));

// Admin screens and the Monaco-based workspace are large and rarely the entry point, so they
// load on demand instead of inflating the initial download.
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminContestDetail = lazy(
  () => import("./pages/admin/AdminContestDetail"),
);
const AdminContests = lazy(() => import("./pages/admin/AdminContests"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminLogs = lazy(() => import("./pages/admin/AdminLogs"));
const AdminParticipants = lazy(() => import("./pages/admin/AdminParticipants"));
const AdminProblems = lazy(() => import("./pages/admin/AdminProblems"));
const AdminSubmissions = lazy(() => import("./pages/admin/AdminSubmissions"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminCodeWar = lazy(() => import("./pages/admin/AdminCodeWar"));
const ProgressiveAnalyticsPage = lazy(
  () => import("./pages/admin/ProgressiveAnalyticsPage"),
);
const ContestWorkspacePage = lazy(() => import("./pages/ContestWorkspacePage"));
const ContestResultPage = lazy(() => import("./pages/ContestResultPage"));
const DebuggingWarPage = lazy(() => import("./pages/DebuggingWarPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const SystemDesignGuidePage = lazy(
  () => import("./pages/guide/SystemDesignGuidePage"),
);

function PageFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isInitialized } = useAuth();
  if (!isInitialized)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, isInitialized } = useAuth();
  if (!isInitialized)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteTransitionLoader />
      <LivePresenceBadge />
      <Snowfall />
      <Toaster position="top-right" closeButton duration={4000} />
      <Analytics />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/contests" element={<ContestLandingPage />} />
          <Route path="/contests/list" element={<ContestsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/contest/:slug" element={<ContestEntryPage />} />

          {/* Authenticated user */}
          <Route
            path="/curriculum/dsa"
            element={
              <RequireAuth>
                <CurriculumDSAPage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/hashing"
            element={
              <RequireAuth>
                <HashingDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/sliding-window"
            element={
              <RequireAuth>
                <SlidingWindowDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/two-pointer"
            element={
              <RequireAuth>
                <TwoPointerDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/recursion"
            element={
              <RequireAuth>
                <RecursionDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/stack"
            element={
              <RequireAuth>
                <StackDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/queue"
            element={
              <RequireAuth>
                <QueueDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/trees"
            element={
              <RequireAuth>
                <TreeDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/trees-medium"
            element={
              <RequireAuth>
                <TreeMediumCourseIndexPage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/trees-medium/guide"
            element={
              <RequireAuth>
                <TreeMediumDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/tries"
            element={
              <RequireAuth>
                <TrieBasicsCourseIndexPage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/tries/guide"
            element={
              <RequireAuth>
                <TrieBasicsDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/graphs"
            element={
              <RequireAuth>
                <GraphDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/linked-list"
            element={
              <RequireAuth>
                <LinkedListDsaGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/dp-1d"
            element={
              <RequireAuth>
                <DP1DGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/dp-2d"
            element={
              <RequireAuth>
                <DP2DGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/oops"
            element={
              <RequireAuth>
                <OopsGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/oops-visual"
            element={
              <RequireAuth>
                <OopsVisualGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/sdlc"
            element={
              <RequireAuth>
                <SdlcGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/ai-basics"
            element={
              <RequireAuth>
                <AIBasicsGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/api-basics"
            element={
              <RequireAuth>
                <ApiBasicsGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/django-react-guide"
            element={
              <RequireAuth>
                <DjangoReactGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/flask-api-guide"
            element={
              <RequireAuth>
                <FlaskApiGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/sql"
            element={
              <RequireAuth>
                <SqlGuidePage />
              </RequireAuth>
            }
          />
          <Route
            path="/design-systems/*"
            element={
              <RequireAuth>
                {FEATURES.designSystems.showCourse ? (
                  <SystemDesignGuidePage />
                ) : (
                  <Navigate to="/curriculum/dsa" replace />
                )}
              </RequireAuth>
            }
          />
          <Route
            path="/curriculum/dsa/system-design"
            element={<Navigate to="/design-systems" replace />}
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="/contest/:contestId/workspace"
            element={
              <RequireAuth>
                <ContestWorkspacePage />
              </RequireAuth>
            }
          />
          <Route
            path="/contest/:contestId/result"
            element={
              <RequireAuth>
                <ContestResultPage />
              </RequireAuth>
            }
          />

          <Route
            path="/quizzes"
            element={
              <RequireAuth>
                <QuizListPage />
              </RequireAuth>
            }
          />
          <Route
            path="/quizzes/workflow-puzzle"
            element={
              <RequireAuth>
                <WorkflowPuzzlePage />
              </RequireAuth>
            }
          />
          <Route
            path="/quizzes/sql-workflow"
            element={
              <RequireAuth>
                <SqlWorkflowPage />
              </RequireAuth>
            }
          />
          <Route
            path="/quizzes/:id"
            element={
              <RequireAuth>
                <QuizTakingPage />
              </RequireAuth>
            }
          />
          <Route path="/codewar" element={<CodeWarPage />} />
          <Route path="/codewar/debugging" element={<DebuggingWarPage />} />

          {/* Admin */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/problems"
            element={
              <RequireAdmin>
                <AdminProblems />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/quizzes"
            element={
              <RequireAdmin>
                <AdminQuizzes />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/contests"
            element={
              <RequireAdmin>
                <AdminContests />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/contests/:id"
            element={
              <RequireAdmin>
                <AdminContestDetail />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/contests/:id/progressive-analytics"
            element={
              <RequireAdmin>
                <ProgressiveAnalyticsPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/code-war"
            element={
              <RequireAdmin>
                <AdminCodeWar />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/participants"
            element={
              <RequireAdmin>
                <AdminParticipants />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/submissions"
            element={
              <RequireAdmin>
                <AdminSubmissions />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/logs"
            element={
              <RequireAdmin>
                <AdminLogs />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireAdmin>
                <AdminUsers />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <RequireAdmin>
                <AdminAnalytics />
              </RequireAdmin>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
