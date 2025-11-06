from transformers import VisionEncoderDecoderModel, ViTImageProcessor, AutoTokenizer, Seq2SeqTrainer, Seq2SeqTrainingArguments
from datasets import load_dataset
import torch

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

dataset = load_dataset("lambdalabs/pokemon-blip-captions", split="train[:500]")  # small example dataset

model = VisionEncoderDecoderModel.from_pretrained("nlpconnect/vit-gpt2-image-captioning").to(device)
feature_extractor = ViTImageProcessor.from_pretrained("nlpconnect/vit-gpt2-image-captioning")
tokenizer = AutoTokenizer.from_pretrained("nlpconnect/vit-gpt2-image-captioning")

def preprocess(batch):
    images = [img.convert("RGB") for img in batch["image"]]
    pixel_values = feature_extractor(images=images, return_tensors="pt").pixel_values
    labels = tokenizer(batch["text"], padding="max_length", truncation=True, return_tensors="pt").input_ids
    batch["pixel_values"] = pixel_values
    batch["labels"] = labels
    return batch

dataset = dataset.map(preprocess, batched=True, remove_columns=dataset.column_names)

args = Seq2SeqTrainingArguments(
    output_dir="./vitgpt2-ft",
    per_device_train_batch_size=2,
    num_train_epochs=2,
    learning_rate=5e-5
)

trainer = Seq2SeqTrainer(model=model, args=args, train_dataset=dataset)
trainer.train()

model.save_pretrained("vitgpt2-custom")
tokenizer.save_pretrained("vitgpt2-custom")
feature_extractor.save_pretrained("vitgpt2-custom")
print("ViT-GPT2 fine-tuning complete.")
