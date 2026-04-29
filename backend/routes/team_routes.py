import uuid
from fastapi import APIRouter, HTTPException, Depends
from database import get_supabase
from auth import require_company

router = APIRouter(prefix="/api/teams", tags=["Teams"])


@router.get("/")
def list_teams(user: dict = Depends(require_company)):
    """List all teams for the logged-in company."""
    db = get_supabase()
    result = db.table("teams").select("*").eq("company_id", user["company_id"]).execute()

    teams = []
    for team in result.data:
        # Count members per team
        members = db.table("team_members").select("id", count="exact").eq("team_id", team["id"]).execute()
        teams.append({
            **team,
            "member_count": members.count if members.count else 0,
        })

    return {"teams": teams}


@router.get("/{team_id}")
def get_team(team_id: str, user: dict = Depends(require_company)):
    """Get team details including invite code and members."""
    db = get_supabase()

    team = db.table("teams").select("*").eq("id", team_id).eq("company_id", user["company_id"]).execute()
    if not team.data:
        raise HTTPException(status_code=404, detail="Team not found")

    members = db.table("team_members").select("id, name, email, role, created_at").eq("team_id", team_id).execute()

    return {
        "team": team.data[0],
        "members": members.data,
    }
