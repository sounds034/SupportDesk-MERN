import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import { ToastProvider } from './components/ToastProvider.jsx'
import CreateTicket from './pages/CreateTicket.jsx'
import Dashboard from './pages/Dashboard.jsx'
import TicketDetails from './pages/TicketDetails.jsx'
import Tickets from './pages/Tickets.jsx'

function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="tickets" element={<Tickets />} />
          <Route path="tickets/new" element={<CreateTicket />} />
          <Route path="tickets/:id" element={<TicketDetails />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </ToastProvider>
  )
}

export default App
