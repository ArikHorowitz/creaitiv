# cre.AI.tiv Developer Journal

Welcome, colleague. This document is a high-level technical overview of the `cre.AI.tiv` application. It's designed to give you a map of the codebase, explain the core architectural decisions, and clarify the mechanics of its key features before you dive into the code itself.

## 1. Core Philosophy & Architecture

The application is a **React Single Page Application (SPA)** built with TypeScript. Its architecture is designed to support the "Crucible" workflow described in `VISION.md`: a seamless integration between a Dialogue Zone (for AI interaction) and a Canvas (for curating ideas).

### State Management: Centralized with React Context

The core architectural decision is a **centralized state model using React Context**. `context/AppContext.tsx` is the "brain" of the application. It defines an `AppProvider` component that holds all major state variables and business logic:
- `conversations`: An array of all user projects.
- `activeConversationId`: The ID of the currently displayed project.
- All other UI state (`isLoading`, `isMerging`, `selectedNexusItemIds`, etc.)
- All handler functions (`handleSendMessage`, `handleUpdateNexusItem`, etc.)

The `App.tsx` component simply wraps the entire application in this `AppProvider`. Any component that needs to access or modify state can then use the `useContext(AppContext)` hook to get what it needs. This approach eliminates "prop drilling" and creates a clean, scalable, and maintainable architecture where data and actions are available exactly where they are needed.

### Data Persistence: `localStorage`

Simplicity is key. The entire application state (specifically `conversations`, `personas`, `activeConversationId`, and `activePersonaId`) is serialized to JSON and saved in the browser's `localStorage` from within the `AppProvider`. On application load, this data is retrieved and rehydrated. This provides a robust, zero-config persistence layer.

### Layout: Three-Pane CSS Grid

The main UI is a three-pane layout (`Sidebar`, `ChatView`, `Workspace`) implemented with a simple CSS Grid in the new `components/MainLayout.tsx` component. This makes the primary layout responsive and easy to manage.

---

## 2. Key Files & Components

The project is structured to separate concerns, making it easier to navigate and maintain.

### `/` (Root)
- `App.tsx`: The root component. Its only job is to render the `AppProvider`, which in turn renders the rest of the application.
- `types.ts`: The single source of truth for all data structures (`Conversation`, `Message`, `NexusItem`, `Persona`, `AppContextType`). Essential for maintaining type safety across the app.

### `/context`
- `AppContext.tsx`: The new heart of the application. It contains the `AppContext` definition and the `AppProvider` component which manages all global state and logic.

### `/components`
- `MainLayout.tsx`: Renders the primary three-pane layout of the application and handles the logic for switching to the `PublishView`. It consumes the `AppContext`.
- `Sidebar.tsx`: Manages the list of projects and personas via a new tabbed interface. Consumes the context to get the list of conversations and functions to modify them.
- `PersonaManager.tsx`: The UI for creating, editing, and deleting AI personas. It lives within the `Sidebar`.
- `ChatView.tsx`: The "Dialogue Zone" container. Consumes context and composes `ChatPane`, `ChatInput`, and `ModeSelector`.
- `ChatMessage.tsx`: Renders a single message bubble. It's responsible for Markdown rendering, syntax highlighting, and displaying the persona's icon and color.
- `ChatInput.tsx`: The user's primary interaction point. It features a persona selector and handles message sending.
- `Workspace.tsx` (**The Canvas**): A critical and complex component that consumes context for all its data and actions.
    - Manages drag-and-drop, inline editing, item selection, and merging.
- `PublishView.tsx`: A distinct view for exporting and running code from The Canvas.
- `CodeBlock.tsx`: A specialized component for syntax highlighting with a "Copy" button.

### `/services`
- `geminiService.ts`: This is the **API layer**. It encapsulates all communication with the Google Gemini API. It is called by the handler functions within `AppContext`.

### `/hooks`
- `useLiveChat.ts`: This hook contains the complex logic for real-time voice conversations using the Gemini Live API and the Web Audio API.

---

## 3. Data Flow Example: Sending a Message with Context

Understanding the data flow is key to understanding the application.

1.  **Staging Context**: The user clicks the "Stage for Reply" button on an item in `Workspace.tsx`. This calls the `handleStageItemForReply` function from the context.
2.  **Context State Update**: `AppContext` updates its `stagedNexusContext` state.
3.  **UI Feedback**: `ChatInput.tsx`, also consuming the context, sees the updated `stagedNexusContext` and re-renders to display a badge indicating that context is attached.
4.  **User Input**: The user types a prompt in `ChatInput.tsx` and clicks "Send". This calls `handleSendMessage` from the context.
5.  **Prompt Construction**: `handleSendMessage` in `AppContext.tsx` checks for `stagedNexusContext`. It constructs a final, enriched prompt that includes the staged content.
6.  **Optimistic UI & API Call**: The function adds the user's message to the state for an immediate UI update and calls the `geminiService`.
7.  **Streaming Response**: As the response arrives, the context updates the conversation history, and all subscribed components (`ChatPane`, `ChatMessage`) re-render to show the streaming text.
8.  **Final State**: When the stream finishes, the final state is saved and persisted to `localStorage`.

This context-driven, unidirectional data flow is consistent across all features in the application, making it robust and predictable.

---

## 4. Multi-Agent Persona System

The Persona system allows users to create and manage a team of specialized AI agents.

### State Management & Data Structures
- **`Persona` Type (`types.ts`)**: Defines the structure of a persona (`id`, `name`, `icon`, `color`, `systemInstruction`).
- **`AppContext.tsx` State**:
    - `personas: Persona[]`: An array holding all created personas.
    - `activePersonaId: string | null`: The ID of the currently selected persona.
- **`Message` Type Update (`types.ts`)**: The `Message` interface now includes an optional `personaId` property to associate a model's response with the persona that generated it.

### Data Flow & Logic
1.  **Management**: The user creates, updates, and deletes personas through the `PersonaManager.tsx` component, which is hosted in the `Sidebar`. These actions call handler functions (`handleCreatePersona`, etc.) from the `AppContext`.
2.  **Selection**: In `ChatInput.tsx`, a selector UI allows the user to switch the active persona. This calls `setActivePersonaId` from the context, updating the global state.
3.  **API Call**: When `handleSendMessage` in `AppContext` is invoked, it retrieves the `activePersona` from the state. It then uses this persona's `systemInstruction` when initializing the chat session or making the API call. This ensures the AI's response is tailored to the selected persona's defined role.
4.  **Response Tagging**: After receiving a response from the API, the resulting `Message` object is tagged with the `activePersonaId` before being added to the conversation's history.
5.  **Rendering**: The `ChatMessage.tsx` component reads the `personaId` from the message it's rendering. It then looks up the full persona object from the `personas` array in the context. This information is used to render the correct `PersonaIcon` and apply persona-specific theming (like the message bubble's shadow color), providing clear visual distinction in the dialogue history.