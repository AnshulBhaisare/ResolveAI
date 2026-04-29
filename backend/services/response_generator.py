from services.gemini_client import generate_text

def get_fallback_response(category, team):
    return f"We apologize for the inconvenience. Your issue has been categorized under {category} and assigned to our {team}. We will review the details and share the next steps as soon as possible."

def generate_response_and_summary(complaint, category, priority, sentiment, team):
    prompt = f"""
    You are an expert customer support agent.
    Review the following complaint details:
    Complaint: "{complaint}"
    Category: {category}
    Priority: {priority}
    Sentiment: {sentiment}
    Assigned Team: {team}

    Task 1: Generate a short summary (1-2 sentences) of the complaint.
    Task 2: Generate a polite, professional, short customer support response. Do NOT make any false promises. Do NOT give legal, medical, or financial advice. Acknowledge the issue, mention the assigned team, and assure them it's being looked into.

    Output format EXACTLY like this:
    SUMMARY:
    [Your summary here]

    RESPONSE:
    [Your response here]
    """
    
    output = generate_text(prompt)
    if not output:
        return "Complaint summary not available (API fallback).", get_fallback_response(category, team)
        
    summary = ""
    response = ""
    
    try:
        parts = output.split("RESPONSE:")
        if len(parts) == 2:
            summary = parts[0].replace("SUMMARY:", "").strip()
            response = parts[1].strip()
        else:
            response = output.strip()
    except Exception:
        response = get_fallback_response(category, team)
        
    return summary, response
