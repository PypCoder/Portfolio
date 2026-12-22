"""Train the draw-a-digit model with your NumPy library and export it for the browser.

Usage: python train_digits.py <path to Neural-Network-from-Scratch> <folder with MNIST idx files> <out.json>
Needs numpy and scipy.
"""
import base64, json, sys, types
import numpy as np
from scipy.ndimage import affine_transform

repo, data, out = sys.argv[1:4]
sys.path.insert(0, repo)
# the repo imports nn.datasets, which .gitignore keeps out of GitHub; stand in for it
for name in ["nn.datasets", "nn.datasets.mnist", "nn.datasets.xor"]:
    sys.modules[name] = types.ModuleType(name)
sys.modules["nn.datasets.mnist"].load_mnist_data = None
sys.modules["nn.datasets.xor"].load_xor_data = None
from nn import NeuralNetwork, Dense, BatchNorm, ReLU, Dropout, Softmax, to_onehot  # noqa: E402

rng = np.random.default_rng(7)
np.random.seed(7)


def load(name, offset):
    return np.frombuffer(open(f"{data}/{name}", "rb").read(), np.uint8, offset=offset)


X = load("train-images-idx3-ubyte", 16).reshape(-1, 28, 28).astype(np.float32) / 255
y = to_onehot(load("train-labels-idx1-ubyte", 8), 10)
Xt = load("t10k-images-idx3-ubyte", 16).reshape(-1, 784).astype(np.float32) / 255
yt = to_onehot(load("t10k-labels-idx1-ubyte", 8), 10)


def jitter(images):
    """Random rotation, scale, slant and shift, so hand-drawn digits are recognised better."""
    result = np.empty_like(images)
    for i, image in enumerate(images):
        a, s, k = rng.uniform(-0.22, 0.22), rng.uniform(0.85, 1.15), rng.uniform(-0.15, 0.15)
        m = np.array([[np.cos(a), -np.sin(a) + k], [np.sin(a), np.cos(a)]]) / s
        centre = np.array([13.5, 13.5])
        offset = centre - m @ (centre + rng.uniform(-2, 2, 2))
        result[i] = affine_transform(image, m, offset=offset, order=1)
    return result


model = NeuralNetwork([
    Dense(784, 256), BatchNorm(256), ReLU(), Dropout(0.2),
    Dense(256, 128), BatchNorm(128), ReLU(), Dropout(0.2),
    Dense(128, 10), Softmax(),
])
for epoch in range(24):
    lr = 0.0015 * (0.5 ** (epoch // 7))
    model.train(jitter(X).reshape(-1, 784), y, epochs=1, lr=lr, batch_size=128, verbose=False)
    print(epoch + 1, round(float(model.evaluate(Xt, yt)) * 100, 2), flush=True)

# store weights as 8-bit integers to keep the download small
layers, dense = [], [l for l in model.layers if isinstance(l, Dense)]
norms = [l for l in model.layers if isinstance(l, BatchNorm)]
for i, d in enumerate(dense):
    scale = float(np.abs(d.W).max() / 127)
    q = np.round(d.W / scale).astype(np.int8)
    d.W = q.astype(np.float64) * scale
    layer = {"in": d.W.shape[0], "out": d.W.shape[1], "scale": scale,
             "w": base64.b64encode(q.tobytes()).decode(), "b": d.b.ravel().round(6).tolist()}
    if i < len(norms):
        n = norms[i]
        for key, value in [("gamma", n.gamma), ("beta", n.beta), ("mean", n.running_mean), ("var", n.running_var)]:
            layer[key] = value.ravel().round(6).tolist()
    layers.append(layer)

accuracy = round(float(model.evaluate(Xt, yt)) * 100, 2)
json.dump({"accuracy": accuracy, "layers": layers}, open(out, "w"), separators=(",", ":"))
print("exported accuracy", accuracy)
# reference outputs for checking the browser code
np.save("/tmp/ref_probs.npy", model.forward(Xt[:20], training=False))
