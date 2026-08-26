# Product Requirements Document (PRD)
**Product Name**: The Lenny Growth Assistant
**Version**: 1.0

## 1. Product Overview
The Lenny Growth Assistant is a conversational AI agent designed to act as an expert on product management, growth strategies, and career advice. It achieves this by grounding its responses in the vast repository of "Lenny's Podcast" transcripts using Retrieval-Augmented Generation (RAG). The assistant allows users to effortlessly query podcast insights without having to manually search or listen to hours of audio.

## 2. Target Audience
- **Product Managers (PMs)**: Looking for actionable advice, frameworks, and strategies for product growth.
- **Founders & Entrepreneurs**: Seeking insights on finding product-market fit, scaling startups, and marketing.
- **Content Creators**: Those who want to learn how to write compelling essays or synthesize product knowledge.

## 3. Core Features
- **Conversational Chat Interface**: A modern, responsive React-based UI that provides a seamless chatting experience with the AI.
- **Retrieval-Augmented Generation (RAG)**: Connects to a Supabase `pgvector` database containing chunked podcast transcripts to retrieve highly relevant context for user queries.
- **Dynamic Model Toggling**: Users can seamlessly switch between Local (Ollama) and Cloud (Anthropic/OpenAI) LLMs directly from the UI header depending on their privacy, cost, or speed preferences.
- **Ship 30 for 30 Essay Generator (Specialized Skill)**: A built-in capability where the agent can synthesize insights into a structured, highly-readable "Ship 30 for 30" style essay.
- **Claude-style Artifact Viewer**: Whenever the AI generates code (HTML) or long-form essays (Markdown), the UI automatically opens a split-pane viewer to render the content beautifully, isolating it from the chat stream.

## 4. Key Use Cases

### Use Case 1: Knowledge Retrieval (The Core Loop)
- **User Action**: The user asks, *"What are the top 3 ways to measure product-market fit according to Lenny's guests?"*
- **System Action**: The backend embeds the query, searches the Supabase vector store, retrieves the top matching podcast chunks, and instructs the LLM to generate an answer strictly based on that context.
- **Value**: Saves the user hours of listening/reading by providing instant, grounded answers.

### Use Case 2: Essay Synthesis (The "Ship 30" Skill)
- **User Action**: The user asks, *"Write a Ship 30 essay about the importance of user onboarding."*
- **System Action**: The AI adopts a specific persona (a prolific online writer) and structures the essay with a hook, 3 main points, and a conclusion. The frontend intercepts this markdown and opens it in the Artifact Viewer.
- **Value**: Helps creators and PMs generate ready-to-publish content based on expert insights.

### Use Case 3: Offline / Privacy Mode (Local LLM)
- **User Action**: The user toggles the model switch to "Local".
- **System Action**: The backend routes all subsequent generation requests to the locally running Ollama instance (`llama3.2:1b`), ensuring no data leaves the user's machine.
- **Value**: Crucial for enterprise users or individuals concerned about API costs and data privacy.

## 5. Success Metrics
- **Accuracy / Grounding**: Responses should heavily rely on the podcast transcripts and avoid hallucinations.
- **Latency**: Time-to-first-token should be minimized, particularly when using Cloud LLMs.
- **Engagement**: Users utilizing the Artifact Viewer and saving generated essays.
