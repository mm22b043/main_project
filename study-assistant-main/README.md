# Study Assistant

Study Assistant is a simple web application that helps users create study material from their notes. Users can paste notes or enter a topic, choose either **Flashcards** or **Quiz**, and the application generates interactive study content using an AI model.

The frontend displays the generated flashcards or quiz, while the backend communicates with the AI model and keeps the API key secure.

---

# Tech Stack

### Frontend
- React.js
- Vite
- React Hooks (useState, useEffect)

### Backend
- Node.js
- Express.js

### AI
- OpenRouter API
- Default free model: `openai/gpt-oss-20b:free`

### Validation
- Zod

---

# Installation

**Requirements**
- Node.js 18 or above

### 1. Clone the repository

```bash
git clone <repository-url>
cd study-assistant
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file.

```bash
cp server/.env.example server/.env
```

Open `server/.env` and add your OpenRouter API key.

```env
OPENROUTER_API_KEY=your_api_key_here
```

### 4. Run the project

```bash
npm start
```

This starts both:

- Express backend → http://localhost:8787
- React frontend → http://localhost:5173

Open your browser and visit:

```
http://localhost:5173
```

---

# Features

- Generate Flashcards from notes
- Generate Multiple Choice Quiz
- Backend API keeps the API key secure
- JSON response validation using Zod
- Error handling for invalid AI responses
- Retry mechanism when AI returns incorrect JSON
- Loading and error states in the UI
- Responsive design for desktop and mobile

---

# How the Application Works

1. User enters notes or a topic.
2. User selects Flashcards or Quiz.
3. Frontend sends the request to the Express backend.
4. Backend sends the prompt to OpenRouter.
5. AI generates a JSON response.
6. Backend validates the response using Zod.
7. If the JSON is invalid, the backend asks the model to regenerate the response once.
8. If validation succeeds, the frontend displays the flashcards or quiz.

---

# Error Handling

The application handles different kinds of failures.

### Invalid JSON

Sometimes the AI returns extra text or malformed JSON.

- Extracts the JSON object
- Tries to parse it
- Retries once if parsing fails
- Returns an error if it still fails

### Invalid Response Format

The response is validated using Zod.

Examples:
- Missing fields
- Incorrect data types
- Invalid answer index

### Slow API Response

If the AI request takes longer than 25 seconds, it is cancelled and a timeout message is shown.

### Network Errors

Any API or network failure returns a proper error message instead of crashing the application.

### Multiple Requests

If the user generates another quiz before the first request finishes, the previous request is cancelled so outdated data is never displayed.

---

# Project Structure

```
client/
    React frontend

server/
    Express backend
    API routes
    Zod validation
    AI integration

README.md
```

---

# Limitations

- No streaming responses
- No user login
- No database
- Sessions are not saved after refreshing
- Free OpenRouter models may sometimes be rate limited
- No automated testing

---

# Future Improvements

If I continue working on this project, I would like to add:

- Save quizzes and flashcards
- User authentication
- More question types
- AI difficulty levels
- Streaming responses
- Better UI animations
- Automated tests using Vitest

---

# Time Spent

Approximately **8 hours**

- Backend development – 2.5 hours
- Frontend development – 3.5 hours
- Styling and responsive design – 1 hour
- Testing and documentation – 1 hour

---

# Notes

This project was developed as part of an assignment to practice full-stack development with AI integration.

The main learning outcomes were:

- Working with React and Express
- Using OpenRouter API
- Validating AI responses with Zod
- Handling invalid AI output
- Building a complete full-stack application