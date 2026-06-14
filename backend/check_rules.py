from app import create_app, db
from app.models import Rule

app = create_app()

with app.app_context():
    rules = Rule.query.all()
    for rule in rules:
        print(f"Rule: {rule.rule_id}, Condition: {rule.condition}, Enabled: {rule.enabled}")