import asyncio
import hashlib
import json
import os
import re
import sys
import time

import edge_tts

VOICES = {
    "us-female": "en-US-EmmaMultilingualNeural",
    "us-male": "en-US-AndrewMultilingualNeural",
    "uk-female": "en-GB-SoniaNeural",
    "uk-male": "en-GB-RyanNeural",
}

DATA_PATH = os.path.join("data", "phrases.json")
AUDIO_DIR = "audio"
MANIFEST_PATH = os.path.join(AUDIO_DIR, "manifest.json")
CONCURRENCY = 10
MAX_RETRIES = 4


def prepare_speech_text(text: str) -> str:
    if "→" in text:
        text = text.split("→", 1)[1]
    text = re.sub(r"\s*\(informal\)", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\s*\(or:\s*([^)]+)\)", r", or \1", text, flags=re.IGNORECASE)
    text = re.sub(r"\s*/\s*", " or ", text)
    text = re.sub(r"\[([^\]]+)\]", r"\1", text)
    text = text.replace("—", ", ")

    # Remove stiff vocative commas for natural classroom flow
    text = re.sub(
        r",\s+(everybody|everyone|class|please|students|folks|guys|team|all)\b",
        r" \1",
        text,
        flags=re.IGNORECASE,
    )
    # Remove stiff pauses after short conversational openers
    text = re.sub(
        r"^(OK|Okay|Right|Well|Now|Yes|No|Alright|Come on|So),\s+",
        r"\1 ",
        text,
        flags=re.IGNORECASE,
    )

    # Gentle phonetic tuning for remaining Indonesian names/terms (spoken only)
    text = re.sub(r"\bBudi Pranoto\b", "Boodee Prahnotoh", text)
    text = re.sub(r"\bBudi\b", "Boodee", text)
    text = re.sub(r"\(piket\)", "peeket", text, flags=re.IGNORECASE)

    return text.strip()


def make_hash(voice_name: str, spoken_text: str) -> str:
    return hashlib.sha256(f"{voice_name}|{spoken_text}".encode("utf-8")).hexdigest()[:16]


def load_manifest() -> dict:
    if os.path.exists(MANIFEST_PATH):
        try:
            with open(MANIFEST_PATH, encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}


def save_manifest(manifest: dict) -> None:
    os.makedirs(AUDIO_DIR, exist_ok=True)
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2, sort_keys=True)


async def generate_one(
    sem: asyncio.Semaphore,
    voice_key: str,
    voice_name: str,
    phrase_id: str,
    spoken_text: str,
    out_path: str,
) -> bool:
    tmp_path = out_path + ".tmp"
    async with sem:
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                comm = edge_tts.Communicate(spoken_text, voice_name)
                await comm.save(tmp_path)
                if os.path.exists(tmp_path) and os.path.getsize(tmp_path) > 100:
                    os.replace(tmp_path, out_path)
                    return True
            except Exception as exc:
                if attempt == MAX_RETRIES:
                    print(f"  [FAILED] {voice_key}/{phrase_id}: {exc}", flush=True)
                else:
                    await asyncio.sleep(0.8 * attempt)
            finally:
                if os.path.exists(tmp_path):
                    try:
                        os.remove(tmp_path)
                    except OSError:
                        pass
    return False


async def main() -> None:
    start = time.time()
    with open(DATA_PATH, encoding="utf-8") as f:
        data = json.load(f)

    phrases = [
        p
        for part in data["parts"]
        for sec in part["sections"]
        for sub in sec["subsections"]
        for p in sub["phrases"]
    ]
    for mod in data.get("academicModules", []):
        for sub in mod.get("subsections", []):
            phrases.extend(sub.get("phrases", []))

    manifest = load_manifest()
    tasks_info = []
    skipped = 0

    for voice_key, voice_name in VOICES.items():
        os.makedirs(os.path.join(AUDIO_DIR, voice_key), exist_ok=True)
        for p in phrases:
            pid = p["id"]
            spoken = prepare_speech_text(p["en"])
            h = make_hash(voice_name, spoken)
            key = f"{voice_key}/{pid}"
            out_path = os.path.join(AUDIO_DIR, voice_key, f"{pid}.mp3")

            if os.path.exists(out_path) and os.path.getsize(out_path) > 100 and manifest.get(key) == h:
                skipped += 1
            else:
                tasks_info.append((voice_key, voice_name, pid, spoken, h, key, out_path))

    total_needed = len(tasks_info)
    print(
        f"Phrases: {len(phrases)} x {len(VOICES)} voices = {len(phrases) * len(VOICES)} clips "
        f"(skipping {skipped} up-to-date, generating {total_needed})",
        flush=True,
    )

    if total_needed == 0:
        print("All audio clips are already up to date!", flush=True)
        return

    sem = asyncio.Semaphore(CONCURRENCY)
    generated = 0
    failed = 0

    async def worker(item):
        nonlocal generated, failed
        voice_key, voice_name, pid, spoken, h, key, out_path = item
        ok = await generate_one(sem, voice_key, voice_name, pid, spoken, out_path)
        if ok:
            manifest[key] = h
            generated += 1
        else:
            failed += 1

        done = generated + failed
        if done % 100 == 0 or done == total_needed:
            save_manifest(manifest)
            elapsed = time.time() - start
            print(
                f"Progress: {done}/{total_needed} (ok={generated}, failed={failed}) in {elapsed:.1f}s",
                flush=True,
            )

    await asyncio.gather(*(worker(item) for item in tasks_info))
    save_manifest(manifest)

    total_bytes = sum(
        os.path.getsize(os.path.join(root, fn))
        for root, _, files in os.walk(AUDIO_DIR)
        for fn in files
        if fn.endswith(".mp3")
    )
    elapsed = time.time() - start
    print(
        f"Done in {elapsed:.1f}s! Generated={generated}, Skipped={skipped}, Failed={failed}, "
        f"Total MP3 size={total_bytes / (1024 * 1024):.1f} MB",
        flush=True,
    )
    if failed > 0:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
