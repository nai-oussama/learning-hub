---
title: Image Classifier with Transfer Learning
difficulty: Advanced
time: 10–14 hours
summary: Build an image classifier for a problem you care about. Collect or choose a dataset, fine-tune a pretrained CNN in PyTorch, analyse its mistakes and serve predictions from a small web demo.
---

You'll build a complete image classifier, from data to demo. Pick a problem that interests you: recognizing plant diseases, dog breeds, food dishes, types of rock, your own handwriting… The skills are the same either way.

## Choose your data

- **Option A, a ready dataset:** `torchvision.datasets.Food101`, `Flowers102`, `OxfordIIITPet`, or anything on Kaggle.
- **Option B, collect your own:** at least 5 classes and 100+ images per class, organized as `data/<class_name>/*.jpg` and loaded with `torchvision.datasets.ImageFolder`.

Use a GPU: Google Colab and Kaggle both offer free ones.

## Requirements

### Data
- [ ] Split into train / validation / test (stratified, fixed seed) and report the class counts
- [ ] Show a grid of 16 training images with their labels
- [ ] Training augmentation (flips, crops, colour jitter); validation and test only resize and normalize

### Baselines
- [ ] Train the `SmallCNN` from the lessons from scratch and record its validation accuracy

### Transfer learning
- [ ] Fine-tune a pretrained `resnet18` or `efficientnet_b0`: train the head with a frozen backbone, then unfreeze and fine-tune with a lower learning rate
- [ ] Use AdamW, a learning-rate schedule and mixed precision
- [ ] Save the best checkpoint by validation loss
- [ ] Plot training and validation loss and accuracy

### Evaluate
- [ ] Test-set accuracy and a per-class precision/recall table (`sklearn.metrics.classification_report`)
- [ ] A confusion matrix. Which classes get confused?
- [ ] A grid of the 16 most confidently wrong test images. What do they have in common?

### Demo
- [ ] A small [Gradio](https://www.gradio.app/) app: upload an image, see the top 3 classes and their probabilities
- [ ] A README with your results, the confusion matrix, a screenshot of the demo, and the model's known limitations

## Stretch goals

- [ ] Compare three backbones on accuracy, model size and inference time
- [ ] Visualize what the model looks at with Grad-CAM (the `pytorch-grad-cam` package)
- [ ] Deploy the Gradio demo for free on Hugging Face Spaces
