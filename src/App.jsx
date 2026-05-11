import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'

import Home             from './pages/Home'
import TeacherAuth      from './pages/teacher/TeacherAuth'
import TeacherDashboard from './pages/teacher/TeacherDashboard'
import StudentAuth      from './pages/student/StudentAuth'
import StudentDashboard from './pages/student/StudentDashboard'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"                    element={<Home />} />
          <Route path="/teacher"             element={<TeacherAuth />} />
          <Route path="/teacher/dashboard"   element={<TeacherDashboard />} />
          <Route path="/student"             element={<StudentAuth />} />
          <Route path="/student/dashboard"   element={<StudentDashboard />} />
          <Route path="*"                    element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
