import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from database import get_supabase
from auth import hash_password, verify_password, create_access_token, get_current_user, require_company, require_team_member
from fastapi import Depends

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# ── Default & Optional Teams ──
DEFAULT_TEAMS = [
    "Customer Support",
    "Technical Support",
    "Billing & Payments",
    "Operations",
]

OPTIONAL_TEAMS = [
    "Quality Assurance",
    "Escalation & Compliance",
    "HR & Staff Relations",
    "Account Management",
]


# ── Request / Response Models ──

class CompanySignupRequest(BaseModel):
    company_name: str
    email: str
    password: str
    selected_teams: list[str] = []  # optional teams the company wants to add
    custom_teams: list[str] = []    # company-defined custom team names


class TeamSignupRequest(BaseModel):
    invite_code: str
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str
    login_type: str  # "company" or "team"


class TeamOption(BaseModel):
    name: str
    is_default: bool


# ── Endpoints ──

@router.get("/team-options")
def get_team_options():
    """Return available team options for the company signup form."""
    options = []
    for t in DEFAULT_TEAMS:
        options.append({"name": t, "is_default": True})
    for t in OPTIONAL_TEAMS:
        options.append({"name": t, "is_default": False})
    return {"default_teams": DEFAULT_TEAMS, "optional_teams": OPTIONAL_TEAMS}


@router.post("/company/signup")
def company_signup(req: CompanySignupRequest):
    db = get_supabase()

    # Check if email already exists
    existing = db.table("companies").select("id").eq("email", req.email).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Build team list: defaults + selected optional + custom
    all_teams = list(DEFAULT_TEAMS)
    for team_name in req.selected_teams:
        if team_name in OPTIONAL_TEAMS and team_name not in all_teams:
            all_teams.append(team_name)
    for team_name in req.custom_teams:
        clean_name = team_name.strip()
        if clean_name and clean_name not in all_teams:
            all_teams.append(clean_name)

    # Create company
    company_id = str(uuid.uuid4())
    db.table("companies").insert({
        "id": company_id,
        "name": req.company_name,
        "email": req.email,
        "password_hash": hash_password(req.password),
    }).execute()

    # Create teams with invite codes
    teams_created = []
    for team_name in all_teams:
        invite_code = uuid.uuid4().hex[:8].upper()
        team_id = str(uuid.uuid4())
        db.table("teams").insert({
            "id": team_id,
            "company_id": company_id,
            "name": team_name,
            "invite_code": invite_code,
        }).execute()
        teams_created.append({
            "id": team_id,
            "name": team_name,
            "invite_code": invite_code,
        })

    # Generate token
    token = create_access_token({
        "id": company_id,
        "type": "company",
        "company_id": company_id,
        "email": req.email,
        "name": req.company_name,
    })

    return {
        "token": token,
        "user": {
            "id": company_id,
            "type": "company",
            "name": req.company_name,
            "email": req.email,
        },
        "teams": teams_created,
    }


@router.post("/team/signup")
def team_signup(req: TeamSignupRequest):
    db = get_supabase()

    # Find team by invite code
    team_result = db.table("teams").select("*").eq("invite_code", req.invite_code).execute()
    if not team_result.data:
        raise HTTPException(status_code=400, detail="Invalid invite code")
    team = team_result.data[0]

    # Check if email already used
    existing = db.table("team_members").select("id").eq("email", req.email).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Create team member
    member_id = str(uuid.uuid4())
    db.table("team_members").insert({
        "id": member_id,
        "team_id": team["id"],
        "name": req.name,
        "email": req.email,
        "password_hash": hash_password(req.password),
        "role": "member",
    }).execute()

    # Get company info
    company = db.table("companies").select("id, name").eq("id", team["company_id"]).execute()
    company_name = company.data[0]["name"] if company.data else "Unknown"

    token = create_access_token({
        "id": member_id,
        "type": "team_member",
        "team_id": team["id"],
        "company_id": team["company_id"],
        "email": req.email,
        "name": req.name,
        "team_name": team["name"],
    })

    return {
        "token": token,
        "user": {
            "id": member_id,
            "type": "team_member",
            "name": req.name,
            "email": req.email,
            "team_name": team["name"],
            "company_name": company_name,
        },
    }


@router.post("/login")
def login(req: LoginRequest):
    db = get_supabase()

    if req.login_type == "company":
        result = db.table("companies").select("*").eq("email", req.email).execute()
        if not result.data:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        user = result.data[0]
        if not verify_password(req.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        token = create_access_token({
            "id": user["id"],
            "type": "company",
            "company_id": user["id"],
            "email": user["email"],
            "name": user["name"],
        })
        return {
            "token": token,
            "user": {
                "id": user["id"],
                "type": "company",
                "name": user["name"],
                "email": user["email"],
            },
        }

    elif req.login_type == "team":
        result = db.table("team_members").select("*").eq("email", req.email).execute()
        if not result.data:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        member = result.data[0]
        if not verify_password(req.password, member["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        # Get team and company info
        team = db.table("teams").select("*").eq("id", member["team_id"]).execute()
        team_data = team.data[0] if team.data else {}
        company = db.table("companies").select("name").eq("id", team_data.get("company_id", "")).execute()

        token = create_access_token({
            "id": member["id"],
            "type": "team_member",
            "team_id": member["team_id"],
            "company_id": team_data.get("company_id", ""),
            "email": member["email"],
            "name": member["name"],
            "team_name": team_data.get("name", ""),
        })
        return {
            "token": token,
            "user": {
                "id": member["id"],
                "type": "team_member",
                "name": member["name"],
                "email": member["email"],
                "team_name": team_data.get("name", ""),
                "company_name": company.data[0]["name"] if company.data else "",
            },
        }
    else:
        raise HTTPException(status_code=400, detail="login_type must be 'company' or 'team'")


@router.get("/me")
def get_me(user: dict = Depends(get_current_user)):
    return user


@router.delete("/company")
def delete_company(user: dict = Depends(require_company)):
    """Delete company account and all associated data (cascading)."""
    db = get_supabase()
    db.table("companies").delete().eq("id", user["company_id"]).execute()
    return {"message": "Company account deleted"}


@router.delete("/team-member")
def delete_member(user: dict = Depends(require_team_member)):
    """Delete team member account."""
    db = get_supabase()
    db.table("team_members").delete().eq("id", user["id"]).execute()
    return {"message": "Member account deleted"}
