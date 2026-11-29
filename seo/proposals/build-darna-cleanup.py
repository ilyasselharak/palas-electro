"""Removes sentences that name Electro Darna (or quote a price) from live product descriptions.

Only those sentences are dropped; the rest of each description is kept as is until the product gets its
full rewrite. Products already rewritten in a pending batch are skipped.
Run: python3 seo/proposals/build-darna-cleanup.py
"""
import json, re, pathlib

P = json.load(open("backups/seo/products.json"))
skip = {e["slug"] for e in json.load(open("seo/proposals/2026-11-29-products-batch-2-heating.json"))}
DARNA = re.compile(r"electro[\s-]?darna", re.I)
BAD = re.compile(r"electro[\s-]?darna|\d[\d\s.,]*\s?(?:DH|MAD|dirhams?)\b", re.I)

def clean(text):
    out_paras = []
    for para in text.split("\n"):
        if not BAD.search(para):
            out_paras.append(para)
            continue
        # Drop only the offending sentences inside the line; keep the rest of the line.
        sents = re.split(r"(?<=[.!?])\s+", para)
        kept = [s for s in sents if not BAD.search(s)]
        line = " ".join(kept).strip()
        if line and line not in ("**", "-", "*"):
            out_paras.append(line)
    text = "\n".join(out_paras)
    return re.sub(r"\n{3,}", "\n\n", text).strip()

entries = []
for p in P:
    if p["slug"] in skip:
        continue
    changes = {}
    for field in ("description", "shortDescription"):
        v = p.get(field) or ""
        if DARNA.search(v):
            new = clean(v)
            assert not DARNA.search(new), p["slug"]
            if new and new != v:
                changes[field] = new
    if changes:
        entries.append({"kind": "product", "slug": p["slug"], "source": "darna-cleanup",
                        "verify": ["Only sentences naming Electro Darna or quoting a price were removed; full rewrite pending."],
                        "changes": changes})

out = pathlib.Path("seo/proposals/2026-11-29-darna-cleanup.json")
out.write_text(json.dumps(entries, ensure_ascii=False, indent=2))
print(f"wrote {out} ({len(entries)} products)")
