import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../api'

const Users = () => {
  const [users, setUsers] = useState([])
  const [highRiskUsers, setHighRiskUsers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'Employee',
    department: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchUsers()
    fetchHighRiskUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users')
      setUsers(response.data)
    } catch (err) {
      console.error('Error fetching users:', err)
      toast.error('Failed to fetch users')
    }
  }

  const fetchHighRiskUsers = async () => {
    try {
      const response = await api.get('/users/high-risk')
      setHighRiskUsers(response.data)
    } catch (err) {
      console.error('Error fetching high-risk users:', err)
      toast.error('Failed to fetch high-risk users')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, formData)
        toast.success('User updated successfully!')
      } else {
        await api.post('/users', formData)
        toast.success('User created successfully!')
      }
      fetchUsers()
      fetchHighRiskUsers()
      setShowModal(false)
      resetForm()
    } catch (err) {
      console.error('Error saving user:', err)
      toast.error('Failed to save user')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/users/${id}`)
        toast.success('User deleted successfully!')
        fetchUsers()
        fetchHighRiskUsers()
      } catch (err) {
        console.error('Error deleting user:', err)
        toast.error('Failed to delete user')
      }
    }
  }

  const handleBlock = async (id) => {
    if (window.confirm('Are you sure you want to block this user?')) {
      try {
        await api.put(`/users/${id}/block`)
        toast.success('User blocked successfully!')
        fetchUsers()
        fetchHighRiskUsers()
      } catch (err) {
        console.error('Error blocking user:', err)
        toast.error('Failed to block user')
      }
    }
  }

  const handleUnblock = async (id) => {
    if (window.confirm('Are you sure you want to unblock this user?')) {
      try {
        await api.put(`/users/${id}/unblock`)
        toast.success('User unblocked successfully!')
        fetchUsers()
        fetchHighRiskUsers()
      } catch (err) {
        console.error('Error unblocking user:', err)
        toast.error('Failed to unblock user')
      }
    }
  }

  const handleEdit = (user) => {
    setEditingUser(user)
    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      role: user.role,
      department: user.department || ''
    })
    setShowModal(true)
  }

  const resetForm = () => {
    setEditingUser(null)
    setFormData({
      username: '',
      email: '',
      password: '',
      role: 'Employee',
      department: ''
    })
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Users</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm()
            setShowModal(true)
          }}
        >
          Add User
        </button>
      </div>

      {highRiskUsers.length > 0 && (
        <div className="card mb-4 border-danger shadow-lg">
          <div className="card-header bg-gradient-danger text-white">
            <h5 className="mb-0 fw-bold">
              <i className="bi bi-exclamation-circle-fill me-2"></i>
              High-Risk Users (3+ Alerts)
            </h5>
          </div>
          <div className="card-body">
            <div className="row">
              {highRiskUsers.map(user => (
                <div key={user.id} className="col-md-6 col-lg-4 mb-4">
                  <div className="card border-danger shadow">
                    <div className="card-header bg-light">
                      <div className="d-flex justify-content-between align-items-center">
                        <h6 className="fw-bold mb-0">{user.username}</h6>
                        {user.is_blocked && (
                          <span className="badge bg-danger">
                            <i className="bi bi-lock me-1"></i>
                            Blocked
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="card-body">
                      <p className="text-muted small mb-3">
                        <i className="bi bi-envelope me-1"></i>
                        {user.email}
                      </p>
                      <div className="d-grid gap-2">
                        <button
                          className="btn btn-danger fw-semibold"
                          onClick={() => navigate(`/alerts/user/${user.id}`)}
                        >
                          <i className="bi bi-exclamation-triangle me-1"></i>
                          {user.alert_count} Alerts
                        </button>
                        {!user.is_blocked ? (
                          <button
                            className="btn btn-warning fw-semibold"
                            onClick={() => handleBlock(user.id)}
                          >
                            <i className="bi bi-lock me-1"></i>
                            Block User
                          </button>
                        ) : (
                          <button
                            className="btn btn-success fw-semibold"
                            onClick={() => handleUnblock(user.id)}
                          >
                            <i className="bi bi-unlock me-1"></i>
                            Unblock User
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div className="card shadow-sm border-0 rounded-3">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className={user.is_blocked ? 'table-danger' : ''}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge ${user.role === 'Admin' ? 'bg-danger' : user.role === 'Security Analyst' ? 'bg-warning' : 'bg-secondary'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>{user.department || '-'}</td>
                    <td>
                      <span className={`badge ${user.is_blocked ? 'bg-danger' : 'bg-success'}`}>
                        {user.is_blocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          className="btn btn-sm btn-info fw-semibold"
                          onClick={() => navigate(`/alerts/user/${user.id}`)}
                        >
                          <i className="bi bi-exclamation-triangle me-1"></i>
                          Alerts
                        </button>
                        <button
                          className="btn btn-sm btn-primary fw-semibold"
                          onClick={() => handleEdit(user)}
                        >
                          <i className="bi bi-pencil me-1"></i>
                          Edit
                        </button>
                        {!user.is_blocked ? (
                          <button
                            className="btn btn-sm btn-danger fw-semibold"
                            onClick={() => handleBlock(user.id)}
                          >
                            <i className="bi bi-lock me-1"></i>
                            Block
                          </button>
                        ) : (
                          <button
                            className="btn btn-sm btn-success fw-semibold"
                            onClick={() => handleUnblock(user.id)}
                          >
                            <i className="bi bi-unlock me-1"></i>
                            Unblock
                          </button>
                        )}
                        <button
                          className="btn btn-sm btn-danger fw-semibold"
                          onClick={() => handleDelete(user.id)}
                        >
                          <i className="bi bi-trash me-1"></i>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content-wrapper" onClick={(e) => e.stopPropagation()}>
            <div className="modal show d-block" tabIndex="-1" style={{ position: 'relative', display: 'block' }}>
              <div className="modal-dialog">
                <div className="modal-content rounded-3 border-0 shadow-lg">
                  <div className="modal-header bg-light">
                    <h5 className="modal-title">
                      <i className={`bi bi-${editingUser ? 'pencil' : 'person-plus'} me-1`}></i>
                      {editingUser ? 'Edit User' : 'Add User'}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setShowModal(false)}
                    ></button>
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <i className="bi bi-person me-1"></i>
                          Username
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          value={formData.username}
                          onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <i className="bi bi-envelope me-1"></i>
                          Email
                        </label>
                        <input
                          type="email"
                          className="form-control"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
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
                          className="form-control"
                          value={formData.password}
                          onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                          required={!editingUser}
                        />
                        {editingUser && <small className="text-muted">Leave blank to keep current password</small>}
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <i className="bi bi-briefcase me-1"></i>
                          Role
                        </label>
                        <select
                          className="form-select"
                          value={formData.role}
                          onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                        >
                          <option value="Admin">Admin</option>
                          <option value="Security Analyst">Security Analyst</option>
                          <option value="Employee">Employee</option>
                        </select>
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <i className="bi bi-building me-1"></i>
                          Department
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          value={formData.department}
                          onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowModal(false)}
                      >
                        <i className="bi bi-x-circle me-1"></i>
                        Close
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Saving...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-check-circle me-1"></i>
                            Save
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          z-index: 1050;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .modal-content-wrapper {
          z-index: 1060;
        }
      `}</style>
    </div>
  )
}

export default Users
