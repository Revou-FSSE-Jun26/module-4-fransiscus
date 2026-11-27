from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from ...extensions import db
from ...models import User

users_bp = Blueprint("users", __name__)


@users_bp.get("/me")
@jwt_required()
def current_user():
    user = db.session.get(User, get_jwt_identity())
    if not user:
        return jsonify({"error": "User tidak ditemukan"}), 404
    return jsonify({
        "data": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
        }
    }), 200


@users_bp.patch("/me")
@jwt_required()
def update_current_user():
    user = db.session.get(User, get_jwt_identity())
    if not user:
        return jsonify({"error": "User tidak ditemukan"}), 404

    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "name wajib diisi"}), 400

    user.name = name
    db.session.commit()
    return jsonify({
        "data": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
        }
    }), 200