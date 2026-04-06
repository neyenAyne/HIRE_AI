import { Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard';
import Pipeline from './pages/Pipeline';
import Interview from './pages/Interview';
import CandidateProfile from './pages/CandidateProfile';
import Inbox from './pages/Inbox';
import Integraciones from './pages/Integraciones';
import Candidatos from './pages/Candidatos';
import InterviewSimulation from './pages/interviews/InterviewSimulation';
import InterviewMapping from './pages/interviews/InterviewMapping';
import InterviewOperations from './pages/interviews/InterviewOperations';
import InterviewTemplates from './pages/interviews/InterviewTemplates';
import InterviewHistory from './pages/interviews/InterviewHistory';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/candidatos" element={<Candidatos />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/integraciones" element={<Integraciones />} />
        <Route path="/ofertas-activas" element={<InterviewOperations />} />
        <Route path="/ofertas-activas/simulacion" element={<InterviewSimulation />} />
        <Route path="/ofertas-activas/mapeo" element={<InterviewMapping />} />
        <Route path="/ofertas-activas/plantillas" element={<InterviewTemplates />} />
        <Route path="/oferta/:jobId" element={<Pipeline />} />
        <Route path="/entrevista/:candidateId" element={<Interview />} />
        <Route path="/candidato/:candidateId" element={<CandidateProfile />} />
        <Route path="/entrevistas" element={<InterviewSimulation />} />
        <Route path="/entrevistas/simulacion" element={<InterviewSimulation />} />
        <Route path="/entrevistas/historial" element={<InterviewHistory />} />
        <Route path="/entrevistas/mapeo" element={<InterviewMapping />} />
        <Route path="/entrevistas/bandeja" element={<InterviewOperations />} />
        <Route path="/entrevistas/plantillas" element={<InterviewTemplates />} />
      </Route>
    </Routes>
  );
}
