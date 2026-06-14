from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.models import Alert
from app import db

bp = Blueprint('alerts', __name__, url_prefix='/api')

@bp.route('/alerts', methods=['GET'])
@jwt_required()
def get_alerts():
    user_id = request.args.get('user_id')
    if user_id:
        alerts = Alert.query.filter_by(user_id=user_id).order_by(Alert.timestamp.desc()).all()
    else:
        alerts = Alert.query.order_by(Alert.timestamp.desc()).all()
    return jsonify([a.to_dict() for a in alerts])

@bp.route('/alerts/<int:id>', methods=['PUT'])
@jwt_required()
def update_alert(id):
    data = request.get_json()
    alert = Alert.query.get_or_404(id)
    
    alert.status = data.get('status', alert.status)
    alert.investigation_notes = data.get('investigation_notes', alert.investigation_notes)
    
    db.session.commit()
    
    return jsonify(alert.to_dict())
