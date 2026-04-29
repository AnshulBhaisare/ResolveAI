from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

analyzer = SentimentIntensityAnalyzer()

def analyze_sentiment(text):
    if not text:
        return "Neutral"
    scores = analyzer.polarity_scores(text)
    compound = scores['compound']
    
    if compound >= 0.05:
        return "Positive"
    elif -0.05 < compound < 0.05:
        return "Neutral"
    elif -0.5 < compound <= -0.05:
        return "Negative"
    else:
        return "Very Negative"
