from ml_models.trOCR import TrOCRWrapper
import pytesseract
from PIL import Image
import io

trocr = TrOCRWrapper()

def recognize_handwriting(image_bytes):
    try:
        text = trocr.predict_bytes(image_bytes)
        if text and len(text.strip()) > 0:
            return text
    except Exception:
        pass
    return recognize_printed(image_bytes)

def recognize_printed(image_bytes):
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        return pytesseract.image_to_string(img)
    except Exception:
        return ""
