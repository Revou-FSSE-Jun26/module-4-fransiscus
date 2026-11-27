import os
from flask import Flask, jsonify
from flask_jwt_extended.exceptions import JWTExtendedException
from werkzeug.exceptions import HTTPException
from .extensions import db, migrate, jwt, cors


def create_app(test_config: dict | None = None) -> Flask:
    app = Flask(__name__, instance_relative_config=True)

    os.makedirs(app.instance_path, exist_ok=True)
    default_db_path = os.path.join(app.instance_path, "revotask.db")
    database_url = os.environ.get("DATABASE_URL", f"sqlite:///{default_db_path}")

    # Normalisasi postgres:// menjadi postgresql:// bila memakai driver SQLAlchemy
    if database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql://", 1)

    app.config.from_mapping(
        SECRET_KEY=os.environ.get("SECRET_KEY", "dev-secret-key-change-in-prod"),
        JWT_SECRET_KEY=os.environ.get("JWT_SECRET_KEY", "dev-jwt-secret-change-in-prod"),
        SQLALCHEMY_DATABASE_URI=database_url,
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JSON_SORT_KEYS=False,
    )

    if test_config:
        app.config.update(test_config)

    # Inisialisasi ekstensi
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": os.environ.get("CORS_ORIGINS", "*")}},
        supports_credentials=True,
    )

    # Pastikan model terdaftar sebelum migrasi / query
    from . import models  # noqa: F401

    # Health check endpoint
    @app.get("/api/health")
    def health_check():
        return jsonify({"data": {"status": "ok"}}), 200

    # Registrasi 8 blueprint utama
    from .blueprints.auth.routes import auth_bp
    from .blueprints.boards.routes import boards_bp
    from .blueprints.columns.routes import columns_bp
    from .blueprints.cards.routes import cards_bp
    from .blueprints.comments.routes import comments_bp
    from .blueprints.notifications.routes import notifications_bp
    from .blueprints.analytics.routes import analytics_bp
    from .blueprints.users.routes import users_bp

    blueprint_prefixes = [
        (auth_bp, "/api/auth"),
        (boards_bp, "/api/boards"),
        (columns_bp, "/api"),
        (cards_bp, "/api"),
        (comments_bp, "/api"),
        (notifications_bp, "/api/notifications"),
        (analytics_bp, "/api"),
        (users_bp, "/api/users"),
    ]
    for bp, prefix in blueprint_prefixes:
        if bp.name not in app.blueprints:
            app.register_blueprint(bp, url_prefix=prefix)

    # Penanganan error terpusat
    @jwt.unauthorized_loader
    def missing_token_callback(reason: str):
        return jsonify({"error": f"Token autentikasi diperlukan: {reason}"}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(reason: str):
        return jsonify({"error": f"Token autentikasi tidak valid: {reason}"}), 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"error": "Token autentikasi sudah kedaluwarsa"}), 401

    @app.errorhandler(HTTPException)
    def handle_http_exception(err: HTTPException):
        return jsonify({"error": err.description or err.name}), err.code or 500

    @app.errorhandler(JWTExtendedException)
    def handle_jwt_exception(err: JWTExtendedException):
        return jsonify({"error": str(err)}), 401

    @app.errorhandler(Exception)
    def handle_unexpected_exception(err: Exception):
        db.session.rollback()
        if app.debug or app.testing:
            return jsonify({"error": str(err)}), 500
        return jsonify({"error": "Terjadi kesalahan internal pada server"}), 500

    return app