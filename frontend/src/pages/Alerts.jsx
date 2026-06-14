import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../api'

const Alerts = () => {
  const [alerts, setAlerts] = useState([])
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState('')
  const [users, setUsers] = useState({}) // Store user info by ID
  const [loading, setLoading] = useState(false)
  
  const { userId } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    fetchUsers()
    fetchAlerts()
  }, [userId])

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users')
      const userMap = {}
      response.data.forEach(user => {
        userMap[user.id] = user
      })
      setUsers(userMap)
    } catch (err) {
      console.error('Error fetching users:', err)
      toast.error('Failed to fetch users')
    }
  }

  const fetchAlerts = async () => {
    try {
      const url = userId ? `/alerts?user_id=${userId}` : '/alerts'
      const response = await api.get(url)
      setAlerts(response.data)
    } catch (err) {
      console.error('Error fetching alerts:', err)
      toast.error('Failed to fetch alerts')
    }
  }

  const handleUpdateAlert = async () => {
    setLoading(true)
    try {
      await api.put(`/alerts/${selectedAlert.id}`, {
        status,
        investigation_notes: notes
      })
      fetchAlerts()
      setSelectedAlert(null)
      toast.success('Alert updated successfully!')
    } catch (err) {
      console.error('Error updating alert:', err)
      toast.error('Failed to update alert')
    } finally {
      setLoading(false)
    }
  }

  const getSeverityBadge = (severity) => {
    const badges = {
      low: 'bg-secondary',
      medium: 'bg-warning',
      high: 'bg-danger',
      critical: 'bg-dark text-white'
    }
    return <span className={`badge ${badges[severity] || 'bg-secondary'}`}>{severity}</span>
  }

  const getStatusBadge = (status) => {
    const badges = {
      open: 'bg-danger',
      investigating: 'bg-warning',
      resolved: 'bg-success'
    }
    return <span className={`badge ${badges[status] || 'bg-secondary'}`}>{status}</span>
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {userId ? (
            <span>
              Alerts for {users[userId]?.username || 'User'}
            </span>
          ) : (
            <span>Alerts</span>
          )}
        </h1>
        {userId && (
          <button className="btn btn-secondary" onClick={() => navigate('/users')}>
            <i className="bi bi-arrow-left me-2"></i>
            Back to Users
          </button>
        )}
      </div>
      
      <div className="card shadow-lg border-0 rounded-3 mt-4">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Rule</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map(alert => (
                  <tr key={alert.id}>
                    <td>{alert.id}</td>
                    <td className="fw-semibold">{alert.username}</td>
                    <td>{alert.rule_id}</td>
                    <td>{getSeverityBadge(alert.severity)}</td>
                    <td>{getStatusBadge(alert.status)}</td>
                    <td>{new Date(alert.timestamp).toLocaleString()}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          setSelectedAlert(alert)
                          setStatus(alert.status)
                          setNotes(alert.investigation_notes || '')
                        }}
                      >
                        <i className="bi bi-eye me-1"></i>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedAlert && (
        <div className="modal-overlay" onClick={() => setSelectedAlert(null)}>
          <div className="modal-content-wrapper" onClick={(e) => e.stopPropagation()}>
            <div className="modal show d-block" tabIndex="-1" style={{ position: 'relative', display: 'block' }}>
              <div className="modal-dialog modal-lg">
                <div className="modal-content rounded-3 border-0 shadow-lg">
                  <div className="modal-header bg-light">
                    <h5 className="modal-title fw-bold">
                      <i className="bi bi-exclamation-diamond me-2"></i>
                      Alert #{selectedAlert.id} - {selectedAlert.username}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setSelectedAlert(null)}
                    ></button>
                  </div>
                  <form onSubmit={handleUpdateAlert}>
                    <div className="modal-body">
                      <div className="row mb-4">
                        <div className="col-md-6">
                          <div className="card bg-light border-0">
                            <div className="card-body">
                              <h6 className="fw-semibold text-muted mb-3">Alert Details</h6>
                              <div className="mb-2">
                                <small className="text-muted">Rule</small>
                                <p className="mb-0 fw-semibold">{selectedAlert.rule_id}</p>
                              </div>
                              <div className="mb-2">
                                <small className="text-muted">Severity</small>
                                <p className="mb-0">{getSeverityBadge(selectedAlert.severity)}</p>
                              </div>
                              <div className="mb-2">
                                <small className="text-muted">Current Status</small>
                                <p className="mb-0">{getStatusBadge(selectedAlert.status)}</p>
                              </div>
                              <div className="mb-2">
                                <small className="text-muted">Timestamp</small>
                                <p className="mb-0">{new Date(selectedAlert.timestamp).toLocaleString()}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="card bg-light border-0">
                            <div className="card-body">
                              <h6 className="fw-semibold text-muted mb-3">Update Status</h6>
                              <div className="mb-3">
                                <label className="form-label fw-semibold">
                                  <i className="bi bi-flag me-1"></i>
                                  Status
                                </label>
                                <select
                                  className="form-select"
                                  value={status}
                                  onChange={(e) => setStatus(e.target.value)}
                                >
                                  <option value="open">Open</option>
                                  <option value="investigating">Investigating</option>
                                  <option value="resolved">Resolved</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <i className="bi bi-sticky me-1"></i>
                          Investigation Notes
                        </label>
                        <textarea
                          className="form-control"
                          rows="6"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Add your investigation notes here..."
                        ></textarea>
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setSelectedAlert(null)}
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
                            Save Changes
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

export default Alerts
