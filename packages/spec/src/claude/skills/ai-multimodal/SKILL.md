---
name: cf:ai-multimodal
description: Analyze images/audio/video/documentation with Gemini API. Use for vision analysis, transcription, OCR, design extraction, and deep multimodal understanding.
license: MIT
user-invocable: true
when_to_use: "Analyze media, transcribe audio, extract documents, or generate images."
category: utilities
keywords: [multimodal, image, audio, vision]
argument-hint: "[file-path] [prompt]"
metadata:
  author: haposoft
  version: "1.0.0"
---
# AI Multimodal

Analyze media, transcribe recordings, extract documents and generate images using Gemini.

## Setup

```bash
# Google Gemini (Analysis)
export GEMINI_API_KEY="your-key"  # https://aistudio.google.com/apikey
pip install google-genai python-dotenv pillow requests
```

## Quick Start

```bash
# Inspect model routing offline using process environment overrides.
python scripts/gemini_batch_process.py --files meeting.wav --dry-run

# These commands contact Google. Only upload authorized media.
python scripts/check_setup.py
python scripts/gemini_batch_process.py --files image.jpg --task analyze --prompt "Describe the layout"
python scripts/gemini_batch_process.py --files meeting.wav --task transcribe
python scripts/gemini_batch_process.py --files document.pdf --task extract
```

## Models

| Task | Default | Environment overrides in priority order |
|------|---------|-----------------------------------------|
| Analyze images, audio or video, transcribe, extract documents | [`gemini-3.8-flash`](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash) | `MULTIMODAL_MODEL`, `GEMINI_MODEL` |
| Generate images | [`gemini-3.1-flash-image`](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-image) | `IMAGE_GEN_MODEL`, `GEMINI_IMAGE_GEN_MODEL` |

`--model` takes priority. Choose a model that accepts the input and produces the requested output. [Gemma 4 31B](https://ai.google.dev/gemma/docs/core/model_card_4) cannot transcribe audio. Image generation may incur charges. A failed request never switches models automatically.

Google [retired Imagen 4 and Veo on Gemini API](https://ai.google.dev/gemini-api/docs/deprecations). The legacy SDK routes require compatible endpoints and explicit overrides. `generate-video` has no default and accepts `VIDEO_GEN_MODEL` or `--model`.

## Scripts

- **`gemini_batch_process.py`**: Gemini CLI for `transcribe|analyze|extract`. Pass local files with `--files`.
- **`media_optimizer.py`**: ffmpeg/Pillow preflight: compress/resize/convert media to stay within API limits.
- **`document_converter.py`**: PDF/image/Office → Markdown. Office fidelity depends on model and API support. Use PDF for page layout.
- **`check_setup.py`**: Setup checker for API keys and dependencies.

Generated images receive unique file names. Keep `--output` separate from inputs. Document conversion returns a failure and preserves the previous extraction if any file yields no text or fails. Use `--help` for options.

## References

Load for detailed guidance:

| Topic | File | Description |
|-------|------|-------------|
| Audio | `references/audio-processing.md` | Audio formats and limits, transcription (timestamps, speakers, segments), non-speech analysis, File API vs inline input. |
| Images | `references/vision-understanding.md` | Vision capabilities overview, supported formats and models, captioning/classification/VQA, detection and segmentation, OCR. |
| Video | `references/video-analysis.md` | Video analysis capabilities and supported formats, model/context choices, local/inline/YouTube inputs, clipping and FPS control. |

## Limits

Use the [model context and output limits](https://ai.google.dev/gemini-api/docs/models) alongside these input limits.

- The scripts upload files larger than 20 MiB via the Files API. This is a local threshold. Google lists [inline payload limits](https://ai.google.dev/gemini-api/docs/file-input-methods) of 100 MB, or 50 MB for PDFs. Allow for encoding and prompts.
- [Uploaded files](https://ai.google.dev/gemini-api/docs/files) expire after 48 hours, with up to 2 GB per file and 20 GB per project. [PDFs](https://ai.google.dev/gemini-api/docs/document-processing) still have a 50 MB and 1,000-page cap.
- For long transcripts, split the full audio into segments of at most 15 minutes. For video transcription, extract the entire audio track first. Check coverage, shift timestamps back to the original timeline and combine all segments. The segment length is a workflow recommendation.

**Transcription Output Requirements:**
- Format: Markdown
- Metadata: Duration, file size, generated date, description, file name, topics covered, etc.
- Parts: from-to (e.g., 00:00-00:15), audio chunk name, transcript, status, etc.
- Transcript format: 
  ```
  [HH:MM:SS -> HH:MM:SS] transcript content
  [HH:MM:SS -> HH:MM:SS] transcript content
  ...
  ```

## Outputs

**IMPORTANT:** Save extracted outputs next to the active task/spec report or under an obvious project artifact folder. Include exact output paths in the final report.

## Resources

- [Gemini API Docs](https://ai.google.dev/gemini-api/docs/)
- [Gemini Pricing](https://ai.google.dev/gemini-api/docs/pricing)
