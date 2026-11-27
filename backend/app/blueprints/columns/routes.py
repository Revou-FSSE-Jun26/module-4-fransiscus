from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from ...extensions import db
from ...models import Board, Column

columns_bp = Blueprint("columns", __name__)


@columns_bp.post("/boards/<board_id>/columns")
@jwt_required()
def create_column(board_id):
    board = Board.query.get(board_id)
    if not board:
        return jsonify({"error": "Board tidak ditemukan"}), 404

    data = request.get_json() or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "title kolom wajib diisi"}), 400

    order = float(data.get("order", (len(board.columns) + 1) * 1000.0))
    col = Column(board_id=board.id, title=title, order=order)
    db.session.add(col)
    db.session.commit()

    return jsonify({
        "data": {
            "id": col.id,
            "board_id": col.board_id,
            "title": col.title,
            "order": col.order,
            "cards": [],
        }
    }), 201