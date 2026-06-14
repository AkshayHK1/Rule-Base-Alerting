from app import create_app, db
from app.models import User, Rule, AccessEvent, Alert
from app.utils.rule_engine import RuleEngine
import bcrypt
from datetime import datetime
import csv
import os
import random

app = create_app()

def main():
    with app.app_context():
        print("Dropping all tables...")
        db.drop_all()
        
        print("Creating all tables...")
        db.create_all()
        
        # Create default admin users
        print("Creating default admin users...")
        users = [
            User(username='admin', email='admin@company.com', password_hash=bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8'), role='Admin', department='IT'),
            User(username='analyst', email='analyst@company.com', password_hash=bcrypt.hashpw('analyst123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8'), role='Security Analyst', department='Security'),
            User(username='john', email='john@company.com', password_hash=bcrypt.hashpw('employee123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8'), role='Employee', department='Finance'),
            User(username='jane', email='jane@company.com', password_hash=bcrypt.hashpw('employee123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8'), role='Employee', department='HR')
        ]
        for user in users:
            db.session.add(user)
        db.session.commit()
        
        # Create default rules
        print("Creating default rules...")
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
        
        # Import users from user_profiles.csv
        print("Importing users from CSV...")
        users_csv_path = os.path.join('..', 'sample_data', 'user_profiles.csv')
        if os.path.exists(users_csv_path):
            existing_usernames = {u.username for u in User.query.all()}
            with open(users_csv_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    if row['username'] not in existing_usernames:
                        hashed_pw = bcrypt.hashpw('password123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
                        user = User(
                            username=row['username'],
                            email=row['email'],
                            password_hash=hashed_pw,
                            role='admin' if row['privilege_level'] == 'admin' else 'user',
                            department=row['department']
                        )
                        db.session.add(user)
                        existing_usernames.add(row['username'])
            db.session.commit()
        else:
            print(f"Warning: {users_csv_path} not found")
        
        # Import access events from data_access_logs.csv
        print("Importing access events from CSV...")
        events_csv_path = os.path.join('..', 'sample_data', 'data_access_logs.csv')
        rule_engine = RuleEngine()
        alert_count = 0
        user_map = {u.username: u for u in User.query.all()}
        user_failed_attempts = {}
        
        if os.path.exists(events_csv_path):
            with open(events_csv_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    username = row['username']
                    if username not in user_map:
                        continue
                    
                    user = user_map[username]
                    
                    try:
                        timestamp = datetime.strptime(row['timestamp'], '%Y-%m-%d %H:%M:%S')
                    except ValueError:
                        continue
                    
                    # Update failed attempts count
                    if username not in user_failed_attempts:
                        user_failed_attempts[username] = 0
                    
                    if row['status'] == 'failure':
                        user_failed_attempts[username] += 1
                    else:
                        user_failed_attempts[username] = 0
                    
                    # Random rowcount for export events
                    rowcount = random.randint(1, 15000) if row['action'] == 'export_data' else 1
                    
                    event = AccessEvent(
                        user_id=user.id,
                        username=username,
                        department=user.department,
                        timestamp=timestamp,
                        resource=row['resource'],
                        action=row['action'],
                        data_sensitivity=row['resource_sensitivity'],
                        rowcount=rowcount,
                        ip_address=row['source_ip'],
                        failed_attempts=user_failed_attempts[username],
                        new_ip=random.random() < 0.05
                    )
                    db.session.add(event)
                    db.session.flush()  # Get event ID
                    
                    # Generate alerts
                    alert_data = rule_engine.evaluate_event(event)
                    for alert_info in alert_data:
                        alert = Alert(
                            user_id=event.user_id,
                            rule_id=alert_info['rule_id'],
                            access_event_id=event.id,
                            severity=alert_info['severity'],
                            status='open'
                        )
                        db.session.add(alert)
                        alert_count += 1
            db.session.commit()
        else:
            print(f"Warning: {events_csv_path} not found")
        
        print("\n✅ Database initialized successfully!")
        print(f" - Users: {User.query.count()}")
        print(f" - Rules: {Rule.query.count()}")
        print(f" - Access Events: {AccessEvent.query.count()}")
        print(f" - Alerts: {alert_count}")

if __name__ == "__main__":
    main()
