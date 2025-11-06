from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os, uuid, json
from config import UPLOAD_FOLDER, PDF_FOLDER, MAX_CONTENT_LENGTH
from services.ocr_service import recognize_handwriting, recognize_printed
from services.caption_service import generate_caption_from_image
from services.summarizer_service import summarize_long_text
from utils.image_preprocess import preprocess_for_ocr

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH
CORS(app)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(PDF_FOLDER, exist_ok=True)

@app.route('/api/health')
def health():
    return jsonify({'status':'ok'})

@app.route('/api/upload-slide', methods=['POST'])
def upload_slide():
    f = request.files.get('image')
    if not f:
        return jsonify({'error':'no image'}), 400
    fname = f"{uuid.uuid4().hex}.png"
    path = os.path.join(app.config['UPLOAD_FOLDER'], fname)
    f.save(path)
    return jsonify({'id':fname, 'path':path})

@app.route('/api/ocr/handwriting', methods=['POST'])
def ocr_handwriting():
    img = request.files['image'].read()
    processed = preprocess_for_ocr(img)
    text = recognize_handwriting(processed)
    return jsonify({'text':text})

@app.route('/api/ocr/printed', methods=['POST'])
def ocr_printed():
    img = request.files['image'].read()
    processed = preprocess_for_ocr(img)
    text = recognize_printed(processed)
    return jsonify({'text':text})

@app.route('/api/caption', methods=['POST'])
def caption():
    img = request.files['image'].read()
    caption = generate_caption_from_image(img)
    return jsonify({'caption':caption})

@app.route('/api/summarize', methods=['POST'])
def summarize():
    data = request.get_json()
    text = data.get('text','')
    summary = summarize_long_text(text)
    return jsonify({'summary':summary})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
