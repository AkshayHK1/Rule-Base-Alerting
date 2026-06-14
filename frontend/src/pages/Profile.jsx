const Profile = ({ user }) => {
  return (
    <div>
      <h1>Profile</h1>
      
      <div className="card mt-4" style={{ maxWidth: '500px' }}>
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label fw-bold">Username</label>
            <p>{user.username}</p>
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Email</label>
            <p>{user.email}</p>
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Role</label>
            <p>
              <span className={`badge ${user.role === 'Admin' ? 'bg-danger' : user.role === 'Security Analyst' ? 'bg-warning' : 'bg-secondary'}`}>
                {user.role}
              </span>
            </p>
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Department</label>
            <p>{user.department || '-'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
