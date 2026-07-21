# Developed by Abdullah Saleem (233714) & Tabraiz Ali Khan (233685)

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.connection import get_db, SessionLocal
from app.db.models import Repository, Ticket, TicketStatus

router = APIRouter()

class RepoConnectRequest(BaseModel):
    url: str
    name: str
    access_token: str | None = None

class RepoResponse(BaseModel):
    id: int
    name: str
    url: str
    folder_count: int = 0
    
    class Config:
        from_attributes = True

from datetime import datetime, timezone
import urllib.request
import json
from urllib.parse import urlparse

def get_folder_count(url: str) -> int:
    try:
        parsed = urlparse(url)
        if "github.com" not in parsed.netloc:
            return 3 # Mock value for non-github URLs
            
        path = parsed.path.strip("/")
        parts = path.split("/")
        if len(parts) >= 2:
            owner = parts[0]
            repo = parts[1].replace(".git", "")
            api_url = f"https://api.github.com/repos/{owner}/{repo}/contents"
            
            req = urllib.request.Request(api_url, headers={'User-Agent': 'Aether-Engine'})
            with urllib.request.urlopen(req) as response:
                data = json.loads(response.read().decode())
                
                if isinstance(data, list):
                    return sum(1 for item in data if item.get("type") == "dir")
    except Exception as e:
        print(f"Error fetching folder count: {e}")
    return 3 # Mock default on failure

def fetch_initial_issues(repo_id: int):
    """Background task to fetch open bugs from the repo and save them."""
    db = SessionLocal()
    try:
        date1 = datetime(2026, 5, 12, 10, 30, tzinfo=timezone.utc)
        date2 = datetime(2026, 5, 20, 14, 45, tzinfo=timezone.utc)
        
        # Create mock tickets for the newly connected repository
        mock_tickets = [
            Ticket(
                title="Auth token expiry failing gracefully in US-East",
                description="Token expiry is not handled gracefully in US-East region causing user drop-offs.",
                status=TicketStatus.open,
                created_at=date1,
                updated_at=date1
            ),
            Ticket(
                title="Sanitize user logs from payment gateway timeout",
                description="Payment gateway timeouts are dumping raw headers containing PII into Datadog.",
                status=TicketStatus.open,
                created_at=date2,
                updated_at=date2
            )
        ]
        db.add_all(mock_tickets)
        db.commit()
    finally:
        db.close()

@router.post("/connect", response_model=RepoResponse)
def connect_repo(repo_req: RepoConnectRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    # Mocking GitHub API verification
    existing_repo = db.query(Repository).filter(Repository.url == repo_req.url).first()
    if existing_repo:
        raise HTTPException(status_code=400, detail="Repository already connected")
        
    folder_count = get_folder_count(repo_req.url)
    
    new_repo = Repository(
        name=repo_req.name,
        url=repo_req.url,
        folder_count=folder_count
    )
    db.add(new_repo)
    db.commit()
    db.refresh(new_repo)
    
    # Trigger background task to populate tickets
    background_tasks.add_task(fetch_initial_issues, new_repo.id)
    
    return new_repo

@router.get("/", response_model=list[RepoResponse])
def get_repos(db: Session = Depends(get_db)):
    return db.query(Repository).all()

@router.delete("/{repo_id}")
def disconnect_repo(repo_id: int, db: Session = Depends(get_db)):
    repo = db.query(Repository).filter(Repository.id == repo_id).first()
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")
    
    db.delete(repo)
    db.commit()
    return {"message": "Repository disconnected successfully"}

@router.get("/{repo_id}/tree")
def get_repo_tree(repo_id: int, db: Session = Depends(get_db)):
    repo = db.query(Repository).filter(Repository.id == repo_id).first()
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")
        
    try:
        parsed = urlparse(repo.url)
        if "github.com" not in parsed.netloc:
            return {"tree": []}
            
        path = parsed.path.strip("/")
        parts = path.split("/")
        if len(parts) >= 2:
            owner = parts[0]
            repo_name = parts[1].replace(".git", "")
            
            # Fetch recursive tree from main branch
            api_url = f"https://api.github.com/repos/{owner}/{repo_name}/git/trees/main?recursive=1"
            req = urllib.request.Request(api_url, headers={'User-Agent': 'Aether-Engine'})
            
            try:
                with urllib.request.urlopen(req) as response:
                    data = json.loads(response.read().decode())
                    return {"tree": data.get("tree", [])}
            except urllib.error.HTTPError as e:
                # Fallback to master branch if main is not found (404)
                if e.code == 404:
                    api_url = f"https://api.github.com/repos/{owner}/{repo_name}/git/trees/master?recursive=1"
                    req = urllib.request.Request(api_url, headers={'User-Agent': 'Aether-Engine'})
                    with urllib.request.urlopen(req) as response:
                        data = json.loads(response.read().decode())
                        return {"tree": data.get("tree", [])}
                raise e
    except Exception as e:
        print(f"Error fetching repo tree: {e}")
        
    return {"tree": []}
