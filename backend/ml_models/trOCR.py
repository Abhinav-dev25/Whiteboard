import torch
from transformers import TrOCRProcessor, VisionEncoderDecoderModel
from PIL import Image
import io

class TrOCRWrapper:
    def __init__(self):
        self.model = None
        self.processor = None
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

    def ensure(self):
        if self.model is None:
            self.processor = TrOCRProcessor.from_pretrained("microsoft/trocr-base-handwritten")
            self.model = VisionEncoderDecoderModel.from_pretrained("microsoft/trocr-base-handwritten").to(self.device)

    def predict_bytes(self, image_bytes):
        self.ensure()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        pixel_values = self.processor(image, return_tensors="pt").pixel_values.to(self.device)
        outputs = self.model.generate(pixel_values)
        text = self.processor.batch_decode(outputs, skip_special_tokens=True)[0]
        return text
