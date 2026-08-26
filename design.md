# UX and Skill Design Decisions

This document explains the rationale behind the user experience (UX) and the specific AI "Skills" implemented in the Lenny Growth Assistant.

## 1. The Split-Pane "Artifact Viewer"

### The Problem
When asking an AI to write a long essay, generate code, or create a complex document, the output dominates the chat window. This forces the user to scroll endlessly, breaking the conversational flow. 

### The Design Decision
Inspired by Anthropic's Claude UI, we implemented an "Artifact Viewer". 
- **How it works**: The frontend uses Regex to scan the AI's streaming/final response for ` ```markdown ` or ` ```html ` code blocks. If the content is substantial (e.g., a long Ship 30 essay), it extracts that content and renders it in a dedicated right-hand side panel.
- **User Benefit**: The chat history remains compact and easy to read on the left, while the actual "deliverable" (the essay) is beautifully formatted and readable on the right.

## 2. The "Ship 30 for 30" Agent Skill

### The Concept
The assignment required the agent to have a "specialized skill" beyond just answering questions. We chose a "Ship 30 for 30 Essay Generator" skill.

### The Design Decision
- **Why this skill?**: Product Managers and Founders (our target audience) frequently need to synthesize insights into public essays, Twitter threads, or LinkedIn posts to build their brand.
- **Implementation**: In `rag_agent.py`, we intercept the user's prompt. If it contains the phrase "ship 30", we inject a strict set of formatting rules into the Langchain system prompt:
  1. Start with a bold, punchy hook.
  2. Use exactly 3 clear, actionable points based on the podcast transcripts.
  3. Keep paragraphs short (1-2 sentences).
  4. Wrap the output in a markdown block so the frontend's Artifact Viewer catches it.

## 3. The Local vs. Cloud Toggle

### The Problem
Developing AI applications locally is excellent for privacy and cost, but running large models (like `llama3.1`) on a CPU without a dedicated GPU is incredibly slow and often leads to out-of-memory errors (as experienced during development).

### The Design Decision
- We introduced a prominent **Model Toggle** in the UI header.
- **User Benefit**: Users with powerful machines can use the "Local" setting for ultimate privacy. Users on standard laptops who want instant, high-quality responses can switch to "Cloud", relying on their OpenAI or Anthropic API keys. This ensures the app is usable across all hardware tiers.

## 4. Visual Aesthetics (Glassmorphism & Dark Mode)
- The app utilizes a modern, dark-themed UI with "Glassmorphism" effects (translucent backgrounds with blur).
- **Why?**: It creates a premium, state-of-the-art feel that differentiates the app from standard, basic chat interfaces. Micro-animations (like hover effects and smooth scrolling) were added to make the app feel responsive and alive.