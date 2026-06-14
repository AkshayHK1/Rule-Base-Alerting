from app import db
from datetime import datetime

class AccessEvent(db.Model):
    __tablename__ = 'access_events'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    username = db.Column(db.String(80), nullable=False)
    department = db.Column(db.String(100), nullable=False)
    timestamp = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    resource = db.Column(db.String(255), nullable=False)
    action = db.Column(db.String(50), nullable=False)
    data_sensitivity = db.Column(db.String(50), nullable=False)
    rowcount = db.Column(db.Integer, nullable=False, default=0)
    ip_address = db.Column(db.String(50), nullable=False)
    failed_attempts = db.Column(db.Integer, default=0)
    new_ip = db.Column(db.Boolean, default=False)
    
    alerts = db.relationship('Alert', backref='access_event', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'username': self.username,
            'department': self.department,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'resource': self.resource,
            'action': self.action,
            'data_sensitivity': self.data_sensitivity,
            'rowcount': self.rowcount,
            'ip_address': self.ip_address,
            'failed_attempts': self.failed_attempts,
            'new_ip': self.new_ip
        }
