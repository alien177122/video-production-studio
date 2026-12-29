# Visual Lecture: Multilingual Math Feedback with LLMs

Source: "Simulating Student-Tutor Interactions with LLMs for Multilingual Math Feedback", MathNLP 2026. https://aclanthology.org/2026.mathnlp-main.16.pdf

## Verified facts

- First large-scale simulation of multilingual student-tutor interactions using LLMs.
- A stronger model plays tutor (hints); a weaker model simulates student.
- 352 experimental settings across 11 typologically diverse languages, 4 LLMs, multiple prompting strategies.
- English hints are generally preferred, even by multilingual student LLMs.
- Llama-3.3-70B consistently achieves highest accuracy across most languages.
- Average zero-shot accuracy (English-only prompting): Llama-3.3-70B = 86.9%; DeepSeek-R1-Llama-distill-70B = 80.0%; Llama 3.1-8B = 68.2%; Aya-8b = 50.5%; Mistral-7B = 29.7%.
- Multilingual prompting averages: Llama-3.3-70B = 87.5%; others similar.
- Few exceptions lead to improved student learning outcomes with native-language hints.

## Key numbers

- Settings: 352
- Languages: 11
- Models: 4 (Llama 3.1-8B, Aya-8b, Mistral-7B, Llama-3.3-70B, DeepSeek-R1-Llama-distill-70B)
- Llama-3.3-70B avg: 86.9% (English-only), 87.5% (multilingual)

## Lecture beats (suggested)

1. Hook: which language should an AI tutor use?
2. Study: 352 settings, 11 languages, 4 models.
3. Result: English hints generally preferred.
4. Winner: Llama-3.3-70B.
5. Takeaway: default to English hints; test exceptions.
