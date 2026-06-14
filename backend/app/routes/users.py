from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import User, Alert
from app import db
import bcrypt
from sqlalchemy import func

bp = Blueprint('users', __name__, url_prefix='/api')

@bp.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    users = User.query.all()
    return jsonify([u.to_dict() for u in users])

@bp.route('/users/high-risk', methods=['GET'])
@jwt_required()
def get_high_risk_users():
    # Get users with 3 or more high/medium severity alerts
    user_alerts = db.session.query(
        Alert.user_id,
        func.count(Alert.id).label('alert_count')
    ).group_by(Alert.user_id).all()
    
    high_risk_user_ids = [ua[0] for ua in user_alerts if ua[1] >= 3]
    high_risk_users = User.query.filter(User.id.in_(high_risk_user_ids)).all()
    
    # Include alert count in response
    result = []
    for user in high_risk_users:
        user_dict = user.to_dict()
        alert_count = next(ua[1] for ua in user_alerts if ua[0] == user.id)
        user_dict['alert_count'] = alert_count
        result.append(user_dict)
    
    return jsonify(result)

@bp.route('/users/<int:id>/block', methods=['PUT'])
@jwt_required()
def block_user(id):
    user = User.query.get_or_404(id)
    user.is_blocked = True
    db.session.commit()
    return jsonify(user.to_dict())

@bp.route('/users/<int:id>/unblock', methods=['PUT'])
@jwt_required()
def unblock_user(id):
    user = User.query.get_or_404(id)
    user.is_blocked = False
    db.session.commit()
    return jsonify(user.to_dict())

@bp.route('/users', methods=['POST'])
@jwt_required()
def create_user():
    data = request.get_json()
    
    password_hash = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    user = User(
        username=data['username'],
        email=data['email'],
        password_hash=password_hash,
        role=data['role'],
        department=data.get('department')
    )
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify(user.to_dict()), 201

@bp.route('/users/<int:id>', methods=['PUT'])
@jwt_required()
def update_user(id):
    data = request.get_json()
    user = User.query.get_or_404(id)
    
    user.username = data.get('username', user.username)
    user.email = data.get('email', user.email)
    user.role = data.get('role', user.role)
    user.department = data.get('department', user.department)
    user.is_blocked = data.get('is_blocked', user.is_blocked)
    
    if 'password' in data:
        user.password_hash = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    db.session.commit()
    
    return jsonify(user.to_dict())

@bp.route('/users/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_user(id):
    user = User.query.get_or_404(id)
    db.session.delete(user)
    db.session.commit()
    
    return jsonify({'message': 'User deleted successfully'})
