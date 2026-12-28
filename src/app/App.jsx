import { Component, createContext, useContext } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import { ErrorState, Loading } from '../components/ui/index.jsx';
import { useAsync } from '../hooks/index.js';
import { loadCatalog } from '../services/catalog.js';
import Dashboard from '../pages/Dashboard.jsx';
import Welcome from '../pages/Welcome.jsx';
import Explore from '../pages/Explore.jsx';
import MyLearning from '../pages/MyLearning.jsx';
import CourseDetails from '../pages/CourseDetails.jsx';
import Lesson from '../pages/Lesson.jsx';
import Quiz from '../pages/Quiz.jsx';
import Downloads from '../pages/Downloads.jsx';
import Assistant from '../pages/Assistant.jsx';
import Settings from '../pages/Settings.jsx';
import NotFound from '../pages/NotFound.jsx';

const CatalogContext = createContext([]);
export const useCatalog = () => useContext(CatalogContext);

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return <ErrorState title="Something went wrong on this screen" message={this.state.error.message} onRetry={() => this.setState({ error: null })} />;
  }
}

export default function App() {
  const catalog = useAsync(loadCatalog, []);
  const { pathname } = useLocation();

  if (catalog.loading) return <Loading label="Preparing your learning space" fullScreen />;

  return (
    <AppLayout>
      {catalog.error ? (
        <ErrorState title="Courses could not be loaded" message="Connect to the internet once so LearnLoop can save the course list on this device." onRetry={catalog.retry} />
      ) : (
        <CatalogContext.Provider value={catalog.data}>
          <ErrorBoundary key={pathname}>
            <Routes>
              <Route path="/" element={<Welcome />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/learning" element={<MyLearning />} />
              <Route path="/courses/:courseId" element={<CourseDetails />} />
              <Route path="/courses/:courseId/lessons/:lessonId" element={<Lesson key={pathname} />} />
              <Route path="/courses/:courseId/lessons/:lessonId/quiz" element={<Quiz key={pathname} />} />
              <Route path="/downloads" element={<Downloads />} />
              <Route path="/assistant" element={<Assistant />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </CatalogContext.Provider>
      )}
    </AppLayout>
  );
}
