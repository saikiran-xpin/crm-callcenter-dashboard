import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { Dashboard, CallsList, CallDetails } from './pages';

function App() {
  return (
    <BrowserRouter basename="/crm">
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="calls" element={<CallsList />} />
          <Route path="calls/:callId" element={<CallDetails />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
