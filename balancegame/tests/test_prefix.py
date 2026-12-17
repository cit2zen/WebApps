import os
import sys
import types
from pathlib import Path

os.environ.setdefault("SECRET_KEY", "test")
os.environ.setdefault("BALANCE_PASSWORD", "pw")
os.environ["UPLOAD_FOLDER"] = str(Path(__file__).parent / "_uploads")
os.environ.setdefault("DATABASE_URL", "postgresql://x/x")
os.environ["COOKIE_SECURE"] = "false"

# Postgres 없이 import: psycopg2.connect를 무해한 가짜로 대체
import psycopg2  # noqa: E402
from unittest import mock  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
with mock.patch.object(psycopg2, "connect", mock.MagicMock()):
    import app as appmod  # noqa: E402

import pytest  # noqa: E402


@pytest.fixture
def client():
    return appmod.app.test_client()


def login(client, **kw):
    return client.post("/login", data={"answer": "pw"}, **kw)


def test_legacy_host_mode_unchanged(client):
    r = client.get("/", headers={"Host": "balancegame-settings.cityzen.kr"})
    assert r.status_code == 302 and r.headers["Location"] == "/login"
    r = login(client, headers={"Host": "balancegame.cityzen.kr"})
    assert r.headers["Location"] == "/"
    c = r.headers["Set-Cookie"]
    assert c.startswith("session=") and "Path=/;" in c
    page = client.get("/", headers={"Host": "balancegame.cityzen.kr"}).get_data(as_text=True)
    assert 'window.BASE = ""' in page and 'href="/static/style.css' in page
    assert "//balancegame-settings.cityzen.kr/" in page
    c2 = appmod.app.test_client()
    h2 = {"Host": "balancegame-settings.cityzen.kr"}
    c2.post("/login", data={"answer": "pw"}, headers=h2)
    page = c2.get("/", headers=h2).get_data(as_text=True)
    assert 'data-tab="items"' in page


@pytest.mark.parametrize("prefix,settings", [("/balancegame", False), ("/balancegame-settings", True)])
def test_prefix_mode(client, prefix, settings):
    h = {"Host": "test.cityzen.kr", "X-Forwarded-Prefix": prefix}
    with client:
        client.get("/login", headers=h)
        assert appmod.is_settings_host() is settings
    r = client.get("/", headers=h)
    assert r.headers["Location"] == prefix + "/login"
    r = client.get("/login", headers=h)
    body = r.get_data(as_text=True)
    assert f'window.BASE = "{prefix}"' in body
    assert f'action="{prefix}/login"' in body
    assert f'href="{prefix}/static/style.css' in body
    r = login(client, headers=h)
    assert r.headers["Location"] == prefix + "/"
    c = r.headers["Set-Cookie"]
    name = "bg_" + prefix.strip("/").replace("-", "_") + "_session"
    assert c.startswith(name + "=") and f"Path={prefix}/" in c
    page = client.get("/", headers=h, environ_overrides={"SCRIPT_NAME": prefix}).get_data(as_text=True)
    assert f'href="{prefix}/logout"' in page
    other = "/balancegame/" if settings else "/balancegame-settings/"
    assert f'href="{other}"' in page
    assert (f'href="{prefix}/sets-manage"' in page) is settings


def test_cookies_do_not_collide(client):
    login(client, headers={"Host": "test.cityzen.kr", "X-Forwarded-Prefix": "/balancegame"})
    r = client.get("/", headers={"Host": "test.cityzen.kr", "X-Forwarded-Prefix": "/balancegame-settings"})
    assert r.headers["Location"] == "/balancegame-settings/login"
