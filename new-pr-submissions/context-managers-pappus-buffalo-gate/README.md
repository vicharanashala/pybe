# Pappu's Buffalo Gate (Context Managers)

Interactive, code-free conceptual storybook explaining why opening a shared resource requires a guaranteed cleanup step—even when something unexpected happens.



- **Story:** 29 conversational scenes (zero Python syntax).
- **Games:** 3 conceptual activities (Drag & Drop, Matching, Guess the Moral).
- **Finale:** Two hidden buttons (*How Python Does It* and *Quick Revision Notes*).


**Concept:**  Context Managers
**Author:** Ananya Kumari ([@Ananyakr123](https://github.com/Ananyakr123))

## Dependencies
A modern browser and a local web server such as Python's `http.server`.
Internet access on first use of the moral game.

## Entry point and how to run

Serve the parent folder (`python -m http.server`) and open this folder’s `index.html`.

## Guess the Moral scoring

The moral and criteria are in `moral-criteria.js`. Answers are compared by meaning with `all-MiniLM-L6-v2`, run in the browser through Transformers.js. The first use downloads the library and model (jsDelivr and Hugging Face); answers are not sent anywhere. No generative model or API is called. The percentage is an estimate.

## Voices

Clips in `audio/` were generated ahead of time with a relaxed, conversational pace using the open Kokoro-82M neural voices (Apache-2.0) through `kokoro-onnx`. Nothing is generated while the story runs. `audio-manifest.js` maps each speaker and line to a clip and lists the voice cast. If you edit a line, regenerate its clip.
