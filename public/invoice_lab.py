"""Offline practice data for labs 57–74. Python 3.10+, standard library only.

Run python3 invoice_lab.py dev to create 80 development cases.
Freeze your pipeline before running python3 invoice_lab.py test.
Pass --out PATH for a different, empty destination. Only index documents/.
"""
import argparse
import json
from pathlib import Path
from random import Random


def generate(split):
    vendors = ["Harbour Stationery", "River Rail", "Green Table", "West Cloud", "Indigo Books"]
    for v in (range(4) if split == "dev" else [4]):
        for i in range(4):
            rng = Random(3100 + 7*v + i)
            vendor = vendors[v]
            code = f"INV-{i+1:03}"
            key = f"{chr(65+v)}-{code}"
            subtotal = 0 if i == 0 else rng.randrange(1000, 90000)
            tax = 0 if i < 2 else round(subtotal * 0.05)
            total = subtotal + tax
            date = f"2027-02-{1+v*4+i:02}"
            def money(n):
                return f"INR {n//100}.{n%100:02}"
            header = f"{vendor}\nDocument {code}\nIssued {date}"
            amounts = f"Subtotal {money(subtotal)}\nTax {money(tax)}\nTotal {money(total)}"
            text = [
                header + "\n" + amounts,
                f"Reference {code} / {vendor}\n{amounts}\nIssue date {date}",
                f"{vendor}   {code}\nDate of issue {date}\nAmount including tax {money(total)}\nBefore tax {money(subtotal)}\nTax {money(tax)}",
                f"{header}\nSubtotal | Tax | Total\n{money(subtotal)} | {money(tax)} | {money(total)}",
                f"Bill from {vendor} ({code})\nPayable {money(total)}\nIssued on {date}\nNet {money(subtotal)} plus tax {money(tax)}",
            ][v]
            # IDs repeat across vendors. Each complete one-page text is one gold document.
            questions = [
                ("total", "How much is due including tax?", money(total)),
                ("date", "When was it issued?", date),
                ("tax", "What was the tax charge?", money(tax)),
                ("subtotal", "What is the price before tax?", money(subtotal)),
                ("missing", "Which payment method was used?", None),
            ]
            for j,(field, prompt, answer) in enumerate(questions):
                query = f"For {vendor} invoice {code}, {prompt[0].lower()}{prompt[1:]}"
                yield key, text, {"id":f"{key}-{j}", "question":query}, {
                    "id":f"{key}-{j}", "field":field, "answer":answer,
                    "relevant_docs":[key] if answer is not None else [],
                }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("split", choices=("dev","test"))
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    folder = args.out or (Path("invoice-lab") / args.split)
    folder.mkdir(parents=True,exist_ok=False)
    docs = folder / "documents"
    docs.mkdir()
    rows = list(generate(args.split))
    with (folder / "questions.jsonl").open("x",encoding="utf-8") as q, (folder / "labels.jsonl").open("x",encoding="utf-8") as a:
        for key, text, question, label in rows:
            if not (docs / f"{key}.txt").exists():
                (docs / f"{key}.txt").write_text(text+"\n",encoding="utf-8")
            q.write(json.dumps(question)+"\n")
            a.write(json.dumps(label)+"\n")
    print(f"{folder}: {len(list(docs.glob('*.txt')))} documents, {len(rows)} questions")
    print("Index only documents/. Pass only the question text to search. Use labels.jsonl for scoring.")

if __name__ == "__main__":
    main()
