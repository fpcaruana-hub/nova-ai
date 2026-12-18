NOVA AI — GROQ EDITION

WHAT'S INCLUDED
- A local chatbot website
- Groq API connection (the API key stays on your computer, on the server)
- Chat history saved in this browser
- Optional spoken replies and microphone input (browser support required)
- No automatic web search

SETUP ON WINDOWS
1. Install Node.js LTS from https://nodejs.org/ if it is not installed.
2. Extract this ZIP into a normal folder, for example Documents\nova-ai-groq.
3. Open that folder in File Explorer.
4. Click the address bar, type cmd, and press Enter.
5. In Command Prompt, run:
      copy .env.example .env
6. Open .env in Notepad and replace the example value with your own Groq API key.
   Keep the key private. Never put it in public HTML or share the .env file.
7. Save .env.
8. In the same Command Prompt window, run:
      npm install
      npm start
9. Open the address printed by the server, normally:
      http://localhost:3000

IMPORTANT
- Keep the Command Prompt window open while using Nova AI.
- To stop the server, return to Command Prompt and press Ctrl+C.
- If the server says the API key is missing, check that the file is named exactly
  .env (not .env.txt) and is in the same folder as package.json and server.js.
- If Groq reports an unavailable model, change GROQ_MODEL in .env to a model
  currently available in your Groq account, then restart the server.
- Do not upload .env or share your API key.

CHAT HISTORY UPDATE
The website now has a visible Chat history sidebar. It saves multiple conversations in this browser, lets you reopen them, rename them, delete them, and start new chats. Existing single-chat history from the previous starter version is migrated automatically when available in the same browser storage.

UI UPDATE
This edition uses a cleaner ChatGPT-inspired dark layout with a compact conversation sidebar and centered message composer.
