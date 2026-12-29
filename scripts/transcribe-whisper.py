import json
import os
import sys
from faster_whisper import WhisperModel


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Uso: transcribe-whisper.py <audio.wav> [language] [model]")

    audio_path = sys.argv[1]
    language = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] else None
    model_name = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] else os.environ.get("WHISPER_MODEL", "base")

    model = WhisperModel(
        model_name,
        device="cpu",
        compute_type="int8",
        local_files_only=True,
    )
    segments, info = model.transcribe(
        audio_path,
        language=language,
        vad_filter=True,
    )

    out = [
        {
            "start": round(float(seg.start), 3),
            "end": round(float(seg.end), 3),
            "text": seg.text.strip(),
        }
        for seg in segments
        if seg.text and seg.text.strip()
    ]

    print(
        json.dumps(
            {
                "language": getattr(info, "language", language),
                "segments": out,
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
