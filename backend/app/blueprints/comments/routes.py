from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from ...extensions import db
from ...models import Card, Comment

comments_bp = Blueprint("comments", __name__)


@comments_bp.get("/cards/<card_id>/comments")
@jwt_required()
def list_comments(card_id):
    card = Card.query.filter_by(id=card_id, deleted_at=None).first()
    if not card:
        return jsonify({"error": "Card tidak ditemukan"}), 404

    items = [
        {
            "id": c.id,
            "card_id": c.card_id,
            "author_id": c.author_id,
            "content": c.content,
            "created_at": c.created_at.isoformat() if c.created_at else None,
        }
        for c in Comment.query.filter_by(card_id=card.id).order_by(Comment.created_at.asc()).all()
    ]
    return jsonify({"data": items}), 200


@comments_bp.post("/cards/<card_id>/comments")
@jwt_required()
def create_comment(card_id):
    card = Card.query.filter_by(id=card_id, deleted_at=None).first()
    if not card:
        return jsonify({"error": "Card tidak ditemukan"}), 404

    data = request.get_json() or {}
    content = (data.get("content") or "").strip()
    if not content:
        return jsonify({"error": "content komentar wajib diisi"}), 400

    comment = Comment(card_id=card.id, author_id=get_jwt_identity(), content=content)
    db.session.add(comment)
    db.session.commit()

    return jsonify({
        "data": {
            "id": comment.id,
            "card_id": comment.card_id,
            "author_id": comment.author_id,
            "content": comment.content,
            "created_at": comment.created_at.isoformat() if comment.created_at else None,
        }
    }), 201