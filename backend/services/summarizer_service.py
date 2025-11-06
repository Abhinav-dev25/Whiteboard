from ml_models.summarizer import SummarizerWrapper
summ = SummarizerWrapper()

def summarize_long_text(text):
    if not text.strip():
        return ""
    return summ.summarize(text)
