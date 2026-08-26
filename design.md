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

## 4. Information Architecture
The application is structured to minimize cognitive load:
- **Left Sidebar**: Global navigation and session management (New Chat).
- **Center Canvas**: The primary conversational interface.
- **Header Toolbar**: Model configuration (Local vs Cloud toggle).
- **Right Panel (Artifact Viewer)**: Contextual, transient workspace for consuming long-form generated content without losing the conversational context.

## 5. Key Interaction States
- **Empty State**: Welcomes the user with actionable suggestions ("Ask me about product strategy, or say 'Write a Ship 30 essay...'") to overcome the blank page problem.
- **Loading State**: Displays a pulsating "Thinking..." indicator alongside the AI avatar to provide immediate feedback during long RAG retrievals or local LLM generation.
- **Error State**: Gracefully handles network failures or missing API keys by injecting a stylized inline error message (`**Error**: Could not connect`) into the chat stream rather than breaking the UI.

## 6. Responsive Behavior
- The layout utilizes CSS Flexbox and relative units (`vw`, `vh`, `%`) to ensure fluid resizing.
- The Artifact Viewer pane dynamically toggles its `hidden` class. When hidden, the chat area expands to utilize the full width; when active, it takes up a proportional percentage (e.g., 40%) of the screen, ensuring readability of both panes simultaneously.

## 7. Accessibility Considerations
- **Semantic HTML**: Proper use of `<header>`, `<main>`, `<aside>`, and `<form>` tags for screen readers.
- **Keyboard Navigation**: Users can submit messages using the `Enter` key (without shift), providing a seamless, mouse-free chatting experience.
- **Visual Contrast**: The dark mode theme uses high-contrast text (`var(--text)`) against deep backgrounds (`var(--bg-color)`) to ensure legibility, with a vibrant accent color for primary actions.

## 8. Visual Aesthetics (Glassmorphism & Dark Mode)
- The app utilizes a modern, dark-themed UI with "Glassmorphism" effects (translucent backgrounds with blur).
- **Why?**: It creates a premium, state-of-the-art feel that differentiates the app from standard, basic chat interfaces. Micro-animations (like hover effects and smooth scrolling) were added to make the app feel responsive and alive.