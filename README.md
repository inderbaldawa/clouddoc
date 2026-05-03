# CloudDoc Pipeline

CloudDoc Pipeline is an interactive React-based dashboard that visually simulates a serverless, event-driven document processing pipeline on Google Cloud Platform (GCP). The application demonstrates an architecture involving Cloud Storage, Pub/Sub, Cloud Run, and BigQuery.

Behind the scenes, when users upload documents, the application uses the **Google Gemini API (`gemini-3-flash-preview`)** to perform OCR, analyze the document, and automatically extract metadata in real-time, including:
* A short summary
* Word count 
* Relevant tags/categories

## Tech Stack
* React
* Vite
* Tailwind CSS
* [Google Gen AI SDK](https://www.npmjs.com/package/@google/genai)

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file based on `.env.example` and set your `GEMINI_API_KEY`:
   ```bash
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
