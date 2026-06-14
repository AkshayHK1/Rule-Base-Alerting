import { useState } from 'react'
import { toast } from 'react-toastify'
import api from '../api'

const Login = ({ setUser }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await api.post('/login', { username, password })
      localStorage.setItem('token', response.data.access_token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      setUser(response.data.user)
      toast.success('Login successful! Welcome!')
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Invalid credentials'
      toast.error(errorMsg, {
        autoClose: 5000,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-lg border-0 rounded-3">
            <div className="card-header bg-gradient-primary text-white rounded-top-3">
              <h3 className="text-center mb-0">
                <i className="bi bi-shield-lock me-2"></i>
                Data Access Audit
              </h3>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    <i className="bi bi-person me-1"></i>
                    Username
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    <i className="bi bi-key me-1"></i>
                    Password
                  </label>
                  <input
                    type="password"
                    className="form-control form-control-lg"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary w-100 btn-lg fw-semibold"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Logging in...
                    </>
                  ) : (
                    'Login'
                  )}
                </button>
              </form>
              <div className="mt-4 text-muted small">
                <p className="fw-semibold mb-2">
                  <i className="bi bi-lightbulb me-1"></i>
                  Test accounts:
                </p>
                <ul className="list-unstyled">
                  <li className="mb-1">
                    <span className="fw-semibold">admin</span> / admin123 <span className="badge bg-primary">Admin</span>
                  </li>
                  <li className="mb-1">
                    <span className="fw-semibold">analyst</span> / analyst123 <span className="badge bg-info">Security Analyst</span>
                  </li>
                  <li>
                    <span className="fw-semibold">john</span> / employee123 <span className="badge bg-secondary">Employee</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
