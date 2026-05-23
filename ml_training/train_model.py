"""
AgroIntel — Plant disease model training (Transfer Learning)

Uses TensorFlow/Keras MobileNetV2 on a PlantVillage-style folder structure.
If no local dataset exists, downloads a small public subset via tensorflow_datasets
or generates synthetic demo data for proof-of-concept.

Usage (from project root):
  pip install tensorflow tensorflow-datasets
  python ml_training/train_model.py

Output:
  backend/models/plant_disease_model.keras
  backend/models/class_labels.json
"""
import json
import os
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
BACKEND_MODELS = ROOT / "backend" / "models"
DATA_DIR = Path(__file__).resolve().parent / "data"

CLASS_LABELS = [
    "Tomato___healthy",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Potato___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Corn___healthy",
    "Corn___Common_rust",
    "Corn___Northern_Leaf_Blight",
    "Corn___Gray_leaf_spot",
    "Rice___healthy",
    "Rice___Brown_spot",
    "Rice___Leaf_blast",
    "Wheat___healthy",
    "Wheat___Brown_rust",
    "Wheat___Septoria",
]

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = int(os.environ.get("TRAIN_EPOCHS", "8"))
USE_SYNTHETIC = os.environ.get("USE_SYNTHETIC", "1") == "1"


def build_model(num_classes: int):
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers

    base = keras.applications.MobileNetV2(
        input_shape=(*IMG_SIZE, 3),
        include_top=False,
        weights="imagenet",
    )
    base.trainable = False

    inputs = keras.Input(shape=(*IMG_SIZE, 3))
    x = keras.applications.mobilenet_v2.preprocess_input(inputs)
    x = base(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(num_classes, activation="softmax")(x)
    model = keras.Model(inputs, outputs)
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-4),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def try_load_plantvillage():
    """Attempt to load plant_village via tensorflow_datasets."""
    try:
        import tensorflow as tf
        import tensorflow_datasets as tfds

        print("Loading plant_village dataset (subset)...")
        ds, info = tfds.load(
            "plant_village",
            split="train[:20%]",
            as_supervised=True,
            with_info=True,
        )
        label_names = info.features["label"].names
        num_classes = len(label_names)

        def preprocess(image, label):
            image = tf.image.resize(image, IMG_SIZE)
            image = tf.cast(image, tf.float32)
            return image, label

        ds = ds.map(preprocess).batch(BATCH_SIZE).prefetch(tf.data.AUTOTUNE)
        val_ds, info_val = tfds.load(
            "plant_village",
            split="validation[:10%]",
            as_supervised=True,
            with_info=True,
        )
        val_ds = val_ds.map(preprocess).batch(BATCH_SIZE).prefetch(tf.data.AUTOTUNE)
        return ds, val_ds, num_classes, label_names
    except Exception as e:
        print(f"Could not load plant_village: {e}")
        return None


def generate_synthetic_dataset(samples_per_class: int = 40):
    """Generate colored noise images per class for demo training when no dataset."""
    import tensorflow as tf

    print("Generating synthetic training data for demo (set USE_SYNTHETIC=0 to skip)...")
    n = len(CLASS_LABELS)
    images, labels = [], []
    rng = np.random.default_rng(42)
    for cls_idx in range(n):
        for _ in range(samples_per_class):
            base_color = rng.integers(20, 200, size=3)
            img = np.ones((*IMG_SIZE, 3), dtype=np.float32)
            for c in range(3):
                img[:, :, c] *= base_color[c] / 255.0
            noise = rng.normal(0, 0.08, img.shape).astype(np.float32)
            img = np.clip(img + noise, 0, 1)
            if cls_idx % 3 != 0:
                cv2 = __import__("cv2")
                spots = rng.integers(0, 255, (20, 20, 3), dtype=np.uint8)
                y, x = rng.integers(0, 180, size=2)
                img[y : y + 20, x : x + 20] = spots.astype(np.float32) / 255.0
            images.append(img)
            labels.append(cls_idx)

    images = np.array(images, dtype=np.float32)
    labels = np.array(labels, dtype=np.int32)
    split = int(0.85 * len(images))
    train_ds = tf.data.Dataset.from_tensor_slices((images[:split], labels[:split]))
    val_ds = tf.data.Dataset.from_tensor_slices((images[split:], labels[split:]))
    train_ds = train_ds.shuffle(512).batch(BATCH_SIZE).prefetch(tf.data.AUTOTUNE)
    val_ds = val_ds.batch(BATCH_SIZE).prefetch(tf.data.AUTOTUNE)
    return train_ds, val_ds, n, CLASS_LABELS


def load_from_folder():
    """Load dataset from ml_training/data/<class_name>/*.jpg"""
    import tensorflow as tf

    if not DATA_DIR.exists():
        return None
    subdirs = [d for d in DATA_DIR.iterdir() if d.is_dir()]
    if len(subdirs) < 2:
        return None

    train_ds = tf.keras.utils.image_dataset_from_directory(
        DATA_DIR,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        validation_split=0.2,
        subset="training",
        seed=42,
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        DATA_DIR,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        validation_split=0.2,
        subset="validation",
        seed=42,
    )
    class_names = train_ds.class_names
    return train_ds, val_ds, len(class_names), class_names


def main():
    import tensorflow as tf

    BACKEND_MODELS.mkdir(parents=True, exist_ok=True)

    train_ds, val_ds, num_classes, label_names = None, None, len(CLASS_LABELS), CLASS_LABELS

    folder_data = load_from_folder()
    if folder_data:
        train_ds, val_ds, num_classes, label_names = folder_data
        print(f"Loaded folder dataset with {num_classes} classes")
    elif not USE_SYNTHETIC:
        pv = try_load_plantvillage()
        if pv:
            train_ds, val_ds, num_classes, label_names = pv
    if train_ds is None:
        train_ds, val_ds, num_classes, label_names = generate_synthetic_dataset()

    if len(label_names) != len(CLASS_LABELS):
        label_names = CLASS_LABELS[:num_classes] if num_classes <= len(CLASS_LABELS) else label_names

    print(f"Training with {num_classes} classes, {EPOCHS} epochs...")
    model = build_model(num_classes)

    callbacks = [
        tf.keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True),
        tf.keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=2),
    ]

    history = model.fit(train_ds, validation_data=val_ds, epochs=EPOCHS, callbacks=callbacks)

    model_path = BACKEND_MODELS / "plant_disease_model.keras"
    labels_path = BACKEND_MODELS / "class_labels.json"
    model.save(str(model_path))

    export_labels = CLASS_LABELS if num_classes == len(CLASS_LABELS) else list(label_names)
    with open(labels_path, "w", encoding="utf-8") as f:
        json.dump(export_labels[:num_classes], f, indent=2)

    print(f"Model saved: {model_path}")
    print(f"Labels saved: {labels_path}")
    print(f"Final val accuracy: {max(history.history.get('val_accuracy', [0])):.4f}")


if __name__ == "__main__":
    main()
