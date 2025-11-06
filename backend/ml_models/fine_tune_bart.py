from transformers import BartTokenizer, BartForConditionalGeneration, Trainer, TrainingArguments
from datasets import load_dataset
import torch

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

dataset = load_dataset("cnn_dailymail", "3.0.0", split="train[:500]")

tokenizer = BartTokenizer.from_pretrained("facebook/bart-large-cnn")
model = BartForConditionalGeneration.from_pretrained("facebook/bart-large-cnn").to(device)

def preprocess(batch):
    inputs = tokenizer(batch["article"], max_length=512, truncation=True, padding="max_length")
    outputs = tokenizer(batch["highlights"], max_length=128, truncation=True, padding="max_length")
    batch["input_ids"] = inputs["input_ids"]
    batch["attention_mask"] = inputs["attention_mask"]
    batch["labels"] = outputs["input_ids"]
    return batch

dataset = dataset.map(preprocess, batched=True, remove_columns=dataset.column_names)

args = TrainingArguments(
    output_dir="./bart-ft",
    per_device_train_batch_size=2,
    num_train_epochs=2,
    learning_rate=3e-5
)

trainer = Trainer(model=model, args=args, train_dataset=dataset)
trainer.train()

model.save_pretrained("bart-custom")
tokenizer.save_pretrained("bart-custom")
print("BART summarization fine-tuning complete.")
