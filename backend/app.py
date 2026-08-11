from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from models.db import db
from routes.auth import auth_bp
from routes.interview import interview_bp
from routes.resume import resume_bp
from routes.analytics import analytics_bp

app = Flask(__name__)
app.config.from_object(Config)

CORS(app, origins=["http://localhost:3000"], supports_credentials=True)
JWTManager(app)
db.init_app(app)

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(interview_bp, url_prefix="/api/interview")
app.register_blueprint(resume_bp, url_prefix="/api/resume")
app.register_blueprint(analytics_bp, url_prefix="/api/analytics")

with app.app_context():
    db.create_all()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
