import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pydantic import BaseModel
from database import get_supabase
from auth import get_current_user, require_company, require_team_member
import pandas as pd
import io

from services.preprocess import clean_text
from services.sentiment_analyzer import analyze_sentiment
from services.category_classifier import classify_category
from services.priority_engine import determine_priority
from services.response_generator import generate_response_and_summary

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])


# ── Team name mapping (category → team) ──
# This maps AI categories to team names in the database.
CATEGORY_TO_TEAM = {
    "Billing / Payment": "Billing & Payments",
    "Refund / Cancellation": "Billing & Payments",
    "Technical Issue": "Technical Support",
    "Delivery / Service Delay": "Operations",
    "Product / Service Quality": "Quality Assurance",
    "Account / Login": "Account Management",
    "Staff / Support Behavior": "HR & Staff Relations",
    "Policy / Documentation": "Customer Support",
    "Safety / Compliance": "Escalation & Compliance",
    "Other": "Customer Support",
}


def _get_next_ticket_number(db, company_id: str) -> str:
    """Generate next sequential ticket number for a company."""
    result = (
        db.table("tickets")
        .select("ticket_number")
        .eq("company_id", company_id)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    if result.data:
        last = result.data[0]["ticket_number"]
        num = int(last.split("-")[1]) + 1
    else:
        num = 1
    return f"TKT-{num:05d}"


def _find_team_id(db, company_id: str, team_name: str) -> str | None:
    """Find the team_id for a given team name within a company.
    Falls back to 'Customer Support' if the specific team doesn't exist."""
    result = db.table("teams").select("id").eq("company_id", company_id).eq("name", team_name).execute()
    if result.data:
        return result.data[0]["id"]
    # Fallback to Customer Support
    fallback = db.table("teams").select("id").eq("company_id", company_id).eq("name", "Customer Support").execute()
    if fallback.data:
        return fallback.data[0]["id"]
    return None


def _process_and_create_ticket(db, company_id: str, complaint_text: str,
                                customer_name: str = "", customer_email: str = "",
                                customer_phone: str = "") -> dict:
    """Run NLP pipeline and create a ticket in the database."""
    cleaned = clean_text(complaint_text)
    if not cleaned:
        return None

    sentiment = analyze_sentiment(cleaned)
    category = classify_category(cleaned)
    priority = determine_priority(cleaned, sentiment)
    mapped_team_name = CATEGORY_TO_TEAM.get(category, "Customer Support")
    summary, response = generate_response_and_summary(
        cleaned, category, priority, sentiment, mapped_team_name
    )

    team_id = _find_team_id(db, company_id, mapped_team_name)
    ticket_number = _get_next_ticket_number(db, company_id)
    ticket_id = str(uuid.uuid4())

    ticket_data = {
        "id": ticket_id,
        "ticket_number": ticket_number,
        "company_id": company_id,
        "team_id": team_id,
        "original_complaint": complaint_text,
        "customer_name": customer_name,
        "customer_email": customer_email,
        "customer_phone": customer_phone,
        "summary": summary,
        "category": category,
        "priority": priority,
        "sentiment": sentiment,
        "assigned_team": mapped_team_name,
        "suggested_response": response,
        "status": "open",
    }

    db.table("tickets").insert(ticket_data).execute()
    return ticket_data


# ── Request Models ──

class SingleComplaintRequest(BaseModel):
    complaint_text: str
    customer_name: str = ""
    customer_email: str = ""
    customer_phone: str = ""


class StatusUpdateRequest(BaseModel):
    status: str  # open, in_progress, resolved, unresolved


class CommentRequest(BaseModel):
    content: str


# ── Endpoints ──

@router.post("/analyze")
def analyze_single(req: SingleComplaintRequest, user: dict = Depends(require_company)):
    """Analyze a single complaint and create a ticket."""
    if not req.complaint_text.strip():
        raise HTTPException(status_code=400, detail="Complaint text cannot be empty")

    db = get_supabase()
    ticket = _process_and_create_ticket(
        db, user["company_id"], req.complaint_text,
        req.customer_name, req.customer_email, req.customer_phone,
    )
    if not ticket:
        raise HTTPException(status_code=422, detail="Could not process complaint")
    return ticket


@router.post("/analyze/bulk")
async def analyze_bulk(
    file: UploadFile = File(...),
    complaint_col: str = "complaint",
    name_col: str = "",
    email_col: str = "",
    phone_col: str = "",
    user: dict = Depends(require_company),
):
    """Upload a CSV and create tickets for each row."""
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files accepted")

    contents = await file.read()
    try:
        df = pd.read_csv(io.StringIO(contents.decode("utf-8")))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading CSV: {e}")

    if complaint_col not in df.columns:
        raise HTTPException(
            status_code=400,
            detail=f"Column '{complaint_col}' not found. Available: {list(df.columns)}",
        )

    db = get_supabase()
    tickets = []
    for _, row in df.iterrows():
        text = str(row.get(complaint_col, ""))
        if pd.isna(text) or not text.strip():
            continue
        cust_name = str(row.get(name_col, "")) if name_col and name_col in df.columns else ""
        cust_email = str(row.get(email_col, "")) if email_col and email_col in df.columns else ""
        cust_phone = str(row.get(phone_col, "")) if phone_col and phone_col in df.columns else ""

        ticket = _process_and_create_ticket(
            db, user["company_id"], text,
            cust_name if not pd.isna(cust_name) else "",
            cust_email if not pd.isna(cust_email) else "",
            cust_phone if not pd.isna(cust_phone) else "",
        )
        if ticket:
            tickets.append(ticket)

    return {"total_processed": len(tickets), "tickets": tickets}


@router.get("/")
def list_tickets(
    status: str = "",
    priority: str = "",
    user: dict = Depends(get_current_user),
):
    """List tickets. Company sees all. Team member sees only their team's."""
    db = get_supabase()

    if user["type"] == "company":
        query = db.table("tickets").select("*").eq("company_id", user["company_id"])
    else:
        query = db.table("tickets").select("*").eq("team_id", user["team_id"])

    if status:
        query = query.eq("status", status)
    if priority:
        query = query.eq("priority", priority)

    result = query.order("created_at", desc=True).execute()
    return {"tickets": result.data}


@router.get("/{ticket_id}")
def get_ticket(ticket_id: str, user: dict = Depends(get_current_user)):
    """Get single ticket detail."""
    db = get_supabase()
    result = db.table("tickets").select("*").eq("id", ticket_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Ticket not found")

    ticket = result.data[0]

    # Authorization check
    if user["type"] == "company" and ticket["company_id"] != user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    if user["type"] == "team_member" and ticket["team_id"] != user.get("team_id"):
        raise HTTPException(status_code=403, detail="Access denied")

    # Get comments
    comments = (
        db.table("ticket_comments")
        .select("*")
        .eq("ticket_id", ticket_id)
        .order("created_at", desc=False)
        .execute()
    )

    return {"ticket": ticket, "comments": comments.data}


@router.patch("/{ticket_id}/status")
def update_ticket_status(
    ticket_id: str,
    req: StatusUpdateRequest,
    user: dict = Depends(get_current_user),
):
    """Update ticket status (open/in_progress/resolved/unresolved)."""
    valid_statuses = ["open", "in_progress", "resolved", "unresolved"]
    if req.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Status must be one of: {valid_statuses}")

    db = get_supabase()
    ticket = db.table("tickets").select("*").eq("id", ticket_id).execute()
    if not ticket.data:
        raise HTTPException(status_code=404, detail="Ticket not found")

    t = ticket.data[0]
    if user["type"] == "company" and t["company_id"] != user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    if user["type"] == "team_member" and t["team_id"] != user.get("team_id"):
        raise HTTPException(status_code=403, detail="Access denied")

    update_data = {"status": req.status}
    if req.status == "resolved":
        from datetime import datetime, timezone
        update_data["resolved_at"] = datetime.now(timezone.utc).isoformat()

    db.table("tickets").update(update_data).eq("id", ticket_id).execute()
    return {"message": "Status updated", "status": req.status}


@router.post("/{ticket_id}/comments")
def add_comment(
    ticket_id: str,
    req: CommentRequest,
    user: dict = Depends(get_current_user),
):
    """Add a comment to a ticket."""
    if not req.content.strip():
        raise HTTPException(status_code=400, detail="Comment cannot be empty")

    db = get_supabase()
    ticket = db.table("tickets").select("*").eq("id", ticket_id).execute()
    if not ticket.data:
        raise HTTPException(status_code=404, detail="Ticket not found")

    comment_id = str(uuid.uuid4())
    db.table("ticket_comments").insert({
        "id": comment_id,
        "ticket_id": ticket_id,
        "author_type": user["type"],
        "author_id": user["id"],
        "author_name": user.get("name", "Unknown"),
        "content": req.content,
    }).execute()

    return {"message": "Comment added", "id": comment_id}


@router.get("/{ticket_id}/comments")
def list_comments(ticket_id: str, user: dict = Depends(get_current_user)):
    """List all comments on a ticket."""
    db = get_supabase()
    result = (
        db.table("ticket_comments")
        .select("*")
        .eq("ticket_id", ticket_id)
        .order("created_at", desc=False)
        .execute()
    )
    return {"comments": result.data}
