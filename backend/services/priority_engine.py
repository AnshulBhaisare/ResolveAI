critical_keywords = ["fraud", "scam", "data breach", "legal action", "unsafe", "emergency", "unauthorized transaction", "money stolen", "harassment"]
high_keywords = ["charged twice", "money deducted", "account blocked", "service not working", "no response", "repeated issue", "urgent", "complaint unresolved"]
medium_keywords = ["delay", "refund pending", "damaged product", "wrong item", "poor service", "technical error"]

def determine_priority(text, sentiment):
    text_lower = text.lower()
    
    priority = "Low"
    
    if any(word in text_lower for word in critical_keywords):
        priority = "Critical"
    elif any(word in text_lower for word in high_keywords):
        priority = "High"
    elif any(word in text_lower for word in medium_keywords):
        priority = "Medium"
        
    # Sentiment bump
    if sentiment == "Very Negative":
        if priority == "Low":
            priority = "Medium"
        elif priority == "Medium":
            priority = "High"
        elif priority == "High":
            priority = "Critical"
            
    return priority
