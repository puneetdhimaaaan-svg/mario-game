# Mario Game

A browser-based 2D side-scrolling platformer inspired by classic Mario. The client is
plain **HTML5 Canvas + vanilla JavaScript** (no build step), and a **FastAPI** (Python)
backend persists players and scores in **MongoDB**. The game client and the API are fully
integrated: results are submitted to the server and a live leaderboard is displayed.

## Tech stack

| Layer      | Technology                                              |
|------------|---------------------------------------------------------|
| Frontend   | HTML5 Canvas, vanilla JavaScript, CSS                    |
| Backend    | FastAPI (Python 3.10+), served by Uvicorn               |
| Database   | MongoDB (via `pymongo`)                                 |
| Tooling    | `python-dotenv` for config, `pytest`/`httpx` for testing|

## Requirements

- Python 3.10 or newer
- A reachable MongoDB instance (local `mongod` or MongoDB Atlas)
- A modern web browser

## Setup

```bash
cd mario-game
python -m venv .venv
.venv\Scripts\activate        # Windows — use `source .venv/bin/activate` on Linux/macOS
pip install -r requirements.txt
```

### Configure the database

Create a `.env` file in the project root (a `.env` is already present but git-ignored):

```ini
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=mario_game
```

`MONGO_URI` and `MONGO_DB_NAME` default to the values above if omitted. The backend
connects with a 5-second server-selection timeout so startup fails fast when MongoDB is
unavailable.

## Run

```bash
uvicorn app.main:app --reload
```

Open <http://127.0.0.1:8000> and click **Start Game**.

- Move: Arrow keys or `A` / `D`
- Jump: `ArrowUp`, `W`, or `Space`
- On-screen touch buttons are provided for mobile
- **Mute** toggles all audio; the leaderboard updates after you save a score

## Gameplay

- Five hand-designed levels of increasing difficulty (shorter timers, more enemies/pits).
- Collect floating coins (+50) and break `?` blocks that contain coins (+100, +1 coin).
- Stomp enemies from above (+200); touching one from the side costs a life.
- Reach the flag at the right edge to clear a level. Clearing all five wins the game.
- You start with 3 lives and a per-level countdown timer; running out of either ends the run.
- Score bonuses: +500 per level cleared, plus coins and stomps.

## Project structure

```
mario-game/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI app, / route, static mount
│   ├── routes.py        # APIRouter (/api/*) + Pydantic request models
│   └── database.py       # MongoDB data layer (pymongo)
├── static/
│   ├── css/style.css
│   ├── js/
│       ├── config.js     # CONFIG: tile size, grid, physics constants, palette
│       ├── physics.js    # AABB collision helpers (rectsOverlap, tileAt)
│       ├── input.js      # Keyboard/touch input state (Input)
│       ├── audio.js      # Web Audio sound effects + music (Sound)
│       ├── api.js        # Fetch client for the backend API (Api)
│       ├── render.js     # Canvas renderer (Renderer class)
│       ├── ui.js         # HUD + overlay management (UI)
│       └── game.js       # Game state machine, fixed-step loop, scoring
├── templates/
│   └── index.html        # Single-page shell (canvas + HUD + overlay)
├── requirements.txt
├── .env                  # git-ignored; holds MONGO_URI / MONGO_DB_NAME
├── .gitignore
├── PROJECT_REPORT.md
└── README.md
```

> Note: `server.log` and `server.err` are Uvicorn runtime logs and are not part of the
> source. They are listed in `.gitignore` and may be safely deleted.

## API (FastAPI)

| Method | Path                                | Body / Query                              | Response                |
|--------|-------------------------------------|-------------------------------------------|-------------------------|
| POST   | `/api/auth/register-login`          | `{"username": "..."}`                      | User document           |
| POST   | `/api/scores/save`                  | `{"username","score","coins","time_remaining"}` | Score document     |
| GET    | `/api/leaderboard`                  | —                                         | Top 10 scores           |
| GET    | `/api/user/profile?username=NAME`   | `username` query param                     | `{username, scores[]}`  |

Interactive API docs (Swagger UI) are available at <http://127.0.0.1:8000/docs> and
ReDoc at <http://127.0.0.1:8000/redoc>.

## Architecture overview

```
Browser (HTML5 Canvas + JS)  ──HTTP/JSON──►  FastAPI app (app/main.py)
                                            │
                                            ├─ APIRouter (app/routes.py)
                                            │     └─ Pydantic models + validation
                                            │
                                            └─ Data layer (app/database.py)
                                                  └─ pymongo ──► MongoDB
```

- **Frontend** is dependency-free and uses a small set of global objects (`CONFIG`,
  `Input`, `Sound`, `Api`, `Renderer`, `UI`) wired together by `game.js`.
- **Backend** exposes a JSON API and serves the static SPA; `index.html` is returned at
  `/`.
- **Database** stores `users` (unique `username` index) and `scores` (compound index on
  `final_score` and `achieved_at` for fast leaderboard sorting).

## Testing

`requirements.txt` includes `pytest` and `httpx` so the API can be exercised with
FastAPI's `TestClient`. No automated test module ships in the repository yet; to add one,
create `tests/test_api.py` and run:

```bash
pytest
```

## Notes / future work

- Add automated API tests (registration, score validation, leaderboard ordering).
- Add authentication/sessions beyond the username upsert.
- Add a level editor or procedurally generated levels.
- Persist per-user best scores and expose them in the profile endpoint more richly.
