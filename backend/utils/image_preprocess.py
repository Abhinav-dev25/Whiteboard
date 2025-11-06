import cv2
import numpy as np

def read_image_bytes(b):
    arr = np.frombuffer(b, np.uint8)
    return cv2.imdecode(arr, cv2.IMREAD_COLOR)

def to_bytes(img):
    success, buffer = cv2.imencode(".png", img)
    return buffer.tobytes()

def preprocess_for_ocr(image_bytes):
    img = read_image_bytes(image_bytes)
    if img is None:
        return image_bytes
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (3,3), 0)
    th = cv2.adaptiveThreshold(blurred,255,cv2.ADAPTIVE_THRESH_GAUSSIAN_C,cv2.THRESH_BINARY,11,2)
    colored = cv2.cvtColor(th, cv2.COLOR_GRAY2BGR)
    return to_bytes(colored)
