from app import create_app, db
from app.models import AccessEvent
import csv
import os

app = create_app()

with app.app_context():
    # Check DB events
    print("=== Database Access Events ===")
    events = AccessEvent.query.limit(10).all()
    for event in events:
        print(f"User: {event.username}, Sensitivity: {event.data_sensitivity}, Time: {event.timestamp.hour}, Rowcount: {event.rowcount}")
    
    # Check CSV data
    print("\n=== CSV Sample Data ===")
    csv_path = os.path.join('..', 'sample_data', 'data_access_logs.csv')
    with open(csv_path, 'r') as f:
        reader = csv.DictReader(f)
        for i, row in enumerate(reader):
            print(f"Sensitivity: {row['resource_sensitivity']}, Time: {row['timestamp']}")
            if i > 10:
                break