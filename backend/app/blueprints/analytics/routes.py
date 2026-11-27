from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from ...extensions import db
from ...models import Board, Card, Column

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.get("/boards/<board_id>/analytics")
@jwt_required()
def board_analytics(board_id):
    board = db.session.get(Board, board_id)
    if not board:
        return jsonify({"error": "Board tidak ditemukan"}), 404

    cards_per_column = []
    total_cards = 0
    completed_cards = 0

    for col in board.columns:
        active_cards = [c for c in col.cards if c.deleted_at is None]
        count = len(active_cards)
        total_cards += count
        completed_cards += sum(1 for c in active_cards if c.completed_at is not None)
        cards_per_column.append({
            "column_id": col.id,
            "column_title": col.title,
            "count": count,
        })

    return jsonify({
        "data": {
            "board_id": board.id,
            "cards_per_column": cards_per_column,
            "total_cards": total_cards,
            "completed_cards": completed_cards,
        }
    }), 200