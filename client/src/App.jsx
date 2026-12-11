import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProtectedRoute } from './components/common/ProtectedRoute.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { CandidateLayout } from './layouts/CandidateLayout.jsx';
import { RecruiterLayout } from './layouts/RecruiterLayout.jsx';
import { LandingPage } from './pages/public/LandingPage.jsx';
import { SystemStatusPage } from './pages/public/SystemStatusPage.jsx';
import { LoginPage } from './pages/public/LoginPage.jsx';
import { RegisterPage } from './pages/public/RegisterPage.jsx';
import { NotFoundPage } from './pages/public/NotFoundPage.jsx';
import { CandidateDashboardPage } from './pages/candidate/CandidateDashboardPage.jsx';
import { CandidateProfilePage } from './pages/candidate/CandidateProfilePage.jsx';
import { ResumeStudioPage } from './pages/candidate/ResumeStudioPage.jsx';
import { CandidateJobsPage } from './pages/candidate/CandidateJobsPage.jsx';
import { JobMatchPage } from './pages/candidate/JobMatchPage.jsx';
import { InterviewHistoryPage } from './pages/candidate/InterviewHistoryPage.jsx';
import { InterviewStudioPage } from './pages/candidate/InterviewStudioPage.jsx';
import { AssessmentHubPage } from './pages/candidate/AssessmentHubPage.jsx';
import { AssessmentWorkbenchPage } from './pages/candidate/AssessmentWorkbenchPage.jsx';
import { ReportsListPage } from './pages/candidate/ReportsListPage.jsx';
import { ReportDetailPage } from './pages/candidate/ReportDetailPage.jsx';
import { RecruiterDashboardPage } from './pages/recruiter/RecruiterDashboardPage.jsx';
import { RecruiterJobsPage } from './pages/recruiter/RecruiterJobsPage.jsx';
import { CreateEditJobPage } from './pages/recruiter/CreateEditJobPage.jsx';
import { JobApplicantsPage } from './pages/recruiter/JobApplicantsPage.jsx';
import { RecruiterApplicantReviewPage } from './pages/recruiter/RecruiterApplicantReviewPage.jsx';
import { CandidateComparePage } from './pages/recruiter/CandidateComparePage.jsx';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <LandingPage />
                </PublicLayout>
              }
            />
            <Route
              path="/system-status"
              element={
                <PublicLayout>
                  <SystemStatusPage />
                </PublicLayout>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Candidate Protected Routes */}
            <Route
              path="/candidate"
              element={
                <ProtectedRoute allowedRoles={['candidate']}>
                  <CandidateLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<CandidateDashboardPage />} />
              <Route path="profile" element={<CandidateProfilePage />} />
              <Route path="resumes" element={<ResumeStudioPage />} />
              <Route path="jobs" element={<CandidateJobsPage />} />
              <Route path="jobs/:jobId/match" element={<JobMatchPage />} />
              <Route path="interviews" element={<InterviewHistoryPage />} />
              <Route path="interviews/:id/studio" element={<InterviewStudioPage />} />
              <Route path="assessments" element={<AssessmentHubPage />} />
              <Route path="assessments/:id/workbench" element={<AssessmentWorkbenchPage />} />
              <Route path="reports" element={<ReportsListPage />} />
              <Route path="reports/:id" element={<ReportDetailPage />} />
            </Route>

            {/* Recruiter Protected Routes */}
            <Route
              path="/recruiter"
              element={
                <ProtectedRoute allowedRoles={['recruiter']}>
                  <RecruiterLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<RecruiterDashboardPage />} />
              <Route path="jobs" element={<RecruiterJobsPage />} />
              <Route path="jobs/new" element={<CreateEditJobPage />} />
              <Route path="jobs/:id/edit" element={<CreateEditJobPage />} />
              <Route path="jobs/:jobId/applicants" element={<JobApplicantsPage />} />
              <Route path="jobs/:jobId/compare" element={<CandidateComparePage />} />
              <Route
                path="applications/:applicationId"
                element={<RecruiterApplicantReviewPage />}
              />
            </Route>

            <Route
              path="*"
              element={
                <PublicLayout>
                  <NotFoundPage />
                </PublicLayout>
              }
            />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
