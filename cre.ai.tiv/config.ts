/**
 * App Configuration
 * 
 * This file centralizes the configuration for the application, making it easier
 * for developers and contributors to modify key settings.
 */

/**
 * Available Language Models
 * 
 * This array defines the AI models that users can select in the pane settings.
 * To add a new model, simply add a new object to this array.
 * 
 * @property {string} id - The unique identifier for the model used by the API.
 * @property {string} name - The user-friendly name displayed in the UI.
 */
export const AVAILABLE_MODELS = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Fast)' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro (Advanced)' },
];
