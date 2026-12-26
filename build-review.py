#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني صفحة كويز مراجعة من errors-bank.json.
مثال:
  python3 build-review.py --lecture 1 --out quiz-arabic-1-review/index.html
  python3 build-review.py --lecture 1 --status wrong --out quiz-arabic-1-wrong/index.html
"""
import argparse, json, os, sys

AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
def ar(n): return str(n).translate(AR)

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--bank", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "errors-bank.json"))
    p.add_argument("--template", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "quiz-template.html"))
    p.add_argument("--lecture", type=int, required=True)
    p.add_argument("--status", default="all", choices=["all", "wrong", "unanswered"])
    p.add_argument("--out", required=True)
    a = p.parse_args()

    bank = json.load(open(a.bank, encoding="utf-8"))
    lec = next((l for l in bank["lectures"] if l["lecture"] == a.lecture), None)
    if lec is None:
        sys.exit("مفيش محاضرة %d في البنك" % a.lecture)
    rows = [q for q in bank["questions"] if q["lecture"] == a.lecture]
    if a.status != "all":
        rows = [q for q in rows if q["status"] == a.status]
    rows.sort(key=lambda q: q["question_no"])
    if not rows:
        sys.exit("مفيش أسئلة مطابقة")

    n = len(rows)
    lw = lec.get("lecture_word") or ar(a.lecture)
    title_lec = "المحاضرة %s: %s" % (lw, lec["title"])
    if a.status == "wrong":
        tag = "أخطاء المحاضرة %s اللي اتغلط فيها — %s سؤال" % (lw, ar(n))
        hint = "دي الأسئلة اللي اتغلط فيها في %s. الشرح بيظهر أول ما تجاوب." % title_lec
    elif a.status == "unanswered":
        tag = "أسئلة المحاضرة %s اللي ما اتجاوبتش — %s سؤال" % (lw, ar(n))
        hint = "دي الأسئلة اللي ما لحقتش تجاوبها في %s." % title_lec
    else:
        tag = "أسئلة المحاضرة %s اللي محتاجة تركيز — %s سؤال" % (lw, ar(n))
        hint = "دي الأسئلة اللي محتاجة تركيز من %s. الشرح بيظهر أول ما تجاوب، والاختيارات زي الأصل بالظبط." % title_lec

    mcq = "".join(json.dumps([q["question"], q["options"], q["correct_index"], q["explanation"]], ensure_ascii=False) + ",\n" for q in rows)
    page = open(a.template, encoding="utf-8").read()
    for k, v in {
        "__TITLE__": "منهج العربي — %s — كويز" % title_lec,
        "__TAG__": tag,
        "__H1__": "منهج العربي — %s" % title_lec,
        "__SUB2__": "من ص %s" % lec["pages"] if lec.get("pages") else "",
        "__HINT__": hint,
        "__COPYLABEL__": "أسئلتي الغلط في مراجعة %s" % title_lec,
        "__MCQ__": mcq.rstrip(",\n"),
    }.items():
        page = page.replace(k, v)
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    open(a.out, "w", encoding="utf-8").write(page)
    print("كتبت %s — %d سؤال (محاضرة %d، الحالة: %s)" % (a.out, n, a.lecture, a.status))

if __name__ == "__main__":
    main()
