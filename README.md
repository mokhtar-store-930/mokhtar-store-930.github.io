# بنك الأخطاء (errors-bank.json)

ملف واحد لكل أخطاء مختار في كل الكويزات. أي كويز مراجعة أو الامتحان النهائي يتبني منه، مش من أرقام في رسالة.

## حقول كل سؤال
- `id` — معرّف ثابت: `L01-Q08` (محاضرة ١، سؤال ٨ في الكويز الأصلي).
- `lecture` — رقم المحاضرة.
- `question_no` — رقم السؤال في كويز المحاضرة الأصلي (زي ما ظهر لمختار).
- `question` — نص السؤال.
- `options` — الاختيارات الأربعة بترتيبها الأصلي.
- `correct_index` — مكان الإجابة الصح في `options` (من ٠).
- `correct_text` — نص الإجابة الصح (نسخة مقروءة من نفس الاختيار).
- `explanation` — الشرح اللي بيظهر بعد الإجابة.
- `status` — `wrong` (جاوب غلط) أو `unanswered` (مش متجاوب).
- `status_ar` — نفس الحالة بالعربي: «غلط» / «مش متجاوب».

## توليد صفحة
```
python3 build-review.py --lecture 1 --out quiz-arabic-1-review/index.html
python3 build-review.py --lecture 1 --status wrong --out quiz-arabic-1-wrong/index.html
python3 build-review.py --lecture 1 --status unanswered --out quiz-arabic-1-unanswered/index.html
```
`--status` بياخد `all` (الافتراضي) أو `wrong` أو `unanswered`. الترقيم في الصفحة الناتجة جديد (١…ن) لكن كل سؤال شايل `question_no` الأصلي في البنك.

## إضافة محاضرة جديدة
زوّد صف في `lectures` (مع `lecture_word` زي «الثانية») وصفوف الأسئلة في `questions`. القالب `quiz-template.html` هو نفس شكل كويزات المحاضرات، وفيه الأماكن `__TITLE__` و`__TAG__` و`__H1__` و`__SUB2__` و`__HINT__` و`__COPYLABEL__` و`__MCQ__`.
