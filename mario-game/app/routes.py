from __future__ import annotations

from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.database import get_leaderboard, get_user_profile, save_score, upsert_user

router = APIRouter(prefix="/api")


class AuthPayload(BaseModel):
    username: str


class ScorePayload(BaseModel):
    username: str
    score: int
    coins: int
    time_remaining: int


@router.post("/auth/register-login")
def register_login(payload: AuthPayload) -> Dict[str, Any]:
    if not payload.username.strip():
        raise HTTPException(status_code=400, detail="Username is required")
    return upsert_user(payload.username.strip())


@router.post("/scores/save")
def save_score_route(payload: ScorePayload) -> Dict[str, Any]:
    try:
        return save_score(payload.username, payload.score, payload.coins, payload.time_remaining)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/leaderboard")
def leaderboard() -> List[Dict[str, Any]]:
    return get_leaderboard()


@router.get("/user/profile")
def user_profile(username: str) -> Dict[str, Any]:
    return get_user_profile(username)
