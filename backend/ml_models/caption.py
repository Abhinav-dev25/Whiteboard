import torch
from transformers import VisionEncoderDecoderModel, ViTImageProcessor, AutoTokenizer
from PIL import Image
import io

class VisionCaptionWrapper:
    def __init__(self):
        self.model = None
        self.feature_extractor = None
        self.tokenizer = None
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

    def ensure(self):
        if self.model is None:
            self.model = VisionEncoderDecoderModel.from_pretrained("nlpconnect/vit-gpt2-image-captioning").to(self.device)
            self.feature_extractor = ViTImageProcessor.from_pretrained("nlpconnect/vit-gpt2-image-captioning")
            self.tokenizer = AutoTokenizer.from_pretrained("nlpconnect/vit-gpt2-image-captioning")

    def predict_bytes(self, image_bytes):
        self.ensure()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        pixel_values = self.feature_extractor(images=image, return_tensors="pt").pixel_values.to(self.device)
        output_ids = self.model.generate(pixel_values, num_beams=4, max_length=64)
        return self.tokenizer.decode(output_ids[0], skip_special_tokens=True)
