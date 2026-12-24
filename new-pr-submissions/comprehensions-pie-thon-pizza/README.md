<h1 align="center">PyBe — Pie-Thon's Pizza Adventure</h1>
 
<p align="center"><b>A story-based game that teaches Python comprehensions to beginners</b></p>
 
| | |
|---|---|
| **Topic** | Python Comprehensions (List, Set and Dictionary) |
| **Audience** | Complete beginners, including young learners |
| **Live Demo** | [Play it here](https://sahanasakthidhandapani.github.io/comprehensions-pie-thon-pizza/) |
| **Author** | Sahana Sakthi D |
 
---
 
## 📖 Overview
 
A tiny snake chef named **Pie-Thon** chases runaway pizza ingredients with the learner. The game has **7 chapters**, and each one adds a single idea:
 
| **Chapter** | **Story** | **Python idea** |
|:---:|---|---|
| **1** | The Pizza Tray | List |
| **2** | Look at Each One | `for` loop |
| **3** | The Cheese Guard | `if` rule |
| **4** | The Super Trick | **List comprehension** (built slowly, one piece at a time) |
| **5** | The Magic Basket | **Set comprehension** |
| **6** | The Price Menu | **Dictionary comprehension** |
| **7** | The Giant Customer | Final review |
 
Every chapter has a **short story**, a **tap game**, **real Python you can run**, and a **fill-in-the-blank with hints**.
 
---
 
## ✅ Prerequisites
 
- **Variables:** storing a value with a name, like `pizza = "Cheese"`
- **Strings:** text inside quotes, like `"Veggie"`
- **Numbers:** whole numbers like `300`
- **`print()`:** showing a result on the screen
- **Comparing:** `==` (equal to), `<` (less than), `>` (greater than)
 
 
---
 
## 📁 Project Structure
 
```
comprehensions-pie-thon-pizza/
├── index.html    # Page layout and entry point
├── style.css     # Colours, layout and animations
├── script.js     # Chapters, tap games and Python runner
└── README.md     # This file
```
 
---
 
## 🛠️ Technologies Used
 
| **Technology** | **Purpose** |
|---|:---:|
| **HTML5, CSS3, Vanilla JavaScript** | The whole interface | 
| **Pyodide** | Runs real Python in the browser |
 
---
 
## ▶️ How to Run
 
### **Option 1: Live Demo**
 
Visit the [**GitHub Pages link**](https://sahanasakthidhandapani.github.io/comprehensions-pie-thon-pizza/) to play the project directly.
 
### **Option 2: Run Locally**
 
No additional installation or setup is required.
 
1. **Download** the project folder.
2. **Open** `index.html` in your browser.
 
If Python does not load, start a local server instead:
 
```
python -m http.server 8000
```
 
Then open **http://localhost:8000**.
 
> **Note:** An internet connection is needed, because Pyodide and the fonts load from CDNs.
