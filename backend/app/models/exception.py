from app import db
from datetime import datetime

class Exception(db.Model):
    __tablename__ = 'exceptions'
    
    id = db.Column(db.Integer, primary_key=True)
    department = db.Column(db.String(100), nullable=False)
    rule_id = db.Column(db.String(100), db.ForeignKey('rules.rule_id'), nullable=False)
    allowed_day = db.Column(db.String(20), nullable=True)
    allowed_resource = db.Column(db.String(255), nullable=True)
    allowed_user = db.Column(db.String(80), nullable=True)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'department': self.department,
            'rule_id': self.rule_id,
            'allowed_day': self.allowed_day,
            'allowed_resource': self.allowed_resource,
            'allowed_user': self.allowed_user,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
