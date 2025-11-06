from transformers import TrOCRProcessor, VisionEncoderDecoderModel, Seq2SeqTrainingArguments, Seq2SeqTrainer
from datasets import load_dataset
import torch
from PIL import Image
import io

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print("Device:", device)

# Example dataset
dataset = load_dataset("Kratos-AI/KAI_handwriting-ocr", split="train[:200]")

processor = TrOCRProcessor.from_pretrained("microsoft/trocr-base-handwritten")
model = VisionEncoderDecoderModel.from_pretrained("microsoft/trocr-base-handwritten").to(device)

def preprocess(batch):
    images = [Image.open(io.BytesIO(b)).convert("RGB") for b in batch["image_bytes"]]
    pixel_values = processor(images=images, return_tensors="pt", padding=True).pixel_values
    labels = processor.tokenizer(batch["text"], padding="max_length", truncation=True, return_tensors="pt").input_ids
    batch["pixel_values"] = pixel_values
    batch["labels"] = labels
    return batch

dataset = dataset.map(preprocess, batched=True, remove_columns=dataset.column_names)

args = Seq2SeqTrainingArguments(
    output_dir="./trocr-ft",
    per_device_train_batch_size=4,
    num_train_epochs=2,
    learning_rate=5e-5,
    predict_with_generate=True
)

trainer = Seq2SeqTrainer(model=model, args=args, train_dataset=dataset)
trainer.train()

model.save_pretrained("trocr-custom")
processor.save_pretrained("trocr-custom")
print("TrOCR fine-tuning complete.")
