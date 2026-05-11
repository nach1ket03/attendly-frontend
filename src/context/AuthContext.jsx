import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [teacher, setTeacher] = useState(() => {
    try { return JSON.parse(localStorage.getItem('attendly_teacher')) } catch { return null }
  })
  const [student, setStudent] = useState(() => {
    try { return JSON.parse(localStorage.getItem('attendly_student')) } catch { return null }
  })

  const loginTeacher = (data) => {
    setTeacher(data)
    localStorage.setItem('attendly_teacher', JSON.stringify(data))
  }
  const logoutTeacher = () => {
    setTeacher(null)
    localStorage.removeItem('attendly_teacher')
  }
  const loginStudent = (data) => {
    setStudent(data)
    localStorage.setItem('attendly_student', JSON.stringify(data))
  }
  const logoutStudent = () => {
    setStudent(null)
    localStorage.removeItem('attendly_student')
  }

  return (
    <AuthContext.Provider value={{ teacher, student, loginTeacher, logoutTeacher, loginStudent, logoutStudent }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
