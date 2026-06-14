from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.models import Rule
from app import db

bp = Blueprint('rules', __name__, url_prefix='/api')

@bp.route('/rules', methods=['GET'])
@jwt_required()
def get_rules():
    rules = Rule.query.all()
    return jsonify([r.to_dict() for r in rules])

@bp.route('/rules', methods=['POST'])
@jwt_required()
def create_rule():
    data = request.get_json()
    
    rule = Rule(
        rule_id=data['rule_id'],
        condition=data['condition'],
        severity=data['severity'],
        action=data['action'],
        enabled=data.get('enabled', True),
        description=data.get('description', '')
    )
    
    db.session.add(rule)
    db.session.commit()
    
    return jsonify(rule.to_dict()), 201

@bp.route('/rules/<int:id>', methods=['PUT'])
@jwt_required()
def update_rule(id):
    data = request.get_json()
    rule = Rule.query.get_or_404(id)
    
    rule.condition = data.get('condition', rule.condition)
    rule.severity = data.get('severity', rule.severity)
    rule.action = data.get('action', rule.action)
    rule.enabled = data.get('enabled', rule.enabled)
    rule.description = data.get('description', rule.description)
    
    db.session.commit()
    
    return jsonify(rule.to_dict())

@bp.route('/rules/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_rule(id):
    rule = Rule.query.get_or_404(id)
    db.session.delete(rule)
    db.session.commit()
    
    return jsonify({'message': 'Rule deleted successfully'})
