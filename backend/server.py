from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Helper for ObjectId serialization
def serialize_doc(doc):
    if doc is None:
        return None
    doc['id'] = str(doc.pop('_id'))
    return doc

# ========================
# MODELS
# ========================

class Position(BaseModel):
    x: float = 0.5
    y: float = 0.5

class AlterCreate(BaseModel):
    name: str
    pronouns: Optional[str] = None
    avatar: Optional[str] = None  # base64 image
    description: Optional[str] = None
    notes: Optional[str] = None
    preferences: Optional[str] = None
    star_color: str = "#ffffff"
    star_size: float = 1.0
    position: Position = Field(default_factory=Position)
    is_fronting: bool = False
    is_co_fronting: bool = False

class AlterUpdate(BaseModel):
    name: Optional[str] = None
    pronouns: Optional[str] = None
    avatar: Optional[str] = None
    description: Optional[str] = None
    notes: Optional[str] = None
    preferences: Optional[str] = None
    star_color: Optional[str] = None
    star_size: Optional[float] = None
    position: Optional[Position] = None
    is_fronting: Optional[bool] = None
    is_co_fronting: Optional[bool] = None

class AlterResponse(BaseModel):
    id: str
    name: str
    pronouns: Optional[str] = None
    avatar: Optional[str] = None
    description: Optional[str] = None
    notes: Optional[str] = None
    preferences: Optional[str] = None
    star_color: str = "#ffffff"
    star_size: float = 1.0
    position: Position
    is_fronting: bool = False
    is_co_fronting: bool = False
    created_at: datetime
    updated_at: datetime

class ConnectionCreate(BaseModel):
    alter1_id: str
    alter2_id: str
    strength: float = 0.5  # 0-1 representing closeness

class ConnectionUpdate(BaseModel):
    strength: Optional[float] = None

class ConnectionResponse(BaseModel):
    id: str
    alter1_id: str
    alter2_id: str
    strength: float
    created_at: datetime

class FrontingHistoryEntry(BaseModel):
    alter_id: str
    alter_name: str
    started_at: datetime
    ended_at: Optional[datetime] = None
    is_co_fronting: bool = False

class MessageCreate(BaseModel):
    from_alter_id: Optional[str] = None
    to_alter_id: Optional[str] = None
    content: str
    is_system_wide: bool = False

class MessageResponse(BaseModel):
    id: str
    from_alter_id: Optional[str] = None
    from_alter_name: Optional[str] = None
    to_alter_id: Optional[str] = None
    to_alter_name: Optional[str] = None
    content: str
    is_system_wide: bool
    created_at: datetime
    is_read: bool = False

class MemoryCreate(BaseModel):
    title: str
    content: str
    mood: Optional[str] = None
    clarity: int = 5  # 1-10
    tagged_alter_ids: List[str] = []
    event_type: str = "memory"  # memory, meteor, comet, supernova

class MemoryResponse(BaseModel):
    id: str
    title: str
    content: str
    mood: Optional[str] = None
    clarity: int
    tagged_alter_ids: List[str]
    event_type: str
    created_at: datetime

class SystemMood(BaseModel):
    weather: str = "clear"  # clear, fog, storm, aurora, cloudy
    notes: Optional[str] = None
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# ========================
# ALTER ENDPOINTS
# ========================

@api_router.post("/alters", response_model=AlterResponse)
async def create_alter(alter: AlterCreate):
    now = datetime.utcnow()
    alter_dict = alter.dict()
    alter_dict['position'] = alter.position.dict()
    alter_dict['created_at'] = now
    alter_dict['updated_at'] = now
    
    result = await db.alters.insert_one(alter_dict)
    alter_dict['id'] = str(result.inserted_id)
    return AlterResponse(**alter_dict)

@api_router.get("/alters", response_model=List[AlterResponse])
async def get_alters():
    alters = await db.alters.find().to_list(1000)
    return [AlterResponse(**serialize_doc(a)) for a in alters]

@api_router.get("/alters/{alter_id}", response_model=AlterResponse)
async def get_alter(alter_id: str):
    alter = await db.alters.find_one({"_id": ObjectId(alter_id)})
    if not alter:
        raise HTTPException(status_code=404, detail="Alter not found")
    return AlterResponse(**serialize_doc(alter))

@api_router.put("/alters/{alter_id}", response_model=AlterResponse)
async def update_alter(alter_id: str, update: AlterUpdate):
    update_dict = {k: v for k, v in update.dict().items() if v is not None}
    if 'position' in update_dict and update_dict['position']:
        update_dict['position'] = update_dict['position']
    update_dict['updated_at'] = datetime.utcnow()
    
    result = await db.alters.find_one_and_update(
        {"_id": ObjectId(alter_id)},
        {"$set": update_dict},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Alter not found")
    return AlterResponse(**serialize_doc(result))

@api_router.delete("/alters/{alter_id}")
async def delete_alter(alter_id: str):
    result = await db.alters.delete_one({"_id": ObjectId(alter_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Alter not found")
    # Also delete related connections
    await db.connections.delete_many({
        "$or": [{"alter1_id": alter_id}, {"alter2_id": alter_id}]
    })
    return {"message": "Alter deleted successfully"}

# ========================
# FRONTING ENDPOINTS
# ========================

@api_router.post("/fronting/{alter_id}")
async def set_fronting(alter_id: str, co_fronting: bool = False):
    alter = await db.alters.find_one({"_id": ObjectId(alter_id)})
    if not alter:
        raise HTTPException(status_code=404, detail="Alter not found")
    
    # If not co-fronting, clear other fronting alters
    if not co_fronting:
        await db.alters.update_many(
            {"is_fronting": True},
            {"$set": {"is_fronting": False, "is_co_fronting": False}}
        )
    
    # Set this alter as fronting
    await db.alters.update_one(
        {"_id": ObjectId(alter_id)},
        {"$set": {"is_fronting": True, "is_co_fronting": co_fronting}}
    )
    
    # Log to fronting history
    await db.fronting_history.insert_one({
        "alter_id": alter_id,
        "alter_name": alter['name'],
        "started_at": datetime.utcnow(),
        "is_co_fronting": co_fronting
    })
    
    return {"message": f"{alter['name']} is now fronting"}

@api_router.delete("/fronting/{alter_id}")
async def clear_fronting(alter_id: str):
    await db.alters.update_one(
        {"_id": ObjectId(alter_id)},
        {"$set": {"is_fronting": False, "is_co_fronting": False}}
    )
    return {"message": "Fronting cleared"}

@api_router.get("/fronting")
async def get_fronting_alters():
    fronting = await db.alters.find({"is_fronting": True}).to_list(100)
    return [AlterResponse(**serialize_doc(a)) for a in fronting]

@api_router.get("/fronting/history")
async def get_fronting_history(limit: int = 50):
    history = await db.fronting_history.find().sort("started_at", -1).to_list(limit)
    return [serialize_doc(h) for h in history]

# ========================
# CONNECTION ENDPOINTS
# ========================

@api_router.post("/connections", response_model=ConnectionResponse)
async def create_connection(conn: ConnectionCreate):
    # Check if connection already exists
    existing = await db.connections.find_one({
        "$or": [
            {"alter1_id": conn.alter1_id, "alter2_id": conn.alter2_id},
            {"alter1_id": conn.alter2_id, "alter2_id": conn.alter1_id}
        ]
    })
    if existing:
        raise HTTPException(status_code=400, detail="Connection already exists")
    
    conn_dict = conn.dict()
    conn_dict['created_at'] = datetime.utcnow()
    result = await db.connections.insert_one(conn_dict)
    conn_dict['id'] = str(result.inserted_id)
    return ConnectionResponse(**conn_dict)

@api_router.get("/connections", response_model=List[ConnectionResponse])
async def get_connections():
    connections = await db.connections.find().to_list(1000)
    return [ConnectionResponse(**serialize_doc(c)) for c in connections]

@api_router.put("/connections/{conn_id}")
async def update_connection(conn_id: str, update: ConnectionUpdate):
    result = await db.connections.find_one_and_update(
        {"_id": ObjectId(conn_id)},
        {"$set": update.dict(exclude_none=True)},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Connection not found")
    return ConnectionResponse(**serialize_doc(result))

@api_router.delete("/connections/{conn_id}")
async def delete_connection(conn_id: str):
    result = await db.connections.delete_one({"_id": ObjectId(conn_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Connection not found")
    return {"message": "Connection deleted"}

# ========================
# MESSAGE ENDPOINTS
# ========================

@api_router.post("/messages", response_model=MessageResponse)
async def create_message(msg: MessageCreate):
    msg_dict = msg.dict()
    msg_dict['created_at'] = datetime.utcnow()
    msg_dict['is_read'] = False
    
    # Get alter names
    if msg.from_alter_id:
        from_alter = await db.alters.find_one({"_id": ObjectId(msg.from_alter_id)})
        msg_dict['from_alter_name'] = from_alter['name'] if from_alter else None
    if msg.to_alter_id:
        to_alter = await db.alters.find_one({"_id": ObjectId(msg.to_alter_id)})
        msg_dict['to_alter_name'] = to_alter['name'] if to_alter else None
    
    result = await db.messages.insert_one(msg_dict)
    msg_dict['id'] = str(result.inserted_id)
    return MessageResponse(**msg_dict)

@api_router.get("/messages", response_model=List[MessageResponse])
async def get_messages(alter_id: Optional[str] = None, limit: int = 100):
    query = {}
    if alter_id:
        query = {"$or": [
            {"from_alter_id": alter_id},
            {"to_alter_id": alter_id},
            {"is_system_wide": True}
        ]}
    messages = await db.messages.find(query).sort("created_at", -1).to_list(limit)
    return [MessageResponse(**serialize_doc(m)) for m in messages]

@api_router.put("/messages/{msg_id}/read")
async def mark_message_read(msg_id: str):
    await db.messages.update_one(
        {"_id": ObjectId(msg_id)},
        {"$set": {"is_read": True}}
    )
    return {"message": "Marked as read"}

@api_router.delete("/messages/{msg_id}")
async def delete_message(msg_id: str):
    result = await db.messages.delete_one({"_id": ObjectId(msg_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Message not found")
    return {"message": "Message deleted"}

# ========================
# MEMORY ENDPOINTS
# ========================

@api_router.post("/memories", response_model=MemoryResponse)
async def create_memory(memory: MemoryCreate):
    mem_dict = memory.dict()
    mem_dict['created_at'] = datetime.utcnow()
    result = await db.memories.insert_one(mem_dict)
    mem_dict['id'] = str(result.inserted_id)
    return MemoryResponse(**mem_dict)

@api_router.get("/memories", response_model=List[MemoryResponse])
async def get_memories(limit: int = 100):
    memories = await db.memories.find().sort("created_at", -1).to_list(limit)
    return [MemoryResponse(**serialize_doc(m)) for m in memories]

@api_router.delete("/memories/{memory_id}")
async def delete_memory(memory_id: str):
    result = await db.memories.delete_one({"_id": ObjectId(memory_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Memory not found")
    return {"message": "Memory deleted"}

# ========================
# SYSTEM MOOD ENDPOINT
# ========================

@api_router.get("/system-mood")
async def get_system_mood():
    mood = await db.system_mood.find_one({})
    if not mood:
        default_mood = {"weather": "clear", "notes": None, "updated_at": datetime.utcnow()}
        result = await db.system_mood.insert_one(default_mood)
        default_mood['id'] = str(result.inserted_id)
        return default_mood
    return serialize_doc(mood)

@api_router.put("/system-mood")
async def update_system_mood(mood: SystemMood):
    mood_dict = mood.dict()
    mood_dict['updated_at'] = datetime.utcnow()
    await db.system_mood.update_one({}, {"$set": mood_dict}, upsert=True)
    return mood_dict

# ========================
# HEALTH CHECK
# ========================

@api_router.get("/")
async def root():
    return {"message": "Cosmic API is running", "status": "healthy"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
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
