from app import create_app, db
from app.models import User, Rule
import bcrypt
from datetime import datetime

app = create_app()

with app.app_context():
    db.create_all()
    
    if User.query.count() == 0:
        admin_password = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        analyst_password = bcrypt.hashpw('analyst123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        employee_password = bcrypt.hashpw('employee123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        users = [
            User(username='admin', email='admin@company.com', password_hash=admin_password, role='Admin', department='IT'),
            User(username='analyst', email='analyst@company.com', password_hash=analyst_password, role='Security Analyst', department='Security'),
            User(username='john', email='john@company.com', password_hash=employee_password, role='Employee', department='Finance'),
            User(username='jane', email='jane@company.com', password_hash=employee_password, role='Employee', department='HR')
        ]
        
        for user in users:
            db.session.add(user)
        
        db.session.commit()
    
    if Rule.query.count() == 0:
        rules = [
            Rule(
                rule_id='off_hours_high_data',
                condition="not (access_time >= 8 and access_time <= 18) and data_sensitivity=='high'",
                severity='high',
                action='alert',
                enabled=True,
                description='Access to high sensitivity data outside business hours'
            ),
            Rule(
                rule_id='bulk_export',
                condition='rowcount > 10000',
                severity='medium',
                action='alert',
                enabled=True,
                description='Bulk export of more than 10,000 records'
            ),
            Rule(
                rule_id='multiple_failed_logins',
                condition='failed_attempts > 2',
                severity='high',
                action='alert',
                enabled=True,
                description='More than 2 failed login attempts'
            ),
            Rule(
                rule_id='unusual_ip',
                condition='new_ip == True',
                severity='medium',
                action='alert',
                enabled=True,
                description='Access from a new IP address'
            )
        ]
        
        for rule in rules:
            db.session.add(rule)
        
        db.session.commit()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
