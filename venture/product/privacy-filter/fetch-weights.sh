#!/bin/zsh
# Downloads the privacy filter's 4-bit weights (about 917 MB, Apache 2.0) at one fixed version into weights/ (git-ignored).
set -e
REV=7ffa9a043d54d1be65afb281eddf0ffbe629385b
cd "$(dirname "$0")/weights/openai/privacy-filter"
for f in config.json tokenizer.json tokenizer_config.json viterbi_calibration.json onnx/model_q4.onnx onnx/model_q4.onnx_data; do
  [[ -s "$f" ]] || { curl -fSL --retry 4 -C - -o "$f.part" "https://huggingface.co/openai/privacy-filter/resolve/$REV/$f" && mv "$f.part" "$f"; }
done
shasum -a 256 config.json tokenizer.json tokenizer_config.json viterbi_calibration.json onnx/model_q4.onnx onnx/model_q4.onnx_data
