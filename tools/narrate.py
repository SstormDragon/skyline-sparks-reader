"""Render one chapter with OpenAI Realtime. Run on the publisher's computer."""
import argparse
import base64
import json
import os
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def speak(socket, passage):
    socket.send(json.dumps({"type": "response.create", "response": {
        "conversation": "none", "output_modalities": ["audio"],
        "audio": {"output": {"voice": "marin", "format": {"type": "audio/pcm", "rate": 24000}}},
        "instructions": "Read the supplied fiction aloud verbatim in English as an audiobook. Use gentle shifts for dialogue. Start with the first word and finish with the last. Add no commentary.",
        "input": [{"type": "message", "role": "user", "content": [
            {"type": "input_text", "text": passage}]}]
    }}))
    samples = bytearray()
    transcript = []
    while True:
        event = json.loads(socket.recv())
        kind = event["type"]
        if kind == "error":
            raise RuntimeError(event["error"].get("message", "OpenAI request failed"))
        if kind == "response.output_audio.delta":
            samples.extend(base64.b64decode(event["delta"], validate=True))
        elif kind == "response.output_audio_transcript.done":
            transcript.append(event["transcript"])
        elif kind == "response.done":
            if event["response"]["status"] != "completed" or not samples or not transcript:
                raise RuntimeError("Incomplete narration. The existing chapter audio is intact.")
            return samples, " ".join(transcript)


def passages(text):
    batch = []
    length = 0
    for paragraph in text.split("\n\n"):
        if batch and length + len(paragraph) > 1500:
            yield "\n\n".join(batch)
            batch, length = [], 0
        batch.append(paragraph)
        length += len(paragraph) + 2
    if batch:
        yield "\n\n".join(batch)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chapter", type=int, choices=range(1, 9))
    args = parser.parse_args()
    key = os.getenv("OPENAI_API_KEY")
    if not key:
        parser.exit(2, "Set OPENAI_API_KEY in the publisher's local environment.\n")
    from websocket import create_connection
    name = f"chapter-{args.chapter:02}"
    output = ROOT / "gpt-output"
    output.mkdir(exist_ok=True)
    text = (ROOT / "text" / (name + ".txt")).read_text(encoding="utf-8")
    with tempfile.TemporaryDirectory(dir=output) as work:
        work = Path(work)
        socket = create_connection("wss://api.openai.com/v1/realtime?model=gpt-realtime-2.1-mini",
                                   header=["Authorization: Bearer " + key], timeout=120)
        try:
            transcripts = []
            with (work / "speech.pcm").open("wb") as raw:
                for part in passages(text):
                    audio, transcript = speak(socket, part)
                    raw.write(audio)
                    raw.write(bytes(12000))
                    transcripts.append(transcript)
        finally:
            socket.close()
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-f", "s16le", "-ar", "24000",
                        "-ac", "1", "-i", str(work / "speech.pcm"), "-c:a", "libmp3lame", "-b:a", "64k",
                        str(work / (name + ".mp3"))], check=True)
        (work / (name + ".txt")).write_text("\n\n".join(transcripts), encoding="utf-8")
        for extension in (".txt", ".mp3"):
            (work / (name + extension)).replace(output / (name + extension))
    print("Review the MP3 and transcript in gpt-output before replacing the track in audio.")


if __name__ == "__main__":
    main()
