# 🎯 Josephus Problem — Interactive Game

An interactive, browser-based visualization of the **Josephus Problem**, built as **Project Part II (CLO3)** for the *Design and Analysis of Algorithms* course at **Bahria University, Islamabad Campus**.

The game lets you watch the elimination process happen around a circle in real time and compares **two different algorithm design techniques** side by side.

## 📚 About the Problem

The **Josephus Problem** is a classic algorithmic puzzle:

> *n* people stand in a circle, numbered 1 to *n*. Starting from person 1, we count around the circle and **eliminate every second person** (k = 2). Counting resumes from the next survivor after each elimination. The process continues until **only one person remains**. Find that survivor's position.

This project solves the problem using **two algorithms** and visualizes the result interactively.


## 🧠 Algorithms Implemented

### 1️⃣ Circular Queue Simulation — Θ(n) time / Θ(n) space

Directly simulates each elimination using a queue:
- Move the front person to the back (skip).
- Eliminate the new front person.
- Repeat until one person remains.

**Used for:** driving the animation, because it naturally produces the full elimination order.

### 2️⃣ Recursive Decrease-and-Conquer — Θ(log n) time / Θ(log n) space

Reduces J(n) to a smaller instance of the same problem:
J(1) = 1
J(2k) = 2·J(k) − 1
J(2k + 1) = 2·J(k) + 1

**Used for:** independently computing the survivor and demonstrating the dramatic efficiency gain of a better design technique.

Both algorithms always produce the **same survivor**, which the interface proves live.

## ✨ Features

- 🎨 **Clean, modern GUI** with glassmorphism styling and smooth animations
- 🔵 **Animated circle** of numbered people
- ⏯️ **Play / Pause / Step / Reset** controls
- 🎚️ **Adjustable animation speed** slider
- 🧮 **Live comparison** of both algorithms' results
- 📜 **Elimination log** listing each removed person in order
- 🏆 **Animated survivor banner** at the end
- 📱 **Fully responsive** — works on desktop and mobile
- ⚡ **Zero dependencies** — pure HTML, CSS, and JavaScript
- 🌐 **No installation** — runs directly in any modern browser

  **josephus-game/**
├── index.html      # UI structure (panels, canvas, controls, log)
├── style.css       # Styling, animations, responsive layout
├── script.js       # Both algorithms + animation logic
└── README.md       # This file

## 🎮 How to Play
1. Enter the number of people (1 – 60).
2. Adjust the animation speed if you like.
3. Press Start to watch the elimination automatically, or Step to advance one elimination at a time.
4. Watch the elimination log fill up and the survivor banner appear.
5. Compare the results shown under Circular Queue Simulation and Recursive Decrease-and-Conquer — they always match!

   
## 🧪 Tested Cases
<img width="477" height="236" alt="image" src="https://github.com/user-attachments/assets/a80d3908-1701-4616-ad1b-2975e3fbe1bc" />

## 📖 References
1. Levitin, A. V., and Levitin, M. (2011). Algorithmic Puzzles. Oxford University Press. Puzzle #141, "The Josephus Problem."
2. Course material — Design and Analysis of Algorithms, Bahria University Islamabad Campus, Fall 2026.
