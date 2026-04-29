team_mapping = {
    "Billing / Payment": "Finance Support",
    "Refund / Cancellation": "Refund Team",
    "Technical Issue": "Technical Support",
    "Delivery / Service Delay": "Operations Team",
    "Product / Service Quality": "Quality Team",
    "Account / Login": "Account Support",
    "Staff / Support Behavior": "Customer Relations",
    "Policy / Documentation": "Policy Support",
    "Safety / Compliance": "Escalation Team",
    "Other": "General Support"
}

def assign_team(category):
    return team_mapping.get(category, "General Support")
