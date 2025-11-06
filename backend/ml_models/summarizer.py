import torch
from transformers import BartTokenizer, BartForConditionalGeneration

class SummarizerWrapper:
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

    def ensure(self):
        if self.model is None:
            self.tokenizer = BartTokenizer.from_pretrained("facebook/bart-large-cnn")
            self.model = BartForConditionalGeneration.from_pretrained("facebook/bart-large-cnn").to(self.device)

    def summarize(self, text):
        self.ensure()
        inputs = self.tokenizer([text], truncation=True, max_length=1024, return_tensors='pt').to(self.device)
        summary_ids = self.model.generate(inputs['input_ids'], num_beams=4, max_length=150, early_stopping=True)
        return self.tokenizer.decode(summary_ids[0], skip_special_tokens=True)
