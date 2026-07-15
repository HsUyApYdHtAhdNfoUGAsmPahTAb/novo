import os
import time
import uuid
import pytest
import requests
from datetime import datetime, timezone, timedelta
from pymongo import MongoClient

BASE_URL = os.environ['REACT_APP_BACKEND_URL'].rstrip('/') if 'REACT_APP_BACKEND_URL' in os.environ else None

# Fallback: read from frontend/.env if not exported
if not BASE_URL:
    from pathlib import Path
    env_path = Path('/app/frontend/.env')
    if env_path.exists():
        for line in env_path.read_text().splitlines():
            if line.startswith('REACT_APP_BACKEND_URL='):
                BASE_URL = line.split('=', 1)[1].strip().rstrip('/')
                break

MONGO_URL = 'mongodb://localhost:27017'
DB_NAME = 'test_database'


@pytest.fixture(scope='session')
def base_url():
    assert BASE_URL, 'REACT_APP_BACKEND_URL missing'
    return BASE_URL


@pytest.fixture(scope='session')
def mongo_db():
    client = MongoClient(MONGO_URL)
    db = client[DB_NAME]
    yield db
    client.close()


@pytest.fixture
def api_client():
    s = requests.Session()
    s.headers.update({'Content-Type': 'application/json'})
    return s


@pytest.fixture
def test_user_session(mongo_db):
    """Create a test user and session in MongoDB. Cleans up after test."""
    ts = int(time.time() * 1000)
    user_id = f'TEST_user_{ts}_{uuid.uuid4().hex[:6]}'
    session_token = f'TEST_session_{ts}_{uuid.uuid4().hex[:12]}'
    email = f'TEST_user_{ts}@example.com'

    mongo_db.users.insert_one({
        'user_id': user_id,
        'email': email,
        'name': 'Test User',
        'picture': 'https://via.placeholder.com/150',
        'created_at': datetime.now(timezone.utc).isoformat(),
    })
    mongo_db.user_sessions.insert_one({
        'user_id': user_id,
        'session_token': session_token,
        'expires_at': (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        'created_at': datetime.now(timezone.utc).isoformat(),
    })

    yield {'user_id': user_id, 'session_token': session_token, 'email': email}

    # Cleanup
    mongo_db.users.delete_one({'user_id': user_id})
    mongo_db.user_sessions.delete_one({'session_token': session_token})


@pytest.fixture
def auth_client(api_client, test_user_session):
    api_client.headers.update({'Authorization': f'Bearer {test_user_session["session_token"]}'})
    return api_client
