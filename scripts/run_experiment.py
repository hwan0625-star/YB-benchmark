"""로컬 모델 실험 자동 실행 (Ollama 필요, 추가 패키지 없음)

사용법:  python scripts/run_experiment.py 모델1 모델2
예:      python scripts/run_experiment.py llama3.2:3b qwen2.5:3b --repeat 4

data/questions.json 의 질문을 모델마다 반복 실행하고
results/local_results.jsonl (전체 기록), results/local_summary.csv (모델별 평균)를 만듭니다.
"""
import argparse
import csv
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOST = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434")


def ask(model, question):
    body = json.dumps({"model": model, "prompt": question, "stream": False}).encode()
    req = urllib.request.Request(HOST + "/api/generate", body, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as res:
        return json.load(res)


def load_questions():
    data = json.loads((ROOT / "data" / "questions.json").read_text(encoding="utf-8-sig"))
    out = []
    for i, q in enumerate(data, 1):
        out.append(q if isinstance(q, dict) else {"id": i, "question": q})
    return out


def main():
    p = argparse.ArgumentParser(description="로컬 모델 실험 자동 실행")
    p.add_argument("models", nargs="+", help="ollama 모델 이름 (예: llama3.2:3b)")
    p.add_argument("--repeat", type=int, default=4, help="질문당 반복 횟수 (기본 4)")
    a = p.parse_args()

    questions = load_questions()
    if not questions:
        sys.exit("data/questions.json 에 질문이 없습니다. 팀 보드에서 먼저 질문을 만드세요.")
    total = len(a.models) * len(questions) * a.repeat
    print(f"모델 {len(a.models)}개 x 질문 {len(questions)}개 x {a.repeat}회 = 총 {total}회 실행")

    out = ROOT / "results"
    out.mkdir(exist_ok=True)
    rows, n = [], 0
    with open(out / "local_results.jsonl", "w", encoding="utf-8") as f:
        for model in a.models:
            for q in questions:
                for r in range(1, a.repeat + 1):
                    n += 1
                    print(f"[{n}/{total}] {model} 질문 {q['id']} ({r}회차)", flush=True)
                    start = time.time()
                    try:
                        d = ask(model, q["question"])
                    except urllib.error.HTTPError as e:
                        sys.exit(f"실패: {e.read().decode(errors='replace')}\n모델을 먼저 받으세요: ollama pull {model}")
                    except urllib.error.URLError:
                        sys.exit("Ollama에 연결할 수 없습니다. Ollama를 실행한 뒤 다시 해주세요.")
                    dur = d.get("eval_duration") or 0
                    row = {
                        "model": model,
                        "question_id": q["id"],
                        "question": q["question"],
                        "run": r,
                        "seconds": round(time.time() - start, 2),
                        "load_seconds": round((d.get("load_duration") or 0) / 1e9, 2),
                        "tokens": d.get("eval_count", 0),
                        "tokens_per_second": round(d.get("eval_count", 0) / dur * 1e9, 1) if dur else 0,
                        "answer": d.get("response", ""),
                    }
                    rows.append(row)
                    f.write(json.dumps(row, ensure_ascii=False) + "\n")
                    f.flush()

    with open(out / "local_summary.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["model", "runs", "avg_seconds", "avg_tokens_per_second", "avg_tokens"])
        for model in a.models:
            m = [x for x in rows if x["model"] == model]
            avg = lambda k: round(sum(x[k] for x in m) / len(m), 2)
            w.writerow([model, len(m), avg("seconds"), avg("tokens_per_second"), avg("tokens")])
    print("완료! results 폴더의 두 파일을 GitHub의 results 폴더에 올려주세요.")


if __name__ == "__main__":
    main()
