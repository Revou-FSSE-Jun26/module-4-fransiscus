import uuid
import pytest
from app import create_app
from app.extensions import db


@pytest.fixture
def client_ctx():
    app = create_app()
    app.config["TESTING"] = True
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
    with app.app_context():
        db.create_all()
        client = app.test_client()
        yield client
        db.session.remove()
        db.drop_all()


def test_health_auth_boards_columns_cards_and_position(client_ctx):
    client = client_ctx

    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.get_json()["data"]["status"] == "ok"

    reg = client.post(
        "/api/auth/register",
        json={"name": "Frans", "email": "frans@revotask.id", "password": "secret123"},
    )
    assert reg.status_code == 201
    token = reg.get_json()["data"]["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    me = client.get("/api/users/me", headers=headers)
    assert me.status_code == 200
    assert "password_hash" not in me.get_json()["data"]

    patch_me = client.patch("/api/users/me", json={"name": "Fransiscus Halim"}, headers=headers)
    assert patch_me.status_code == 200
    assert patch_me.get_json()["data"]["name"] == "Fransiscus Halim"

    board_res = client.post("/api/boards", json={"title": "Sprint 1"}, headers=headers)
    assert board_res.status_code == 201
    board_id = board_res.get_json()["data"]["id"]

    col1_id = client.post(
        f"/api/boards/{board_id}/columns", json={"title": "To Do", "order": 1000.0}, headers=headers
    ).get_json()["data"]["id"]
    col2_id = client.post(
        f"/api/boards/{board_id}/columns", json={"title": "Done", "order": 2000.0}, headers=headers
    ).get_json()["data"]["id"]

    card_res = client.post(
        f"/api/columns/{col1_id}/cards",
        json={"title": "Setup CI/CD", "description": "Railway + Vercel"},
        headers=headers,
    )
    assert card_res.status_code == 201
    card_data = card_res.get_json()["data"]
    assert uuid.UUID(card_data["id"])
    assert isinstance(card_data["order"], float)
    assert "created_at" in card_data and "updated_at" in card_data and "deleted_at" in card_data

    # Validasi CardPositionSchema: order negatif harus 400
    bad_pos = client.patch(
        f"/api/cards/{card_data['id']}/position",
        json={"column_id": col2_id, "order": -5.0},
        headers=headers,
    )
    assert bad_pos.status_code == 400

    # Pindah kartu ke kolom 2 dengan order float positif
    good_pos = client.patch(
        f"/api/cards/{card_data['id']}/position",
        json={"column_id": col2_id, "order": 1500.5},
        headers=headers,
    )
    assert good_pos.status_code == 200
    assert good_pos.get_json()["data"]["column_id"] == col2_id
    assert good_pos.get_json()["data"]["order"] == 1500.5

    # Analitik papan & notifikasi
    analytics = client.get(f"/api/boards/{board_id}/analytics", headers=headers)
    assert analytics.status_code == 200
    assert "cards_per_column" in analytics.get_json()["data"]

    notifs = client.get("/api/notifications?page=1&per_page=10", headers=headers)
    assert notifs.status_code == 200
    assert "items" in notifs.get_json()["data"]