from __future__ import annotations

import os
from datetime import datetime, timezone
from typing import Any, Dict, List

from dotenv import load_dotenv
from bson import ObjectId
from pymongo import MongoClient
from pymongo.collection import Collection
from pymongo.database import Database

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("MONGO_DB_NAME", "mario_game")

client: MongoClient = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db: Database = client[DB_NAME]
users_collection: Collection = db["users"]
scores_collection: Collection = db["scores"]

users_collection.create_index("username", unique=True)
scores_collection.create_index([("final_score", -1), ("achieved_at", -1)])


def _clean(document: Dict[str, Any]) -> Dict[str, Any]:
    document = dict(document)
    if "_id" in document:
        document["_id"] = str(document["_id"])
    return document


def upsert_user(username: str) -> Dict[str, Any]:
    existing = users_collection.find_one({"username": username})
    if existing:
        return _clean(existing)
    document = {
        "username": username,
        "registered_at": datetime.now(timezone.utc).isoformat(),
    }
    result = users_collection.insert_one(document)
    document["_id"] = result.inserted_id
    return _clean(document)


def save_score(username: str, score: int, coins: int, time_remaining: int) -> Dict[str, Any]:
    if score < 0 or coins < 0 or time_remaining < 0:
        raise ValueError("Score metrics cannot be negative")
    document = {
        "username": username,
        "final_score": score,
        "coins_collected": coins,
        "time_remaining": time_remaining,
        "achieved_at": datetime.now(timezone.utc).isoformat(),
    }
    result = scores_collection.insert_one(document)
    document["_id"] = result.inserted_id
    return _clean(document)


def get_leaderboard(limit: int = 10) -> List[Dict[str, Any]]:
    return list(scores_collection.find({}, {"_id": 0}).sort("final_score", -1).limit(limit))


def get_user_profile(username: str) -> Dict[str, Any]:
    user = users_collection.find_one({"username": username}, {"_id": 0})
    if not user:
        return {"username": username, "scores": []}
    scores = list(
        scores_collection.find({"username": username}, {"_id": 0}).sort("final_score", -1)
    )
    return {"username": username, "scores": scores}
