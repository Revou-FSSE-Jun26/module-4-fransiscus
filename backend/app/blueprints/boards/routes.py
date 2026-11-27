from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from ...extensions import db
from ...models import Board

boards_bp = Blueprint("boards", __name__, url_prefix="/boards")


def _serialize_board(board: Board, include_tree: bool = False):
    payload = {
        "id": board.id,
        "title": board.title,
        "owner_id": board.owner_id,
        "created_at": board.created_at.isoformat() if board.created_at else None,
    }
    if include_tree:
        payload["columns"] = [
            {
                "id": col.id,
                "board_id": col.board_id,
                "title": col.title,
                "order": col.order,
                "cards": [
                    {
                        "id": card.id,
                        "column_id": card.column_id,
                        "title": card.title,
                        "description": card.description,
                        "assignee_id": card.assignee_id,
                        "order": card.order,
                        "completed_at": card.completed_at.isoformat() if card.completed_at else None,
                    }
                    for card in col.cards
                    if card.deleted_at is None
                ],
            }
            for col in board.columns
        ]
    return payload


@boards_bp.get("")
@jwt_required()
def list_boards():
    user_id = get_jwt_identity()
    boards = Board.query.filter_by(owner_id=user_id).order_by(Board.created_at.desc()).all()
    return jsonify({"data": [_serialize_board(b) for b in boards]}), 200


@boards_bp.post("")
@jwt_required()
def create_board():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "title board wajib diisi"}), 400

    board = Board(title=title, owner_id=user_id)
    db.session.add(board)
    db.session.commit()
    return jsonify({"data": _serialize_board(board, include_tree=True)}), 201


@boards_bp.get("/<board_id>")
@jwt_required()
def get_board(board_id):
    board = Board.query.get(board_id)
    if not board:
        return jsonify({"error": "Board tidak ditemukan"}), 404
    return jsonify({"data": _serialize_board(board, include_tree=True)}), 200