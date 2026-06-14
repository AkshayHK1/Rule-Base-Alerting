from app import db
from datetime import datetime

class Alert(db.Model):
    __tablename__ = 'alerts'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    rule_id = db.Column(db.String(100), db.ForeignKey('rules.rule_id'), nullable=False)
    access_event_id = db.Column(db.Integer, db.ForeignKey('access_events.id'), nullable=False)
    severity = db.Column(db.String(20), nullable=False)
    status = db.Column(db.String(50), default='open')
    investigation_notes = db.Column(db.Text, nullable=True)
    timestamp = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'rule_id': self.rule_id,
            'access_event_id': self.access_event_id,
            'severity': self.severity,
            'status': self.status,
            'investigation_notes': self.investigation_notes,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'username': self.user.username if self.user else None,
            'rule_description': self.rule.description if self.rule else None
        }
