# 🏛️ The Memory Museum
### An Interactive, Story-Driven Python Learning Experience

## 📖 About the Project

**The Memory Museum** is an interactive, story-driven learning experience designed to help Python beginners understand how objects, variables, references, and memory behave in Python.

Instead of relying only on traditional explanations, the project takes learners through a magical museum where they investigate programming mysteries with the help of Mira, the museum guide.

Through visual demonstrations, Python code examples, memory maps, interactive questions, and feedback, learners discover how Python handles shared references, mutation, copying, and reassignment.

## 🎯 Learning Objectives

The project focuses on helping learners understand five fundamental Python concepts:

1. **Aliasing and Shared References** — Understanding how multiple variable names can refer to the same object.
2. **Mutation** — Learning how an existing mutable object can be changed without creating a new object.
3. **Independent Outer Copies** — Understanding how copying a list creates a separate outer list.
4. **Shallow Copying** — Discovering how separate outer lists can still share nested mutable objects.
5. **Reassignment** — Understanding how assigning a new object to a variable name changes its reference without modifying the original object.

## 🏛️ Learning Experience

The learning journey is organized around two interactive mysteries.

### Mystery 1: The Mystery of Two Names

Learners investigate how two names can refer to the same notebook or Python object.

This mystery introduces:

- Shared references and aliasing.
- Mutation of existing objects.
- Creating independent copies.
- Shallow copying.
- Shared nested mutable objects.

### Mystery 2: The Reassignment Chamber

Learners enter the Reassignment Chamber to discover what happens when a variable name is assigned to a different object.

This mystery explores:

- The difference between mutation and reassignment.
- How references behave after reassignment.
- How another variable can continue referring to the original object.

## ✨ Key Features

- **Interactive Storytelling:** Explore the museum through guided scenes and conversations with Mira.
- **Explorer Selection:** Choose an explorer character for the learning journey.
- **Visual Demonstrations:** Observe Python object behaviour through interactive museum exhibits.
- **Python Code Examples:** Examine code snippets alongside their expected outputs.
- **Memory Maps:** Visualize variable names, objects, and reference connections.
- **Interactive Knowledge Checks:** Answer questions, receive feedback, and retry.
- **Discovery Cards:** Review the five fundamental concepts after completing the mysteries.
- **Master Archive:** Finish the journey with a consolidated Python memory revision.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19.1.0 | User interface and components |
| TypeScript 5.8.3 | Application logic and type safety |
| Vite 6.3.5 | Development server and production build |
| HTML5 | Application structure |
| CSS | Styling and visual presentation |
| Web Audio API | Browser-based ambient audio |

## 📁 Project Structure

```text
The-Memory-Museum/
│
├── public/
│   ├── images/
│   ├── audio/
│   └── characters/
│
├── src/
│   ├── components/
│   ├── data/
│   ├── lib/
│   ├── scenes/
│   ├── styles/
│   ├── App.tsx
│   ├── main.tsx
│   ├── types.ts
│   └── vite-env.d.ts
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── .gitignore
└── README.md
```

## 🚀 Running the Project Locally

### Prerequisites

- Node.js 20.19.0 or higher.
- npm.

### 1. Clone the repository

```bash
git clone <repository-url>
```

### 2. Navigate to the project directory

```bash
cd The-Memory-Museum
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal to explore The Memory Museum.

### 5. Build for production

```bash
npm run build
```

### 6. Preview the production build

```bash
npm run preview
```

## 🎨 Design Approach

The Memory Museum uses a **Lavender & Pearl** visual theme to create a welcoming and magical learning environment.

The interface combines:

- Soft lavender and pearl-inspired surfaces.
- Purple accents and elegant typography.
- Museum-inspired illustrations and backgrounds.
- Character artwork and subtle animations.
- Clear dialogue panels and interactive learning cards.

The visual design supports the storytelling while keeping the Python concepts readable and easy to understand.

## 📚 Educational Approach

The project follows an exploration-based learning approach:

1. Introduce a familiar situation through the museum story.
2. Encourage learners to observe and make predictions.
3. Demonstrate the behaviour visually.
4. Explain the concept using everyday language.
5. Introduce the corresponding Python terminology.
6. Connect the explanation to code and memory maps.
7. Reinforce understanding through interactive questions and feedback.

The goal is to help beginners build a mental model of how Python objects and references behave.

## 👩‍🏫 Characters

- **Mira:** The museum guide who introduces concepts, explains Python behaviour, and guides learners through the mysteries.
- **Explorer:** The learner-selected character who represents the learner during the museum journey.

## 🏆 Final Outcome

By completing The Memory Museum, learners develop a clearer understanding of how Python manages objects and references.

They learn to distinguish between changing an existing object, creating a separate outer copy, sharing nested objects, and assigning a variable name to a different object.

---

**The Memory Museum — Discover how Python objects remember.**