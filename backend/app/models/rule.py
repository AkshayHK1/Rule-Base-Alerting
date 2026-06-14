from app import db
from datetime import datetime

class Rule(db.Model):
    __tablename__ = 'rules'
    
    id = db.Column(db.Integer, primary_key=True)
    rule_id = db.Column(db.String(100), unique=True, nullable=False)
    condition = db.Column(db.Text, nullable=False)
    severity = db.Column(db.String(20), nullable=False)
    action = db.Column(db.String(50), nullable=False)
    enabled = db.Column(db.Boolean, default=True)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    alerts = db.relationship('Alert', backref='rule', lazy=True)
    exceptions = db.relationship('Exception', backref='rule', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'rule_id': self.rule_id,
            'condition': self.condition,
            'severity': self.severity,
            'action': self.action,
            'enabled': self.enabled,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
