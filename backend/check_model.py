import sys
try:
    print("Python version:", sys.version)
    import tensorflow as tf
    print("TensorFlow version:", tf.__version__)
    model_path = "models/crop_disease_model.h5"
    print("Attempting to load model from:", model_path)
    class UpdatedDepthwiseConv2D(tf.keras.layers.DepthwiseConv2D):
        def __init__(self, *args, **kwargs):
            if 'groups' in kwargs:
                kwargs.pop('groups')
            super().__init__(*args, **kwargs)

    model = tf.keras.models.load_model(
        model_path, 
        custom_objects={'DepthwiseConv2D': UpdatedDepthwiseConv2D},
        compile=False
    )
    print("Model loaded successfully!")
    print("Input shape:", model.input_shape)
except Exception as e:
    print("Error loading model:", e)
    import traceback
    traceback.print_exc()
