import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import api from '../api'

const Reports = () => {
  const [reports, setReports] = useState([])
  const [period, setPeriod] = useState('day')
  const [customDate, setCustomDate] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      const response = await api.get('/reports')
      setReports(response.data)
    } catch (err) {
      console.error('Error fetching reports:', err)
      toast.error('Failed to fetch reports')
    }
  }

  const generateReport = async () => {
    setLoading(true)
    try {
      const payload = { period }
      if (customDate) {
        payload.date = customDate
      }
      await api.post('/reports', payload)
      fetchReports()
      toast.success('Report generated successfully!')
    } catch (err) {
      console.error('Error generating report:', err)
      toast.error('Failed to generate report')
    } finally {
      setLoading(false)
    }
  }

  const downloadExcel = async (reportId) => {
    try {
      const response = await api.get(`/reports/${reportId}/excel`, {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `report_${reportId}.xlsx`)
      document.body.appendChild(link)
      link.click()
    } catch (err) {
      console.error('Error downloading Excel:', err)
    }
  }

  const downloadPDF = async (reportId) => {
    try {
      const response = await api.get(`/reports/${reportId}/pdf`, {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `report_${reportId}.pdf`)
      document.body.appendChild(link)
      link.click()
    } catch (err) {
      console.error('Error downloading PDF:', err)
    }
  }

  const getPeriodBadge = (p) => {
    const badges = {
      day: 'bg-primary',
      week: 'bg-info',
      month: 'bg-success'
    }
    return badges[p] || 'bg-secondary'
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <h1>Reports</h1>
        <div className="d-flex gap-3 align-items-center">
          <div className="d-flex gap-2">
            <select
              className="form-select"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="day">Daily Report</option>
              <option value="week">Weekly Report</option>
              <option value="month">Monthly Report</option>
            </select>
            <input
              type="date"
              className="form-control"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              placeholder="Select Date"
            />
          </div>
          <button className="btn btn-primary" onClick={generateReport} disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Generating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-file-earmark-plus me-1"></i>
                      Generate Report
                    </>
                  )}
                </button>
        </div>
      </div>
      
      <div className="card shadow-sm border-0 rounded-3">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Report Name</th>
                  <th>Period</th>
                  <th>Report Date</th>
                  <th>Total Events</th>
                  <th>Total Alerts</th>
                  <th>High</th>
                  <th>Medium</th>
                  <th>Low</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(report => (
                  <tr key={report.id}>
                    <td className="fw-semibold">{report.report_name || `Report ${report.id}`}</td>
                    <td>
                      <span className={`badge ${getPeriodBadge(report.period)}`}>
                        {report.period ? report.period.charAt(0).toUpperCase() + report.period.slice(1) : 'Day'}
                      </span>
                    </td>
                    <td>{report.report_date}</td>
                    <td>{report.total_events}</td>
                    <td>{report.total_alerts}</td>
                    <td><span className="badge bg-danger">{report.high_alerts}</span></td>
                    <td><span className="badge bg-warning">{report.medium_alerts}</span></td>
                    <td><span className="badge bg-secondary">{report.low_alerts}</span></td>
                    <td>
                      <button
                        className="btn btn-sm btn-success me-1"
                        onClick={() => downloadExcel(report.id)}
                      >
                        Excel
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => downloadPDF(report.id)}
                      >
                        PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Reports
