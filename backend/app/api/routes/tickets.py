# Developed by Abdullah Saleem (233714) & Tabraiz Ali Khan (233685)

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.connection import get_db
from app.db.models import Ticket, TicketStatus
import random
from datetime import datetime, timedelta

router = APIRouter()

class TicketCreate(BaseModel):
    title: str
    description: str

class TicketResponse(BaseModel):
    id: int
    title: str
    description: str
    status: str
    generated_pr_link: str | None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Generate mock date within the required range (May 9, 2026 to June 4, 2026)
def get_mock_date():
    start = datetime(2026, 5, 9)
    end = datetime(2026, 6, 4)
    delta = end - start
    random_days = random.randrange(delta.days)
    return start + timedelta(days=random_days)

@router.post("/", response_model=TicketResponse)
def create_ticket(ticket: TicketCreate, db: Session = Depends(get_db)):
    mock_date = get_mock_date()
    new_ticket = Ticket(
        title=ticket.title,
        description=ticket.description,
        status=TicketStatus.open,
        created_at=mock_date,
        updated_at=mock_date
    )
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)
    return new_ticket

@router.get("/", response_model=list[TicketResponse])
def get_tickets(db: Session = Depends(get_db)):
    tickets = db.query(Ticket).order_by(Ticket.created_at.desc()).all()
    return tickets

from fastapi import HTTPException
@router.delete("/{ticket_id}")
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    db.delete(ticket)
    db.commit()
    return {"message": "Ticket deleted successfully"}
