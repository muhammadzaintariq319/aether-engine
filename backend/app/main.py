# Developed by Abdullah Saleem (233714) & Tabraiz Ali Khan (233685)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import auth, tickets, websocket, repos
from app.db.connection import engine, Base

# Create tables if they don't exist
# This is safe to run as it only creates tables that don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Aether Engine API")

# Setup CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(tickets.router, prefix="/api/v1/tickets", tags=["Tickets"])
app.include_router(repos.router, prefix="/api/v1/repos", tags=["Repos"])
app.include_router(websocket.router, tags=["Websocket"])

@app.get("/")
def read_root():
    return {"message": "Aether Engine API is running"}
