
const MENU = [
  { name: "Idli", category: "Breakfast", is_veg: true, price: 25 },
  { name: "Egg Curry", category: "Lunch", is_veg: false, price: 55 },
  { name: "Dal Rice", category: "Lunch", is_veg: true, price: 45 },
  { name: "Paneer Roll", category: "Snacks", is_veg: true, price: 40 },
  { name: "Chicken Curry", category: "Dinner", is_veg: false, price: 80 }
];

const LESSON_STEPS = [
  {
    id: "hostel-story",
    type: "story",
    macroIndex: 0,
    eyebrow: "The Hostel Menu",
    title: "A Messy Menu Needs a Smart Filter",
    paragraphs: [
      "Imagine you are helping your hostel mess manager organize the weekly food menu.",
      "The menu contains vegetarian and non-vegetarian dishes, different food categories, and prices. Finding the right information manually takes time.",
      "Your task is to use Python comprehensions to filter, organize, and summarize the menu with fewer lines of code."
    ]
  },
  {
    id: "mental-model",
    type: "mental-model",
    macroIndex: 1,
    eyebrow: "The Big Idea",
    title: "What Is a Comprehension?",
    paragraphs: [
      "A comprehension is a compact way to create a new collection from an existing collection.",
      "Think of it as a food filter: examine every menu item, apply a rule, and collect the results.",
      "Python provides three useful forms: list comprehension creates a list, set comprehension creates a set of unique values, and dictionary comprehension creates key-value pairs."
    ]
  },
  {
    id: "list-syntax",
    type: "syntax",
    macroIndex: 2,
    eyebrow: "Type 1: List Comprehension",
    title: "Collect Only Vegetarian Dishes",
    paragraphs: [
      "A list comprehension follows this structure:",
      "new_list = [expression for item in collection if condition]",
      "Python checks each item and includes its result only when the condition is true."
    ],
    code: "vegetarian = [item for item in menu if item['is_veg']]"
  },
  {
    id: "list-exercise",
    type: "coding",
    macroIndex: 3,
    eyebrow: "Practice 1",
    title: "Filter the Vegetarian Menu",
    filename: "vegetarian_filter.py",
    instructions: "Create a list named veg_items using a list comprehension. Include only vegetarian dish names from the menu, then print the list.",
    starterCode: `menu = [
    {"name": "Idli", "is_veg": True},
    {"name": "Egg Curry", "is_veg": False},
    {"name": "Dal Rice", "is_veg": True},
    {"name": "Paneer Roll", "is_veg": True},
    {"name": "Chicken Curry", "is_veg": False}
]

# Create veg_items using a list comprehension

# Print veg_items
`,
    hint: "Use [item['name'] for item in menu if item['is_veg']]",
    validation: {
      patterns: [
        /veg_items\s*=\s*\[.*for\s+item\s+in\s+menu.*if\s+item\["is_veg"\]\]/
      ],
      patternsRequireAny: false,
      mustContain: "print",
      expectedOutput: "['Idli', 'Dal Rice', 'Paneer Roll']"
    },
    successMessage: "Correct! You filtered the vegetarian dishes using a list comprehension.",
    errorMessage: "Check that your list comprehension loops through menu, tests is_veg, and collects each dish name."
  },
  {
    id: "set-syntax",
    type: "syntax",
    macroIndex: 4,
    eyebrow: "Type 2: Set Comprehension",
    title: "Find Unique Food Categories",
    paragraphs: [
      "A hostel menu may contain many dishes from the same category.",
      "A set automatically keeps only unique values.",
      "Set comprehension follows this structure: new_set = {expression for item in collection}.",
      "For example, {item['category'] for item in menu} collects each distinct category."
    ]
  },
  {
    id: "set-exercise",
    type: "coding",
    macroIndex: 4,
    eyebrow: "Practice 2",
    title: "Remove Repeated Categories",
    filename: "unique_categories.py",
    instructions: "Create a set named categories using a set comprehension. Collect the category of every menu item. Print sorted(categories) so the output is predictable.",
    starterCode: `menu = [
    {"name": "Idli", "category": "Breakfast"},
    {"name": "Egg Curry", "category": "Lunch"},
    {"name": "Dal Rice", "category": "Lunch"},
    {"name": "Paneer Roll", "category": "Snacks"},
    {"name": "Chicken Curry", "category": "Dinner"}
]

# Create categories using a set comprehension

# Print sorted(categories)
`,
    hint: "Use {item['category'] for item in menu} and print sorted(categories).",
    validation: {
      patterns: [
        /categories\s*=\s*\{.*for\s+item\s+in\s+menu.*\}/
      ],
      patternsRequireAny: false,
      mustContain: "sorted",
      expectedOutput: "['Breakfast', 'Dinner', 'Lunch', 'Snacks']"
    },
    successMessage: "Excellent! The set removed repeated categories automatically.",
    errorMessage: "Use curly braces for the set comprehension and print sorted(categories)."
  },
  {
    id: "dictionary-syntax",
    type: "syntax",
    macroIndex: 5,
    eyebrow: "Type 3: Dictionary Comprehension",
    title: "Connect Every Dish to Its Price",
    paragraphs: [
      "The mess manager also needs a quick way to find the price of each dish.",
      "A dictionary stores information as key-value pairs.",
      "Dictionary comprehension follows this structure: new_dict = {key: value for item in collection}.",
      "For example, {item['name']: item['price'] for item in menu} creates a dish-to-price mapping."
    ]
  },
  {
    id: "dictionary-exercise",
    type: "coding",
    macroIndex: 5,
    eyebrow: "Practice 3",
    title: "Build a Vegetarian Price List",
    filename: "vegetarian_prices.py",
    instructions: "Create a dictionary named veg_prices using a dictionary comprehension. Use dish names as keys and prices as values. Include only vegetarian dishes and print the dictionary.",
    starterCode: `menu = [
    {"name": "Idli", "is_veg": True, "price": 25},
    {"name": "Egg Curry", "is_veg": False, "price": 55},
    {"name": "Dal Rice", "is_veg": True, "price": 45},
    {"name": "Paneer Roll", "is_veg": True, "price": 40},
    {"name": "Chicken Curry", "is_veg": False, "price": 80}
]

# Create veg_prices using a dictionary comprehension

# Print veg_prices
`,
    hint: "Use {item['name']: item['price'] for item in menu if item['is_veg']}.",
    validation: {
      patterns: [
        /veg_prices\s*=\s*\{.*for\s+item\s+in\s+menu.*if\s+item\["is_veg"\].*\}/
      ],
      patternsRequireAny: false,
      mustContain: "print",
      expectedOutput: "{'Idli': 25, 'Dal Rice': 45, 'Paneer Roll': 40}"
    },
    successMessage: "Well done! You created a dictionary of vegetarian dishes and their prices.",
    errorMessage: "Check the key:value format, the vegetarian condition, and your print statement."
  },
  {
    id: "final-challenge",
    type: "coding",
    macroIndex: 6,
    eyebrow: "Final Challenge",
    title: "Prepare the Mess Manager's Report",
    filename: "weekly_menu_report.py",
    instructions: "Use all three comprehension types. Create veg_names as a list of vegetarian names, veg_categories as a sorted list of unique categories among vegetarian dishes, and veg_prices as a dictionary of vegetarian names and prices. Print all three in that order.",
    starterCode: `menu = [
    {"name": "Idli", "category": "Breakfast", "is_veg": True, "price": 25},
    {"name": "Egg Curry", "category": "Lunch", "is_veg": False, "price": 55},
    {"name": "Dal Rice", "category": "Lunch", "is_veg": True, "price": 45},
    {"name": "Paneer Roll", "category": "Snacks", "is_veg": True, "price": 40},
    {"name": "Chicken Curry", "category": "Dinner", "is_veg": False, "price": 80}
]

# 1. Create veg_names using a list comprehension

# 2. Create veg_categories using a set comprehension

# 3. Create veg_prices using a dictionary comprehension

# Print all three results
`,
    hint: "Use a list comprehension, a set comprehension with sorted(), and a dictionary comprehension. Apply the is_veg condition in all three.",
    validation: {
      patterns: [
        /veg_names\s*=\s*\[.*for\s+item\s+in\s+menu.*if\s+item\["is_veg"\].*\]/,
        /veg_categories\s*=\s*\{.*for\s+item\s+in\s+menu.*if\s+item\["is_veg"\].*\}/,
        /veg_prices\s*=\s*\{.*for\s+item\s+in\s+menu.*if\s+item\["is_veg"\].*\}/
      ],
      patternsRequireAny: false,
      mustContain: "print",
      expectedOutput: "['Idli', 'Dal Rice', 'Paneer Roll']\n['Breakfast', 'Lunch', 'Snacks']\n{'Idli': 25, 'Dal Rice': 45, 'Paneer Roll': 40}"
    },
    successMessage: "Challenge completed! You used list, set, and dictionary comprehensions to prepare the complete report.",
    errorMessage: "Check all three comprehensions, their vegetarian conditions, and the order of your printed results."
  },
  {
    id: "reflection",
    type: "reflection",
    macroIndex: 7,
    eyebrow: "Reflection",
    title: "What Did You Learn?",
    paragraphs: [
      "You have helped the hostel mess manager organize the menu using three different Python comprehensions."
    ],
    prompts: [
      "When would you choose a set comprehension instead of a list comprehension?",
      "How does a dictionary comprehension help when you need to connect two pieces of information?"
    ]
  }
];
