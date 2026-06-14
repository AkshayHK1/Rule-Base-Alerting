from app import db
from datetime import datetime

class Report(db.Model):
    __tablename__ = 'reports'
    
    id = db.Column(db.Integer, primary_key=True)
    report_date = db.Column(db.Date, nullable=False)
    period = db.Column(db.String(20), default='day')
    report_name = db.Column(db.String(255), nullable=True)
    total_events = db.Column(db.Integer, default=0)
    total_alerts = db.Column(db.Integer, default=0)
    critical_alerts = db.Column(db.Integer, default=0)
    high_alerts = db.Column(db.Integer, default=0)
    medium_alerts = db.Column(db.Integer, default=0)
    low_alerts = db.Column(db.Integer, default=0)
    top_risky_users = db.Column(db.JSON, nullable=True)
    most_triggered_rules = db.Column(db.JSON, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'report_date': self.report_date.isoformat() if self.report_date else None,
            'period': self.period,
            'report_name': self.report_name,
            'total_events': self.total_events,
            'total_alerts': self.total_alerts,
            'critical_alerts': self.critical_alerts,
            'high_alerts': self.high_alerts,
            'medium_alerts': self.medium_alerts,
            'low_alerts': self.low_alerts,
            'top_risky_users': self.top_risky_users,
            'most_triggered_rules': self.most_triggered_rules,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
