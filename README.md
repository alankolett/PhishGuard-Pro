# PhishGuard Pro Backend

FastAPI backend for the PhishGuard Pro AI phishing detection platform.

## Features
- URL, Email, and QR Code scanning
- WHOIS, DNS, and SSL analysis
- Integration with VirusTotal and Google Safe Browsing
- AI-powered threat explanation using Google Gemini
- Supabase integration for authentication and data storage
- PDF report generation

## Setup

1. **Clone the repository**
2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```
3. **Environment Variables**
   Copy `.env.example` to `.env` and fill in your API keys:
   ```bash
   cp .env.example .env
   ```
4. **Supabase Database**
   Apply the migrations found in `supabase/migrations/20260610000000_init_schema.sql` to your Supabase project.
5. **Run the application**
   ```bash
   uvicorn app.main:app --reload
   ```
   Or using Docker Compose:
   ```bash
   docker-compose up --build
   ```

## API Documentation
Once the server is running, you can access the Swagger UI documentation at:
http://localhost:8000/docs
