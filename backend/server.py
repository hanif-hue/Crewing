from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'dev_secret_change_me')
JWT_ALGO = 'HS256'
JWT_EXPIRE_DAYS = 30

pwd_ctx = CryptContext(schemes=['bcrypt'], deprecated='auto')
security = HTTPBearer(auto_error=False)

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ------------------------- Seed demo data -------------------------
SEED = {
    "bpjs-tk": [
        {"crew": "Andi Saputra", "ship": "MV Ocean Crest", "nik": "3174\u2022\u2022\u2022\u2022\u2022\u202221", "card": "TK-0448-1290", "wa": "6281212345678", "status": "Process", "notes": "Waiting employer verification"},
        {"crew": "Budi Santoso", "ship": "MV Nusantara", "nik": "3273\u2022\u2022\u2022\u2022\u2022\u202206", "card": "TK-0448-1172", "wa": "6281398765432", "status": "Completed", "notes": "Card issued 12 Jun 2024"},
        {"crew": "Dewi Lestari", "ship": "MV Sea Pearl", "nik": "3671\u2022\u2022\u2022\u2022\u2022\u202288", "card": "TK-0448-1405", "wa": "6285211002233", "status": "Pending", "notes": "Documents received"},
    ],
    "bpjs-kes": [
        {"crew": "Rizky Pratama", "ship": "MV Ocean Crest", "nik": "3175\u2022\u2022\u2022\u2022\u2022\u202214", "card": "KES-0091-3321", "wa": "6281255500011", "status": "Completed", "notes": "Family class 1 active"},
        {"crew": "Siti Aminah", "ship": "MV Bahari Jaya", "nik": "3372\u2022\u2022\u2022\u2022\u2022\u202255", "card": "KES-0091-3410", "wa": "6281377788822", "status": "Process", "notes": "Class upgrade requested"},
        {"crew": "Joko Widarto", "ship": "MV Nusantara", "nik": "3578\u2022\u2022\u2022\u2022\u2022\u202290", "card": "KES-0091-3502", "wa": "6285298765123", "status": "Pending", "notes": "Awaiting payment slip"},
    ],
    "follow-up-crew": [
        {"crew": "Fajar Nugroho", "ship": "MV Sea Pearl", "interview": "26 Jun 2024", "documents": "6 / 8 complete", "wa": "6281255511223", "status": "Process", "notes": "Awaiting medical check"},
        {"crew": "Maya Putri", "ship": "MV Bahari Jaya", "interview": "28 Jun 2024", "documents": "Complete", "wa": "6281399912888", "status": "Pending", "notes": "Promotion candidate"},
    ],
    "crew-leave": [
        {"crew": "Hendra Wijaya", "leave": "20 Jun 2024", "leaveTo": "to 04 Jul 2024", "vessel": "MV Ocean Crest", "rank": "2nd Engineer", "wa": "6281277700112", "status": "Process", "notes": "Flight booked"},
        {"crew": "Lina Kartika", "leave": "15 Jun 2024", "leaveTo": "to 30 Jun 2024", "vessel": "MV Nusantara", "rank": "AB", "wa": "6285212348899", "status": "Pending", "notes": "Confirm return ticket"},
    ],
    "crew-ppe": [
        {"crew": "Agus Salim", "ship": "MV Ocean Crest", "items": "Helmet, Coverall, Boots", "issued": "10 Jun 2024", "wa": "6281244455566", "status": "Completed", "notes": "Full set issued"},
        {"crew": "Bayu Firman", "ship": "MV Nusantara", "items": "Gloves, Goggles", "issued": "\u2014", "wa": "6281255566677", "status": "Pending", "notes": "Stock incoming"},
    ],
}
MODULE_IDS = list(SEED.keys())


# ------------------------- Models -------------------------
class RegisterInput(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginInput(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    initials: str

class AuthResponse(BaseModel):
    token: str
    user: UserOut


# ------------------------- Helpers -------------------------
def make_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRE_DAYS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)

def initials_of(name: str) -> str:
    parts = [p for p in name.strip().split() if p]
    if not parts:
        return "MS"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[1][0]).upper()

def user_out(u: dict) -> UserOut:
    return UserOut(id=u["id"], name=u["name"], email=u["email"], initials=initials_of(u["name"]))

async def seed_user(user_id: str):
    docs = []
    now = datetime.now(timezone.utc)
    for mid, records in SEED.items():
        for fields in records:
            docs.append({
                "id": str(uuid.uuid4()),
                "user_id": user_id,
                "module_id": mid,
                "fields": dict(fields),
                "created_at": now,
                "updated_at": now,
            })
    if docs:
        await db.records.insert_many(docs)

async def get_current_user(creds: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> dict:
    if creds is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing token")
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALGO])
        user_id = payload.get("sub")
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    u = await db.users.find_one({"id": user_id})
    if not u:
        raise HTTPException(status_code=401, detail="User not found")
    return u


def record_public(doc: dict) -> dict:
    return {"id": doc["id"], **doc.get("fields", {})}


# ------------------------- Auth Routes -------------------------
@api_router.get("/")
async def root():
    return {"message": "Maritime Ops API"}

@api_router.post("/auth/register", response_model=AuthResponse)
async def register(inp: RegisterInput):
    email = inp.email.lower().strip()
    if not inp.name.strip():
        raise HTTPException(status_code=400, detail="Nama wajib diisi")
    if len(inp.password) < 4:
        raise HTTPException(status_code=400, detail="Password minimal 4 karakter")
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email sudah terdaftar")
    user_id = str(uuid.uuid4())
    doc = {
        "id": user_id,
        "name": inp.name.strip(),
        "email": email,
        "password_hash": pwd_ctx.hash(inp.password),
        "created_at": datetime.now(timezone.utc),
    }
    await db.users.insert_one(doc)
    await seed_user(user_id)
    return AuthResponse(token=make_token(user_id), user=user_out(doc))

@api_router.post("/auth/login", response_model=AuthResponse)
async def login(inp: LoginInput):
    email = inp.email.lower().strip()
    u = await db.users.find_one({"email": email})
    if not u or not pwd_ctx.verify(inp.password, u["password_hash"]):
        raise HTTPException(status_code=401, detail="Email atau password salah")
    return AuthResponse(token=make_token(u["id"]), user=user_out(u))

@api_router.get("/auth/me", response_model=UserOut)
async def me(current=Depends(get_current_user)):
    return user_out(current)


# ------------------------- Records Routes -------------------------
@api_router.get("/records")
async def list_records(current=Depends(get_current_user)):
    result: Dict[str, List[dict]] = {mid: [] for mid in MODULE_IDS}
    cursor = db.records.find({"user_id": current["id"]}).sort("created_at", 1)
    async for doc in cursor:
        mid = doc.get("module_id")
        if mid not in result:
            result[mid] = []
        result[mid].append(record_public(doc))
    # newest first per module
    for mid in result:
        result[mid] = list(reversed(result[mid]))
    return result

@api_router.post("/records/reset")
async def reset_records(current=Depends(get_current_user)):
    await db.records.delete_many({"user_id": current["id"]})
    await seed_user(current["id"])
    return await list_records(current)

@api_router.post("/records/{module_id}")
async def create_record(module_id: str, fields: Dict[str, Any], current=Depends(get_current_user)):
    if module_id not in MODULE_IDS:
        raise HTTPException(status_code=404, detail="Module not found")
    fields = {k: v for k, v in fields.items() if k != "id"}
    now = datetime.now(timezone.utc)
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": current["id"],
        "module_id": module_id,
        "fields": fields,
        "created_at": now,
        "updated_at": now,
    }
    await db.records.insert_one(doc)
    return record_public(doc)

@api_router.put("/records/{module_id}/{record_id}")
async def update_record(module_id: str, record_id: str, fields: Dict[str, Any], current=Depends(get_current_user)):
    doc = await db.records.find_one({"id": record_id, "user_id": current["id"], "module_id": module_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Record not found")
    new_fields = {k: v for k, v in fields.items() if k != "id"}
    await db.records.update_one(
        {"id": record_id},
        {"$set": {"fields": new_fields, "updated_at": datetime.now(timezone.utc)}},
    )
    doc["fields"] = new_fields
    return record_public(doc)

@api_router.delete("/records/{module_id}/{record_id}")
async def delete_record(module_id: str, record_id: str, current=Depends(get_current_user)):
    res = await db.records.delete_one({"id": record_id, "user_id": current["id"], "module_id": module_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Record not found")
    return {"ok": True}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.records.create_index([("user_id", 1), ("module_id", 1)])

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
