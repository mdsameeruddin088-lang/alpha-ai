import os, json, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
def _key():
    k = os.environ.get("GROQ_API_KEY")
    if k: return k
    for line in open(os.path.join(HERE, ".env")):
        if line.startswith("GROQ_API_KEY="): return line.split("=", 1)[1].strip()
    raise RuntimeError("no GROQ_API_KEY")
def ask(messages, model="openai/gpt-oss-120b", max_tokens=1000):
    body = json.dumps({"model": model, "messages": messages, "max_tokens": max_tokens}).encode()
    req = urllib.request.Request("https://api.groq.com/openai/v1/chat/completions", body, {"Content-Type": "application/json", "Authorization": "Bearer " + _key(), "User-Agent": "alpha/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)["choices"][0]["message"]["content"].strip()
import wave, io, uuid
def transcribe(raw, model="whisper-large-v3-turbo"):
    buf = io.BytesIO()
    w = wave.open(buf, "wb")
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000)
    w.writeframes(raw); w.close()
    b = uuid.uuid4().hex
    def field(n, v): return ("--%s\r\nContent-Disposition: form-data; name=\"%s\"\r\n\r\n%s\r\n" % (b, n, v)).encode()
    head = ("--%s\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.wav\"\r\nContent-Type: audio/wav\r\n\r\n" % b).encode()
    body = field("model", model) + field("language", "en") + field("response_format", "text") + head + buf.getvalue() + ("\r\n--%s--\r\n" % b).encode()
    req = urllib.request.Request("https://api.groq.com/openai/v1/audio/transcriptions", body, {"Content-Type": "multipart/form-data; boundary=" + b, "Authorization": "Bearer " + _key(), "User-Agent": "alpha/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode().strip()
