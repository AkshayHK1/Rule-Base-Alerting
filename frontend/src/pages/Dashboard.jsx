import { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import api from '../api'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalAlerts: 0,
    criticalAlerts: 0,
    highRiskUsers: []
  })
  const [alertsByDay, setAlertsByDay] = useState([])
  const [alertsBySeverity, setAlertsBySeverity] = useState([])
  const [alertsByDepartment, setAlertsByDepartment] = useState([])

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [eventsRes, alertsRes] = await Promise.all([
        api.get('/events'),
        api.get('/alerts')
      ])

      const events = eventsRes.data
      const alerts = alertsRes.data

      setStats({
        totalEvents: events.length,
        totalAlerts: alerts.length,
        criticalAlerts: alerts.filter(a => a.severity === 'critical' || a.severity === 'high').length,
        highRiskUsers: getHighRiskUsers(alerts)
      })

      setAlertsByDay(getAlertsByDay(alerts))
      setAlertsBySeverity(getAlertsBySeverity(alerts))
      setAlertsByDepartment(getAlertsByDepartment(events, alerts))
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  const getHighRiskUsers = (alerts) => {
    const userAlerts = {}
    alerts.forEach(alert => {
      userAlerts[alert.username] = (userAlerts[alert.username] || 0) + 1
    })
    return Object.entries(userAlerts)
      .map(([username, count]) => ({ username, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }

  const getAlertsByDay = (alerts) => {
    const dayAlerts = {}
    alerts.forEach(alert => {
      const day = alert.timestamp.split('T')[0]
      dayAlerts[day] = (dayAlerts[day] || 0) + 1
    })
    return Object.entries(dayAlerts)
      .map(([day, count]) => ({ day, count }))
      .sort((a, b) => a.day.localeCompare(b.day))
  }

  const getAlertsBySeverity = (alerts) => {
    const severityAlerts = { low: 0, medium: 0, high: 0, critical: 0 }
    alerts.forEach(alert => {
      severityAlerts[alert.severity] = (severityAlerts[alert.severity] || 0) + 1
    })
    return Object.entries(severityAlerts).map(([name, value]) => ({ name, value }))
  }

  const getAlertsByDepartment = (events, alerts) => {
    const deptAlerts = {}
    const eventMap = {}
    events.forEach(event => {
      eventMap[event.id] = event.department
    })
    alerts.forEach(alert => {
      const dept = eventMap[alert.access_event_id] || 'Unknown'
      deptAlerts[dept] = (deptAlerts[dept] || 0) + 1
    })
    return Object.entries(deptAlerts).map(([name, value]) => ({ name, value }))
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

  return (
    <div>
      <h1 className="mb-4 fw-bold">Dashboard</h1>
      
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-3 h-100">
            <div className="card-body bg-gradient-primary text-white rounded-3 p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-1 opacity-75">Total Events</h6>
                  <h2 className="fw-bold mb-0">{stats.totalEvents}</h2>
                </div>
                <div className="opacity-50">
                  <i className="bi bi-activity fs-1"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-3 h-100">
            <div className="card-body bg-gradient-danger text-white rounded-3 p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-1 opacity-75">Total Alerts</h6>
                  <h2 className="fw-bold mb-0">{stats.totalAlerts}</h2>
                </div>
                <div className="opacity-50">
                  <i className="bi bi-exclamation-triangle fs-1"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-3 h-100">
            <div className="card-body bg-gradient-warning text-white rounded-3 p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-1 opacity-75">High Risk Alerts</h6>
                  <h2 className="fw-bold mb-0">{stats.criticalAlerts}</h2>
                </div>
                <div className="opacity-50">
                  <i className="bi bi-shield-exclamation fs-1"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="card shadow-sm border-0 rounded-3">
            <div className="card-header bg-light">
              <h5 className="mb-0">Daily Alert Trend</h5>
            </div>
            <div className="card-body p-4">
              <LineChart width="100%" height={300} data={alertsByDay} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
                <Line type="monotone" dataKey="count" stroke="#6610f2" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card shadow-sm border-0 rounded-3">
            <div className="card-header bg-light">
              <h5 className="mb-0">Alerts by Severity</h5>
            </div>
            <div className="card-body p-4 d-flex justify-content-center">
              <PieChart width={300} height={250}>
                <Pie
                  data={alertsBySeverity}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  dataKey="value"
                >
                  {alertsBySeverity.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card shadow-sm border-0 rounded-3">
            <div className="card-header bg-light">
              <h5 className="mb-0">High Risk Users</h5>
            </div>
            <div className="card-body p-4">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Username</th>
                      <th>Alert Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.highRiskUsers.map((user, i) => (
                      <tr key={i}>
                        <td className="fw-semibold">{user.username}</td>
                        <td>
                          <span className={`badge ${user.count > 10 ? 'bg-danger' : user.count > 5 ? 'bg-warning' : 'bg-info'}`}>
                            {user.count}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card shadow-sm border-0 rounded-3">
            <div className="card-header bg-light">
              <h5 className="mb-0">Alerts by Department</h5>
            </div>
            <div className="card-body p-4">
              <BarChart width="100%" height={300} data={alertsByDepartment} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
                <Bar dataKey="value" fill="#6610f2" radius={[4, 4, 0, 0]} />
              </BarChart>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
