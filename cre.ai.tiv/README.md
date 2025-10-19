# cre.AI.tiv - Crucible Genesis

An advanced AI environment designed for creative and technical professionals. `cre.AI.tiv` is your digital crucible, where individual thought is amplified by an AI copilot to forge novel ideas into tangible results.

![Application Screenshot](https://storage.googleapis.com/aistudio-ux-team/samples/apps/benchmark-modern-llm-chat-ui.png)

## Overview

This application is a powerful, integrated co-creation environment. Framed within a futuristic, immersive UI, it combines project management, a core AI dialogue, and a dynamic "Canvas" for curating and iterating on ideas. This bridges the gap between conversational AI and practical application, allowing users to build upon AI-generated content in a seamless, unified workflow.

The core philosophy is to treat the LLM as a collaborator. The Dialogue Zone is for brainstorming and raw generation, while The Canvas is the space where key ideas are collected, synthesized, and acted upon.

## Key Features

- **Immersive UI**: A sleek, three-pane layout framed within a futuristic monitor display, creating a focused and engaging user experience.
- **Project-Based Workflow**: All conversations are stored as "Projects". Easily start, switch between, search, rename, and delete your work.
- **Multi-Agent Personas**: Define and switch between multiple AI personas, each with a unique system instruction, icon, and color, to get specialized assistance for any task.
- **Dialogue Zone**: The central hub for interacting with the Gemini AI. Features real-time streaming for fluid conversations.
- **The Canvas**: A dynamic workspace to collect important text and code snippets from the dialogue. This curated space allows you to build a collection of key insights, reorder them with drag-and-drop, and format them with a built-in Markdown toolbar.
- **AI-Powered Merging**: Select multiple items on the Canvas and use the AI to intelligently synthesize them into a single, coherent new item.
- **Global Canvas Actions**: Use the entire content of The Canvas as context for new prompts, asking the AI to "Explain" or "Improve" the collected material.
- **Streamlined Command Bar**: A single, elegant input bar at the bottom of the screen for sending messages, with integrated microphone support.
- **Live Voice Chat**: Engage in real-time, voice-to-voice conversations with the AI, complete with live transcription of both user input and model output.
- **Markdown & Syntax Highlighting**: Rich rendering of model responses with a "copy" button for code blocks.
- **Persistent State**: Your projects and conversations are automatically saved to your browser's `localStorage`, so you can pick up right where you left off.

## Technology Stack

- **Frontend**: React, TypeScript
- **Styling**: Tailwind CSS
- **AI Model**: Google Gemini API (`@google/genai`)
- **Markdown Rendering**: `react-markdown` with `remark-gfm`
- **Syntax Highlighting**: `react-syntax-highlighter`

---

## For Developers

### Getting Started

#### Prerequisites

- A modern web browser.
- A Google Gemini API Key.

#### Configuration

This project requires a Google Gemini API key to function. The application is configured to read this key from the environment. When running in a development environment that supports it, you can create a `.env` file in the root of the project and add your key:

```
API_KEY=YOUR_GEMINI_API_KEY
```

### Project Structure

```
/
├── public/
│   └── index.html
├── src/
│   ├── components/       # Reusable React components
│   │   ├── Sidebar.tsx
│   │   ├── ChatView.tsx
│   │   ├── ChatPane.tsx
│   │   ├── ChatMessage.tsx
│   │   ├── Workspace.tsx   # The Canvas component
│   │   └── ...
│   ├── hooks/
│   |   └── useLiveChat.ts  # Logic for real-time voice chat
│   ├── services/
│   │   └── geminiService.ts # Gemini API interaction logic
│   ├── types.ts            # Core TypeScript type definitions
│   ├── config.ts           # Centralized app configuration
│   ├── App.tsx             # Main app component, state management
│   └── index.tsx           # React application entry point
└── README.md
```

---

## For Users

### How to Use the Application

#### 1. Start a New Project

- The application starts with a new, untitled project. You can also click the **plus icon** in the "Projects" sidebar to create a new one at any time.
- All your projects are listed in the sidebar on the left. You can search, rename, and delete them using the icons that appear on hover.

#### 2. Chat with the AI

- Use the "Command Bar" at the bottom of the central "Dialogue Zone" to type and send messages to the AI.
- To use voice chat, click the **microphone icon**. Click it again to stop.

#### 3. Build Your Canvas

- When the AI provides a useful piece of text or a code snippet, hover over its message.
- Click the **plus icon** that appears to add that content to "The Canvas" on the right.

#### 4. Use The Canvas

- The Canvas collects all the items you've added.
- **Edit**: Click on any item's content to open the editor.
- **Reorganize**: Click and drag items to reorder them.
- **Merge Ideas**: Select multiple items using the checkboxes and click the "Merge" button to have the AI synthesize them into a new, single item.
- Use the buttons in The Canvas header to perform actions on the *entire collected content*. For example, click **"Explain"** to get a summary of everything you've saved.