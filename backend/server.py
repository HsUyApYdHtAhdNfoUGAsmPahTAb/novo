from fastapi import FastAPI, APIRouter, HTTPException, Request, Response
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# N8N webhook (test URL provided by user)
N8N_WEBHOOK_URL = os.environ.get(
    'N8N_WEBHOOK_URL',
    'https://projetoprecollege.app.n8n.cloud/webhook-test/706d04e5-1670-4759-bea4-b7b019b3ae9c'
)

EMERGENT_AUTH_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ============ Models ============
class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None


class ChatMessage(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str


# ============ Auth Helpers ============
async def get_current_user(request: Request) -> User:
    """Extract user from session_token (cookie first, then Authorization header)."""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            session_token = auth[7:]
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token}, {"_id": 0}
    )
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")

    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")

    user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user_doc)


# ============ Routes ============
@api_router.get("/")
async def root():
    return {"message": "Eduka API", "status": "ok"}


@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    """Exchange session_id (from Emergent Auth redirect) for session_token."""
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")

    async with httpx.AsyncClient(timeout=15.0) as hc:
        r = await hc.get(EMERGENT_AUTH_URL, headers={"X-Session-ID": session_id})
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session_id")
    data = r.json()

    email = data["email"]
    name = data.get("name", email)
    picture = data.get("picture")
    session_token = data["session_token"]

    # Upsert user
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": name, "picture": picture}},
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })

    # Save session (7 days)
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.update_one(
        {"session_token": session_token},
        {"$set": {
            "user_id": user_id,
            "session_token": session_token,
            "expires_at": expires_at.isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }},
        upsert=True,
    )

    # Set httpOnly cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        max_age=7 * 24 * 60 * 60,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
    )

    return {
        "user_id": user_id,
        "email": email,
        "name": name,
        "picture": picture,
    }


@api_router.get("/auth/me")
async def auth_me(request: Request):
    user = await get_current_user(request)
    return user


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            session_token = auth[7:]
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/", samesite="none", secure=True)
    return {"ok": True}


def _extract_reply(payload) -> str:
    """Extract text from N8N response (handles multiple common shapes)."""
    if payload is None:
        return "Sem resposta do tutor no momento. Tente novamente."
    if isinstance(payload, str):
        return payload.strip() or "..."
    if isinstance(payload, list) and payload:
        return _extract_reply(payload[0])
    if isinstance(payload, dict):
        for key in ("output", "response", "reply", "text", "message", "answer", "result"):
            if key in payload and payload[key]:
                v = payload[key]
                if isinstance(v, (dict, list)):
                    return _extract_reply(v)
                return str(v)
        # fallback: return whole dict serialized
        return str(payload)
    return str(payload)


@api_router.post("/chat/send", response_model=ChatResponse)
async def chat_send(msg: ChatMessage, request: Request):
    user = await get_current_user(request)
    if not msg.message.strip():
        raise HTTPException(status_code=400, detail="Empty message")

    payload = {
        "message": msg.message,
        "user_id": user.user_id,
        "user_name": user.name,
        "user_email": user.email,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as hc:
            r = await hc.post(N8N_WEBHOOK_URL, json=payload)
    except Exception as e:
        logger.error(f"N8N request failed: {e}")
        raise HTTPException(status_code=502, detail="N8N webhook unreachable")

    if r.status_code >= 400:
        logger.error(f"N8N returned {r.status_code}: {r.text[:500]}")
        raise HTTPException(
            status_code=502,
            detail=f"N8N webhook error ({r.status_code}). Verifique se o fluxo está ativo.",
        )

    try:
        data = r.json()
        reply = _extract_reply(data)
    except Exception:
        reply = r.text.strip() or "..."

    return ChatResponse(reply=reply)


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
