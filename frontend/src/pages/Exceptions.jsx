import { useState, useEffect } from 'react'
import api from '../api'

const Exceptions = () => {
  const [exceptions, setExceptions] = useState([])
  const [rules, setRules] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    department: '',
    rule_id: '',
    allowed_day: '',
    allowed_resource: '',
    allowed_user: '',
    description: ''
  })

  useEffect(() => {
    fetchExceptions()
    fetchRules()
  }, [])

  const fetchExceptions = async () => {
    try {
      const response = await api.get('/exceptions')
      setExceptions(response.data)
    } catch (err) {
      console.error('Error fetching exceptions:', err)
    }
  }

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
      await api.post('/exceptions', formData)
      fetchExceptions()
      setShowModal(false)
      resetForm()
    } catch (err) {
      console.error('Error creating exception:', err)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this exception?')) {
      try {
        await api.delete(`/exceptions/${id}`)
        fetchExceptions()
      } catch (err) {
        console.error('Error deleting exception:', err)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      department: '',
      rule_id: '',
      allowed_day: '',
      allowed_resource: '',
      allowed_user: '',
      description: ''
    })
  }

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h1>Exceptions</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
        >
          Add Exception
        </button>
      </div>
      
      <div className="card mt-4">
        <div className="card-body">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Department</th>
                <th>Rule</th>
                <th>Allowed Day</th>
                <th>Allowed Resource</th>
                <th>Allowed User</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exceptions.map(exception => (
                <tr key={exception.id}>
                  <td>{exception.department}</td>
                  <td>{exception.rule_id}</td>
                  <td>{exception.allowed_day || '-'}</td>
                  <td>{exception.allowed_resource || '-'}</td>
                  <td>{exception.allowed_user || '-'}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(exception.id)}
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
                <h5 className="modal-title">Add Exception</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Department</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Rule</label>
                    <select
                      className="form-select"
                      value={formData.rule_id}
                      onChange={(e) => setFormData({ ...formData, rule_id: e.target.value })}
                      required
                    >
                      <option value="">Select a rule</option>
                      {rules.map(rule => (
                        <option key={rule.id} value={rule.rule_id}>
                          {rule.rule_id} - {rule.description}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Allowed Day</label>
                    <select
                      className="form-select"
                      value={formData.allowed_day}
                      onChange={(e) => setFormData({ ...formData, allowed_day: e.target.value })}
                    >
                      <option value="">Any day</option>
                      {days.map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Allowed Resource</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.allowed_resource}
                      onChange={(e) => setFormData({ ...formData, allowed_resource: e.target.value })}
                      placeholder="Leave empty for any resource"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Allowed User</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.allowed_user}
                      onChange={(e) => setFormData({ ...formData, allowed_user: e.target.value })}
                      placeholder="Leave empty for any user"
                    />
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

export default Exceptions
