# Visual Lecture: Multilingual Math Feedback with LLMs

Source: Tonga et al., "Simulating Student-Tutor Interactions with LLMs for Multilingual Math Feedback", arXiv:2506.04920v2. https://arxiv.org/html/2506.04920

## Verified facts

- First large-scale simulation of multilingual student-tutor interactions using LLMs.
- A stronger model plays the tutor (generating hints); a weaker model simulates the student.
- 352 experimental settings across 11 typologically diverse languages, four state-of-the-art LLMs, and multiple prompting strategies.
- Main-experiment models: tutors Llama-3.3-70B and Llama-3.1-8B; students Mistral-7B and Aya-8B.
- DeepSeek-R1-Llama-distill-70B took part only in the preliminary model-selection stage, not in the main experiment.
- Zero-shot accuracy of Llama-3.3-70B: 86.9% with English-only prompting and 87.5% with multilingual prompting. This is baseline accuracy without hints, not a tutoring effect.
- Main result (Table 1, tutor Llama-3.3-70B): EN-to-EN hints gave the best mean relative gain: 13.75% when the student prompt is in its native language, and 23.90% when the student prompt is in English.
- English hints are generally preferred, even by multilingual student LLMs, with few exceptions where native-language hints helped.
- Caveats: the students were LLMs, not humans; gains are relative, so a low baseline can make them look large.

## Key numbers

- Settings: 352
- Languages: 11
- Main-experiment models: 4 (Llama-3.3-70B and Llama-3.1-8B as tutors; Mistral-7B and Aya-8B as students)
- Preliminary selection included a fifth model (DeepSeek-R1-Llama-distill-70B)
- Llama-3.3-70B zero-shot accuracy (no hints): 86.9% English-only, 87.5% multilingual
- Best mean relative gain (tutor Llama-3.3-70B): 13.75% (native-language student prompt), 23.90% (English student prompt)

## Lecture beats (suggested)

1. Hook: should an AI tutor answer in the student's language?
2. Study: 352 settings, 11 languages, 4 models.
3. Setup: a stronger model tutors, a weaker model learns.
4. Result: English hints generally win; EN-to-EN gave the best mean relative gain.
5. Caveat: students are LLMs and gains are relative — zero-shot baselines are not tutoring effects.
6. Takeaway: default to English hints, but test native-language exceptions.
