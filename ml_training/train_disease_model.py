"""
Transfer-learning plant disease classifier for AgroIntel.

Place dataset under ml_training/data/<class_name>/*.jpg
Run from repo root: python ml_training/train_disease_model.py
"""

from __future__ import annotations

import argparse
from pathlib import Path

import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.preprocessing.image import ImageDataGenerator

CLASS_LABELS = [
    "Healthy",
    "Early Blight",
    "Late Blight",
    "Leaf Mold",
    "Brown Spot",
    "Leaf Blast",
    "Gray Leaf Spot",
    "Common Rust",
    "Bacterial Blight",
    "Leaf Curl",
]

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "ml_training" / "data"
CHECKPOINT_DIR = ROOT / "ml_training" / "checkpoints"
OUTPUT_MODEL = ROOT / "backend" / "models" / "plant_disease_model.keras"


def build_model(num_classes: int) -> tf.keras.Model:
    base = MobileNetV2(weights="imagenet", include_top=False, input_shape=(224, 224, 3))
    base.trainable = False
    inputs = layers.Input(shape=(224, 224, 3))
    x = base(inputs, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(num_classes, activation="softmax")(x)
    return models.Model(inputs, outputs)


def main(epochs: int, batch_size: int, fine_tune_epochs: int):
    if not DATA_DIR.exists():
        raise SystemExit(f"Dataset folder missing: {DATA_DIR}")

    train_gen = ImageDataGenerator(
        rescale=1.0 / 255,
        rotation_range=20,
        width_shift_range=0.1,
        height_shift_range=0.1,
        horizontal_flip=True,
        validation_split=0.2,
    )
    train_flow = train_gen.flow_from_directory(
        DATA_DIR,
        target_size=(224, 224),
        batch_size=batch_size,
        class_mode="categorical",
        subset="training",
    )
    val_flow = train_gen.flow_from_directory(
        DATA_DIR,
        target_size=(224, 224),
        batch_size=batch_size,
        class_mode="categorical",
        subset="validation",
    )

    num_classes = train_flow.num_classes
    model = build_model(num_classes)
    model.compile(optimizer="adam", loss="categorical_crossentropy", metrics=["accuracy"])

    CHECKPOINT_DIR.mkdir(parents=True, exist_ok=True)
    callbacks = [
        tf.keras.callbacks.ModelCheckpoint(
            str(CHECKPOINT_DIR / "best.keras"),
            save_best_only=True,
            monitor="val_accuracy",
        ),
        tf.keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True),
    ]

    model.fit(train_flow, validation_data=val_flow, epochs=epochs, callbacks=callbacks)

    base_model = model.layers[1]
    base_model.trainable = True
    for layer in base_model.layers[:-30]:
        layer.trainable = False
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-5), loss="categorical_crossentropy", metrics=["accuracy"])
    model.fit(train_flow, validation_data=val_flow, epochs=fine_tune_epochs, callbacks=callbacks)

    OUTPUT_MODEL.parent.mkdir(parents=True, exist_ok=True)
    model.save(OUTPUT_MODEL)
    print(f"Saved model to {OUTPUT_MODEL}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--epochs", type=int, default=8)
    parser.add_argument("--fine-tune-epochs", type=int, default=4)
    parser.add_argument("--batch-size", type=int, default=32)
    args = parser.parse_args()
    main(args.epochs, args.batch_size, args.fine_tune_epochs)
