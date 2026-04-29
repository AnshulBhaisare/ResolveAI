import pandas as pd
import re

def clean_text(text):
    if pd.isna(text) or not isinstance(text, str):
        return ""
    # lowercase
    text = text.lower()
    # remove extra spaces
    text = re.sub(r'\s+', ' ', text)
    # remove repeated punctuation
    text = re.sub(r'([.!?])\1+', r'\1', text)
    return text.strip()
