from app import create_app, db
from app.models import AccessEvent, User, Alert
from app.utils.rule_engine import RuleEngine
from datetime import datetime
import csv
import os
import bcrypt
import random

app = create_app()

with app.app_context():
    # Import users from user_profiles.csv
    users_csv_path = os.path.join('..', 'sample_data', 'user_profiles.csv')
    with open(users_csv_path, 'r') as f:
        reader = csv.DictReader(f)
        existing_usernames = {u.username for u in User.query.all()}
        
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
        print(f"Imported {len(existing_usernames)} users!")
    
    # Now import access events from data_access_logs.csv
    events_csv_path = os.path.join('..', 'sample_data', 'data_access_logs.csv')
    
    rule_engine = RuleEngine()
    alert_count = 0
    user_map = {u.username: u for u in User.query.all()}
    # Track failed attempts per user
    user_failed_attempts = {}
    
    with open(events_csv_path, 'r') as f:
        reader = csv.DictReader(f)
        
        for row in reader:
            username = row['username']
            if username not in user_map:
                continue  # Skip users we don't have
            
            user = user_map[username]
            
            # Parse timestamp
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
            
            # Random rowcount for bulk detection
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
                new_ip=random.random() < 0.05  # 5% chance of new IP
            )
            
            db.session.add(event)
            db.session.flush()  # get event.id without committing
            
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
        print(f"Imported sample events and {alert_count} alerts!")
