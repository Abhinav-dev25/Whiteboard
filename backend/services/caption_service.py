from ml_models.caption import VisionCaptionWrapper
cap = VisionCaptionWrapper()

def generate_caption_from_image(image_bytes):
    try:
        return cap.predict_bytes(image_bytes)
    except Exception:
        return ""
