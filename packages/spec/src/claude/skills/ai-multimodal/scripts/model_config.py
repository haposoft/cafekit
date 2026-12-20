"""Capability-specific defaults for the Gemini generateContent clients."""

import os
from pathlib import Path

ANALYSIS_MODEL_DEFAULT = 'gemini-3.8-flash'
IMAGE_MODEL_DEFAULT = 'gemini-3.1-flash-image'
# Conservative local threshold, leaving room for base64, instructions and metadata.
INLINE_FILE_BYTES = 20 * 1024 * 1024


def get_default_model(task: str) -> str:
    if task == 'generate':
        return (os.getenv('IMAGE_GEN_MODEL') or os.getenv('GEMINI_IMAGE_GEN_MODEL')
                or IMAGE_MODEL_DEFAULT)
    if task == 'generate-video':
        # Veo was retired on Gemini API. Omni requires a different API.
        return os.getenv('VIDEO_GEN_MODEL') or ''
    return os.getenv('MULTIMODAL_MODEL') or os.getenv('GEMINI_MODEL') or ANALYSIS_MODEL_DEFAULT


def validate_model_task_combination(model: str, task: str, files=()) -> None:
    """Reject known incompatible routes without changing an explicit override."""
    name = model.removeprefix('models/')
    if task == 'generate-video':
        if not name.startswith('veo-'):
            raise ValueError('Gemini API retired Veo. This legacy route needs a compatible '
                             'Veo endpoint and explicit --model or VIDEO_GEN_MODEL.')
        if files:
            raise ValueError('Use --reference-images for video generation')
        return

    image_model = name.startswith('gemini-') and ('-image' in name or 'nano-banana' in name)
    if task == 'generate':
        if name.startswith('imagen-'):
            if files:
                raise ValueError('Imagen only supports prompt input here')
        elif not image_model:
            raise ValueError(f'Image generation requires an image model such as {IMAGE_MODEL_DEFAULT}')
        return
    if image_model or name.startswith(('veo-', 'imagen-')):
        raise ValueError('Select a multimodal text-output model for analysis and transcription')
    has_audio = any(Path(path).suffix.lower() in {'.mp3', '.wav', '.aac', '.flac', '.ogg',
                                                '.aiff', '.m4a'} for path in files)
    if (task == 'transcribe' or has_audio) and name.startswith('gemma-4-31b'):
        raise ValueError(f'{model} does not support audio. Select {ANALYSIS_MODEL_DEFAULT} or another audio model.')
