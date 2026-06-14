from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.models import Exception
from app import db

bp = Blueprint('exceptions', __name__, url_prefix='/api')

@bp.route('/exceptions', methods=['GET'])
@jwt_required()
def get_exceptions():
    exceptions = Exception.query.all()
    return jsonify([e.to_dict() for e in exceptions])

@bp.route('/exceptions', methods=['POST'])
@jwt_required()
def create_exception():
    data = request.get_json()
    
    exc = Exception(
        department=data['department'],
        rule_id=data['rule_id'],
        allowed_day=data.get('allowed_day'),
        allowed_resource=data.get('allowed_resource'),
        allowed_user=data.get('allowed_user'),
        description=data.get('description')
    )
    
    db.session.add(exc)
    db.session.commit()
    
    return jsonify(exc.to_dict()), 201

@bp.route('/exceptions/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_exception(id):
    exc = Exception.query.get_or_404(id)
    db.session.delete(exc)
    db.session.commit()
    
    return jsonify({'message': 'Exception deleted successfully'})
