from app import create_app, db
import os

app = create_app()

with app.app_context():
    # Drop all tables
    db.drop_all()
    print("Dropped all tables!")
    
    # Create all tables fresh
    db.create_all()
    print("Created all tables!")

print("Database reset complete!")
