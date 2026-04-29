from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# Lazy load model to avoid freezing
_model = None

def get_model():
    global _model
    if _model is None:
        _model = SentenceTransformer('all-MiniLM-L6-v2')
    return _model

categories = {
    "Billing / Payment": "complaints about charges, transactions, invoices, payment failure, duplicate payment, money deduction, debit",
    "Refund / Cancellation": "refund, cancel, return, money back, cancellation",
    "Technical Issue": "error, bug, crash, not working, login failed, glitch",
    "Delivery / Service Delay": "delayed, late, not delivered, waiting, slow",
    "Product / Service Quality": "bad quality, broken, poor service, damaged, defective",
    "Account / Login": "password, account blocked, login, otp, sign in, locked",
    "Staff / Support Behavior": "rude, unhelpful, bad attitude, ignored",
    "Policy / Documentation": "terms, policy, rules, terms and conditions",
    "Safety / Compliance": "fraud, scam, legal, unsafe, data breach, hacked"
}

keywords = {
    "Billing / Payment": ["charged", "payment", "transaction", "debit", "deducted", "invoice", "billed", "money deduction"],
    "Refund / Cancellation": ["refund", "cancel", "return", "money back"],
    "Technical Issue": ["error", "bug", "crash", "not working", "login failed", "down"],
    "Delivery / Service Delay": ["delayed", "late", "not delivered", "waiting", "delay"],
    "Account / Login": ["password", "account blocked", "login", "otp", "locked"],
    "Safety / Compliance": ["fraud", "scam", "legal", "unsafe", "data breach", "hacked", "stolen"]
}

def classify_category(text):
    text_lower = text.lower()
    
    # 1. Keyword matching
    for cat, words in keywords.items():
        for word in words:
            if word in text_lower:
                return cat
                
    # 2. Semantic matching
    model = get_model()
    cat_names = list(categories.keys())
    cat_descriptions = list(categories.values())
    
    cat_embeddings = model.encode(cat_descriptions)
    text_embedding = model.encode([text])
    
    similarities = cosine_similarity(text_embedding, cat_embeddings)[0]
    best_idx = np.argmax(similarities)
    best_score = similarities[best_idx]
    
    if best_score > 0.3: # Threshold
        return cat_names[best_idx]
    
    return "Other"
