import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000' })

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('attendly_teacher')
      localStorage.removeItem('attendly_student')
    }
    return Promise.reject(err)
  }
)

export default api

// ── Auth ──────────────────────────────────────────────────────────────────────
export const teacherLogin    = (data)       => api.post('/auth/teacher/login', data)
export const teacherRegister = (data)       => api.post('/auth/teacher/register', data)
export const studentFaceLogin= (formData)   => api.post('/auth/student/face-login', formData)
export const studentRegister = (formData)   => api.post('/auth/student/register', formData)

// ── Subjects ──────────────────────────────────────────────────────────────────
export const getSubjects     = (teacher_id) => api.get('/subjects', { params: { teacher_id } })
export const createSubject   = (data)       => api.post('/subjects', data)

// ── Enrollment ────────────────────────────────────────────────────────────────
export const getStudentSubjects = (student_id) => api.get(`/enrollment/student/${student_id}`)
export const enrollStudent      = (data)        => api.post('/enrollment', data)
export const unenrollStudent    = (data)        => api.delete('/enrollment', { data })

// ── Attendance ────────────────────────────────────────────────────────────────
export const analyzeFace    = (formData)  => api.post('/attendance/face/analyze', formData)
export const analyzeVoice   = (formData)  => api.post('/attendance/voice/analyze', formData)
export const confirmAttend  = (logs)      => api.post('/attendance/confirm', { logs })
export const teacherRecords = (teacher_id)=> api.get(`/attendance/teacher/${teacher_id}`)
export const studentRecords = (student_id)=> api.get(`/attendance/student/${student_id}`)
