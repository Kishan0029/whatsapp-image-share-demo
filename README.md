# WhatsApp Image Sharing Demo

A lightweight mobile-first web app to test sharing an actual image file with personalized text directly to WhatsApp using the browser's native **Web Share API** (`navigator.share()` and `navigator.canShare()`).

---

## Features

- **Heading**: "WhatsApp Image Sharing Demo"
- **Sample Campaign Poster**: Displays an actual campaign poster (`/campaign-poster.png`).
- **Recipient Details**: Preset recipient name (**Rahul Sharma**) and WhatsApp number (**+91 84311 57922**).
- **Personalized Message**: Pre-filled editable message:
  > *"Hi Rahul Sharma, hope you are doing well! Please have a look at this information."*
- **One-Click Native Share**:
  - Fetches the campaign image from the server.
  - Converts the response blob into a real JavaScript `File` object (`new File([blob], 'campaign-poster.png', { type: 'image/png' })`).
  - Combines the file and text caption into one `ShareData` payload.
  - Validates support using `navigator.canShare({ files: [file] })`.
  - Triggers `navigator.share()` to open the device's native OS share sheet.
- **Graceful Fallbacks**:
  - Detects if running on non-secure HTTP or on a desktop browser lacking Web Share File support.
  - Provides quick fallback buttons (Download Poster, Copy Message, Open WhatsApp directly).
- **Clean Design**:
  - Minimal white background.
  - Purple accent (`#580C99`).
  - Mobile-first responsive layout built with React, TypeScript, and Tailwind CSS.

---

## Running Locally

### 1. Navigate to the project directory
```bash
cd whatsapp-image-share-demo
```

### 2. Install dependencies (if not already installed)
```bash
npm install
```

### 3. Start the Vite dev server
```bash
npm run dev
```
The server will start at `http://localhost:5173`.

### 4. Testing on your Mobile Phone
The Web Share API image sharing requires a **secure context (HTTPS)** or **localhost**. To test on your mobile phone:

- **Option A (Chrome Remote Debugging / Port Forwarding)**:
  Connect your Android phone via USB, open `chrome://inspect/#devices` on your desktop Chrome, and forward port `5173` to `localhost:5173`. Then open `http://localhost:5173` on your mobile Chrome.

- **Option B (Free HTTPS Tunnel - Recommended)**:
  Run a quick HTTPS tunnel using `localtunnel` or `ngrok`:
  ```bash
  npx localtunnel --port 5173
  ```
  Open the provided `https://...` link on your phone's browser (Chrome or Safari).

---

## Deploying to Vercel

Because Vercel provides automatic HTTPS out-of-the-box, deploying to Vercel is the easiest way to test on any mobile device.

### Method 1: Using the Vercel CLI

1. Install Vercel CLI globally (or run with npx):
   ```bash
   npx vercel
   ```
2. Follow the terminal prompts:
   - **Set up and deploy?**: `y`
   - **Which scope?**: Select your account
   - **Link to existing project?**: `n`
   - **Project name**: `whatsapp-image-share-demo`
   - **In which directory is your code located?**: `./`
   - **Want to modify settings?**: `n` (Vite is automatically detected)
3. Deploy to production:
   ```bash
   npx vercel --prod
   ```

### Method 2: Via GitHub / Vercel Dashboard

1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new).
3. Import your GitHub repository.
4. Framework preset will automatically be set to **Vite**.
5. Click **Deploy**.

Once deployed, open the live HTTPS URL on your mobile phone and tap **Share Image + Message** to test the WhatsApp integration.
