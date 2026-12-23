<div align="center">
  <h1>🎨 SketchSpace</h1>
  
  <p>
    <strong>A real-time, collaborative whiteboard application built with the MERN stack, WebSockets, Redis, and React Konva for a seamless, multi-user experience. Features AI-powered diagram generation using Google Gemini.</strong>
  </p>

  <a href="https://sketchspace-frontend-pc9j.onrender.com" target="_blank">
    <img src="https://img.shields.io/badge/🟢_VIEW_LIVE_DEMO-000000?style=for-the-badge&logo=render&logoColor=white" alt="Live Demo" />
  </a>
</div>

---

## ✨ Key Features

- **🎨 Real-Time Collaboration**: Draw, create shapes, and see other users' cursors move instantly using WebSockets.

- **🚀 High-Performance Canvas**: Built from the ground up using `React Konva`, allowing for smooth rendering of thousands of objects, interactive bounding boxes, resizing, and precise dragging.

- **🤖 AI Diagram Generation**: Includes a smart "Sparkles" tool powered by Google Gemini AI. Type a prompt (like "Architecture diagram") and SketchSpace will instantly generate a structured flowchart directly onto your canvas.

- **🛠️ Full-Featured Smart Tools**: 
  - **Select Tool**: Click any shape to attach a transform box with 8-point handles to drag, resize, and rotate.
  - **Draw Tools**: Pencil, eraser, lines, rectangles, arrows, and circles.
  - **Customization**: Adjustable stroke colors, fill colors, and brush sizes.

- **🔐 Secure User Authentication**: Complete system for registration, login, and password recovery with JWT. Uses a Redis-based token blacklist for secure logouts, with graceful degradation built-in.

- **💾 Autosave to Cloud**: Whiteboards are automatically saved to MongoDB in real-time.

- **🗂️ Project Management**: View all saved projects in a responsive 3D-like carousel, complete with real-time thumbnail previews of your canvas drawings.

- **🔗 Invite System**: Generate unique "Co-board" links to start private, multi-user collaborative sessions.

- **🌙 Modern UI/UX**: A beautiful, responsive "Deep Slate" dark theme built with Tailwind CSS, featuring subtle chalk-grid backgrounds, glassmorphism, and smooth animations.

## 🛠️ Tech Stack

### **Frontend**
| Technology | Description |
|------------|-------------|
| **React.js** | ⚛️ A JavaScript library for building user interfaces. |
| **React Router** | 🚦 For client-side routing and navigation. |
| **React Konva** | 🖌️ Declarative Canvas wrapper for high-performance graphics. |
| **Tailwind CSS** | 🎨 A utility-first CSS framework for styling. |
| **Socket.IO Client** | 🔌 For real-time WebSocket communication. |
| **Axios** | 📡 For making API requests to the backend. |

### **Backend**
| Technology | Description |
|------------|-------------|
| **Node.js** | 🟩 JavaScript runtime environment. |
| **Express.js** | 🌐 Web framework for building the REST API. |
| **MongoDB** | 🍃 NoSQL database for storing user and board data. |
| **Mongoose** | 🔗 Object Data Modeling (ODM) library for MongoDB. |
| **Socket.IO** | 🔌 For real-time, bidirectional communication. |
| **Redis** | ⚡ In-memory data store for the JWT blacklist. |
| **Google Gemini API** | 🧠 Used for parsing text prompts into structured diagram data. |
| **JWT & bcryptjs** | 🔑 For secure user authentication and hashing. |

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [npm](https://www.npmjs.com/)
- [Redis](https://redis.io/) (Optional, but recommended for secure logouts)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
- Google Gemini API Key

### Installation & Setup

1. **Clone the repository:**

        git clone <your-repository-url>
        cd SketchSpace

2. **Install Backend Dependencies:**
        
        cd server
        npm install

3. **Install Frontend Dependencies:**
    
        cd ../client
        npm install

4. **Set Up Environment Variables:**
    In the server folder, create a `.env` file.
    Add the following variables:

        MONGO_URI=your_mongodb_connection_string
        JWT_SECRET=your_super_secret_jwt_string
        GEMINI_API_KEY=your_gemini_api_key
        PORT=4000

5. **Running the Application:**
    Start the Redis Server (Optional).
    Start the Backend Server (in one terminal):

        cd server
        node index.js

    The server will run on http://localhost:4000

6. **Start the Frontend Server (in a second terminal):**

        cd client
        npm start
    
    The app will open at http://localhost:3000.

---
<div align="center">
Built with MERN + Konva + Socket.io
</div>