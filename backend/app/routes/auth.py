from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from app.models import User
from app import db
import bcrypt
from datetime import datetime, timedelta

bp = Blueprint('auth', __name__, url_prefix='/api')

@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    user = User.query.filter_by(username=data['username']).first()
    
    if not user:
        return jsonify({'error': 'Invalid credentials'}), 401
    
    if user.is_blocked:
        return jsonify({'error': 'Your account has been blocked. Please contact an administrator to unblock your account.'}), 403
    
    if not bcrypt.checkpw(data['password'].encode('utf-8'), user.password_hash.encode('utf-8')):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # Update last_login time
    user.last_login = datetime.utcnow()
    db.session.commit()
    
    access_token = create_access_token(identity=str(user.id), expires_delta=timedelta(days=1))
    
    return jsonify({
        'access_token': access_token,
        'user': user.to_dict()
    })
