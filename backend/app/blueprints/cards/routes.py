from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from ...extensions import db
from ...models import Card, Column, Notification, utcnow

cards_bp = Blueprint("cards", __name__)


def _serialize_card(card: Card):
    return {
        "id": card.id,
        "column_id": card.column_id,
        "title": card.title,
        "description": card.description,
        "assignee_id": card.assignee_id,
        "order": float(card.order) if card.order is not None else 1000.0,
        "completed_at": card.completed_at.isoformat() if card.completed_at else None,
        "created_at": card.created_at.isoformat() if card.created_at else None,
        "updated_at": card.updated_at.isoformat() if card.updated_at else None,
        "deleted_at": card.deleted_at.isoformat() if card.deleted_at else None,
    }


@cards_bp.post("/columns/<column_id>/cards")
@jwt_required()
def create_card(column_id):
    col = db.session.get(Column, column_id)
    if not col:
        return jsonify({"error": "Column tidak ditemukan"}), 404

    data = request.get_json() or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "title kartu wajib diisi"}), 400

    order = float(data.get("order", (len(col.cards) + 1) * 1000.0))
    if order < 0:
        return jsonify({"error": "order tidak boleh negatif"}), 400

    assignee_id = data.get("assignee_id") or get_jwt_identity()

    card = Card(
        column_id=col.id,
        title=title,
        description=data.get("description") or "",
        assignee_id=assignee_id,
        order=order,
    )
    db.session.add(card)
    db.session.flush()

    if assignee_id:
        db.session.add(Notification(user_id=assignee_id, message=f"Kartu baru: {card.title}"))

    db.session.commit()
    return jsonify({"data": _serialize_card(card)}), 201


@cards_bp.patch("/cards/<card_id>/position")
@jwt_required()
def update_card_position(card_id):
    card = Card.query.filter_by(id=card_id, deleted_at=None).first()
    if not card:
        return jsonify({"error": "Card tidak ditemukan"}), 404

    data = request.get_json() or {}
    if "order" not in data or data["order"] is None:
        return jsonify({"error": "order wajib diisi"}), 400

    try:
        new_order = float(data["order"])
    except (TypeError, ValueError):
        return jsonify({"error": "order harus berupa angka"}), 400

    if new_order < 0:
        return jsonify({"error": "order tidak boleh negatif"}), 400

    if "column_id" in data and data["column_id"]:
        target_col = db.session.get(Column, data["column_id"])
        if not target_col:
            return jsonify({"error": "Target column tidak ditemukan"}), 404
        card.column_id = target_col.id

    card.order = new_order
    db.session.commit()
    return jsonify({"data": _serialize_card(card)}), 200