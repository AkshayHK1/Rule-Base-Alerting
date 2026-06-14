import { useState, useEffect } from 'react'
import api from '../api'

const Rules = () => {
  const [rules, setRules] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingRule, setEditingRule] = useState(null)
  const [formData, setFormData] = useState({
    rule_id: '',
    condition: '',
    severity: 'medium',
    action: 'alert',
    enabled: true,
    description: ''
  })

  useEffect(() => {
    fetchRules()
  }, [])

  const fetchRules = async () => {
    try {
      const response = await api.get('/rules')
      setRules(response.data)
    } catch (err) {
      console.error('Error fetching rules:', err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingRule) {
        await api.put(`/rules/${editingRule.id}`, formData)
      } else {
        await api.post('/rules', formData)
      }
      fetchRules()
      setShowModal(false)
      resetForm()
    } catch (err) {
      console.error('Error saving rule:', err)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this rule?')) {
      try {
        await api.delete(`/rules/${id}`)
        fetchRules()
      } catch (err) {
        console.error('Error deleting rule:', err)
      }
    }
  }

  const handleEdit = (rule) => {
    setEditingRule(rule)
    setFormData(rule)
    setShowModal(true)
  }

  const resetForm = () => {
    setEditingRule(null)
    setFormData({
      rule_id: '',
      condition: '',
      severity: 'medium',
      action: 'alert',
      enabled: true,
      description: ''
    })
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h1>Rules</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm()
            setShowModal(true)
          }}
        >
          Add Rule
        </button>
      </div>
      
      <div className="card mt-4">
        <div className="card-body">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Rule ID</th>
                <th>Condition</th>
                <th>Severity</th>
                <th>Enabled</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rules.map(rule => (
                <tr key={rule.id}>
                  <td>{rule.rule_id}</td>
                  <td><code>{rule.condition}</code></td>
                  <td>
                    <span className={`badge ${rule.severity === 'high' || rule.severity === 'critical' ? 'bg-danger' : 'bg-warning'}`}>
                      {rule.severity}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${rule.enabled ? 'bg-success' : 'bg-secondary'}`}>
                      {rule.enabled ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary me-1"
                      onClick={() => handleEdit(rule)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(rule.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingRule ? 'Edit Rule' : 'Add Rule'}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Rule ID</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.rule_id}
                      onChange={(e) => setFormData({ ...formData, rule_id: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Condition</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={formData.condition}
                      onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                      required
                    ></textarea>
                    <small className="text-muted">
                      Example: <code>not (access_time &gt;= 8 and access_time &lt;= 18) and data_sensitivity='restricted'</code>
                    </small>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Severity</label>
                    <select
                      className="form-select"
                      value={formData.severity}
                      onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    ></textarea>
                  </div>
                  <div className="mb-3 form-check">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={formData.enabled}
                      onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                    />
                    <label className="form-check-label">Enabled</label>
                  </div>
                </form>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSubmit}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Rules
