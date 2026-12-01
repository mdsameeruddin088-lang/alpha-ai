import json, re, brain
SYS = "You control a computer for the user. Convert the request into JSON only: {\"actions\":[{\"tool\":\"open\",\"input\":\"youtube\"}]}. Tools: open (a website name like youtube or gmail), search (a Google search query), play (a song or video to play on YouTube), write (a short description of what to write, never the text itself), say (a short spoken answer). Use 1 to 5 actions in the right order. No markdown."
def plan(q):
    raw = brain.ask([{"role": "system", "content": SYS}, {"role": "user", "content": q}], max_tokens=800)
    raw = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip())
    acts = json.loads(raw)["actions"]
    ok = {"open", "search", "play", "write", "say"}
    out = [(a["tool"], str(a["input"]).strip()) for a in acts if isinstance(a, dict) and a.get("tool") in ok and str(a.get("input", "")).strip()]
    return out[:5]
