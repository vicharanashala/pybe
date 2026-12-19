\# Hostel Food Filter — Python Comprehensions



\## Overview



Hostel Food Filter is an interactive, story-driven beginner lesson that teaches Python comprehensions through a hostel mess menu scenario.



Learners act as hostel mess assistants and use Python comprehensions to organize menu information and prepare a vegetarian food list.



\## Learning Objectives



By completing this lesson, learners will understand:



\- \*\*List comprehensions:\*\* Filter vegetarian dishes from a menu.

\- \*\*Set comprehensions:\*\* Identify unique food categories.

\- \*\*Dictionary comprehensions:\*\* Create a dictionary of vegetarian dishes and their prices.

\- Combine all three comprehension types to prepare a simple mess report.



\## Lesson Contents



The lesson includes:



1\. Introduction to the hostel mess scenario.

2\. Understanding comprehensions.

3\. List comprehension syntax and exercise.

4\. Set comprehension syntax and exercise.

5\. Dictionary comprehension syntax and exercise.

6\. A final challenge combining all three concepts.

7\. Reflection.



\## Project Structure



```text

hostel-food-filter/

├── README.md

├── test.mjs

└── js/

&#x20;   └── lessonData.js

```



\## Entry Point



The authored lesson data is located at:



`js/lessonData.js`



It defines the `LESSON\_STEPS` array, which follows the PyBe shared learning sequence format.



The lesson is intended to use PyBe's existing shared lesson player and Python execution infrastructure.



\## Dependencies



\- Existing PyBe learning player.

\- Existing PyBe shared Python execution infrastructure.

\- Node.js for running lesson validation tests.

\- Python 3 for executing and verifying the exercise solutions.



No additional npm packages are required.



\## Testing



From the PyBe repository root, run:



```bash

node new-pr-submissions/hostel-food-filter/test.mjs

```



The tests check the authored exercises and their validation rules.



\## Submission Notes



This contribution is submitted under `new-pr-submissions/` for review.



It does not modify the shared lesson registry or promote the lesson into `case-studies/`.
