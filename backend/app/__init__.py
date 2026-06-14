from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

db = SQLAlchemy()
jwt = JWTManager()

def create_app():
    app = Flask(__name__)
    
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')
    app.config['JWT_SECRET_KEY'] = os.getenv('SECRET_KEY')
    
    db.init_app(app)
    jwt.init_app(app)
    CORS(app)
    
    from app.routes import auth, events, rules, exceptions, alerts, reports, users
    app.register_blueprint(auth.bp)
    app.register_blueprint(events.bp)
    app.register_blueprint(rules.bp)
    app.register_blueprint(exceptions.bp)
    app.register_blueprint(alerts.bp)
    app.register_blueprint(reports.bp)
    app.register_blueprint(users.bp)
    
    return app
