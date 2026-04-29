from fastapi import APIRouter, Depends
from database import get_supabase
from auth import get_current_user, require_company

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/company")
def company_dashboard(user: dict = Depends(require_company)):
    """Aggregated stats for the company dashboard."""
    db = get_supabase()
    company_id = user["company_id"]

    tickets = db.table("tickets").select("*").eq("company_id", company_id).execute()
    all_tickets = tickets.data or []
    total = len(all_tickets)

    # Status counts
    status_counts = {}
    for t in all_tickets:
        s = t.get("status", "open")
        status_counts[s] = status_counts.get(s, 0) + 1

    # Priority counts
    priority_counts = {}
    for t in all_tickets:
        p = t.get("priority", "Low")
        priority_counts[p] = priority_counts.get(p, 0) + 1

    # Category counts
    category_counts = {}
    for t in all_tickets:
        c = t.get("category", "Other")
        category_counts[c] = category_counts.get(c, 0) + 1

    # Sentiment counts
    sentiment_counts = {}
    for t in all_tickets:
        s = t.get("sentiment", "Neutral")
        sentiment_counts[s] = sentiment_counts.get(s, 0) + 1

    # Team distribution
    team_counts = {}
    for t in all_tickets:
        team = t.get("assigned_team", "Unknown")
        team_counts[team] = team_counts.get(team, 0) + 1

    # Team-wise resolved vs unresolved
    team_status = {}
    for t in all_tickets:
        team = t.get("assigned_team", "Unknown")
        if team not in team_status:
            team_status[team] = {"resolved": 0, "unresolved": 0, "open": 0, "in_progress": 0}
        st = t.get("status", "open")
        if st in team_status[team]:
            team_status[team][st] += 1

    return {
        "total_tickets": total,
        "status_counts": status_counts,
        "priority_counts": priority_counts,
        "category_counts": category_counts,
        "sentiment_counts": sentiment_counts,
        "team_counts": team_counts,
        "team_status": team_status,
    }


@router.get("/team")
def team_dashboard(user: dict = Depends(get_current_user)):
    """Stats for a specific team's dashboard."""
    db = get_supabase()

    if user["type"] == "team_member":
        team_id = user["team_id"]
    else:
        return {"error": "Use /api/dashboard/company for company accounts"}

    tickets = db.table("tickets").select("*").eq("team_id", team_id).execute()
    all_tickets = tickets.data or []
    total = len(all_tickets)

    status_counts = {}
    for t in all_tickets:
        s = t.get("status", "open")
        status_counts[s] = status_counts.get(s, 0) + 1

    priority_counts = {}
    for t in all_tickets:
        p = t.get("priority", "Low")
        priority_counts[p] = priority_counts.get(p, 0) + 1

    category_counts = {}
    for t in all_tickets:
        c = t.get("category", "Other")
        category_counts[c] = category_counts.get(c, 0) + 1

    sentiment_counts = {}
    for t in all_tickets:
        s = t.get("sentiment", "Neutral")
        sentiment_counts[s] = sentiment_counts.get(s, 0) + 1

    return {
        "total_tickets": total,
        "status_counts": status_counts,
        "priority_counts": priority_counts,
        "category_counts": category_counts,
        "sentiment_counts": sentiment_counts,
    }
