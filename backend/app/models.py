import uuid
from datetime import datetime, timezone
from .extensions import db


def utcnow():
    return datetime.now(timezone.utc)


def gen_uuid():
    return str(uuid.uuid4())


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(180), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(30), default="member", nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)


class Board(db.Model):
    __tablename__ = "boards"
    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    title = db.Column(db.String(160), nullable=False)
    owner_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)
    columns = db.relationship(
        "Column", backref="board", cascade="all, delete-orphan", order_by="Column.order"
    )


class Column(db.Model):
    __tablename__ = "columns"
    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    board_id = db.Column(db.String(36), db.ForeignKey("boards.id"), nullable=False)
    title = db.Column(db.String(120), nullable=False)
    order = db.Column(db.Float, default=1000.0, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)
    cards = db.relationship(
        "Card", backref="column", cascade="all, delete-orphan", order_by="Card.order"
    )


class Card(db.Model):
    __tablename__ = "cards"
    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    column_id = db.Column(db.String(36), db.ForeignKey("columns.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, default="", nullable=False)
    assignee_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=True)
    order = db.Column(db.Float, default=1000.0, nullable=False)
    completed_at = db.Column(db.DateTime(timezone=True), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True)
    comments = db.relationship("Comment", backref="card", cascade="all, delete-orphan")


class Comment(db.Model):
    __tablename__ = "comments"
    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    card_id = db.Column(db.String(36), db.ForeignKey("cards.id"), nullable=False)
    author_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)


class Notification(db.Model):
    __tablename__ = "notifications"
    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    message = db.Column(db.String(255), nullable=False)
    is_read = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)