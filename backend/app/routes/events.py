from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import AccessEvent, User, Alert
from app.utils.rule_engine import RuleEngine
from app import db
from datetime import datetime

bp = Blueprint('events', __name__, url_prefix='/api')

@bp.route('/events', methods=['POST'])
@jwt_required()
def create_event():
    data = request.get_json()
    
    event = AccessEvent(
        user_id=data['user_id'],
        username=data['username'],
        department=data['department'],
        timestamp=datetime.fromisoformat(data['timestamp']) if 'timestamp' in data else datetime.utcnow(),
        resource=data['resource'],
        action=data['action'],
        data_sensitivity=data['data_sensitivity'],
        rowcount=data['rowcount'],
        ip_address=data['ip_address'],
        failed_attempts=data.get('failed_attempts', 0),
        new_ip=data.get('new_ip', False)
    )
    
    db.session.add(event)
    db.session.commit()
    
    rule_engine = RuleEngine()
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
    
    db.session.commit()
    
    # Auto-block user if:
    # 1. High severity alert, OR
    # 2. 3+ total alerts (high-risk)
    user = User.query.get(event.user_id)
    if user and not user.is_blocked:
        total_alerts = Alert.query.filter_by(user_id=event.user_id).count()
        has_high_severity = any(a['severity'] == 'high' for a in alert_data)
        
        if has_high_severity or total_alerts >= 3:
            user.is_blocked = True
            db.session.commit()
    
    return jsonify(event.to_dict()), 201

@bp.route('/events', methods=['GET'])
@jwt_required()
def get_events():
    events = AccessEvent.query.order_by(AccessEvent.timestamp.desc()).limit(1000).all()
    return jsonify([e.to_dict() for e in events])
