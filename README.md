# Promptfolio

A local, privacy-focused prompt manager built to replace static note-taking apps for prompt engineering.

## Features

- **✨ Visual Grid Layout**: Browse your prompts as cards.
- **🔧 Variable Substitution**: Automatically detects `{{variable}}` placeholders and prompts for input before copying.
- **🔍 Instant Search**: Fuzzy search by title, content, or tags.
- **🌙 Dark Mode**: Premium, eye-friendly UI.
- **🔒 Local Storage**: All data is stored in your browser's LocalStorage.

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge).
- (Optional) Python 3 for running a local server.

### Installation

No installation required! This is a static web application.

### Running the App

#### Option 1: Local Server (Recommended)
Running via a local server avoids browser security restrictions on the Clipboard API.

1. Open your terminal.
2. Navigate to this directory:
   ```bash
   cd /path/to/prompt_folio
   ```
3. Start a simple Python server:
   ```bash
   python3 -m http.server 8000
   ```
4. Open [http://localhost:8000](http://localhost:8000) in your browser.

#### Option 2: Direct File Open
1. Double-click `index.html` to open it in your browser.
   *Note: The "Copy to Clipboard" feature might be blocked by some browsers when running from a file path.*

## Usage

1. **Add Prompt**: Click the "+ New Prompt" button.
2. **Use Prompt**: Click on a card. Fill in any variables if requested, then click "Copy".
3. **Edit/Delete**: Hover over a card to reveal management options.

## Project Structure

- `index.html`: Main application structure.
- `styles.css`: Styling and theming.
- `app.js`: Application logic.
- `prompts.json`: Initial seed data (actual data is saved to LocalStorage).
