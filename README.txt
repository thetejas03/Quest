MINI QUEST — PROTOTYPE 01
=========================

What this prototype does:
- Shows the iPhone rear camera feed in two side-by-side eye panels.
- Renders a simple 3D cube in stereo using Three.js.
- Uses device orientation events for basic rotational head tracking.
- Includes a recenter button.

What it does NOT do yet:
- No hand tracking.
- No true 6DoF/world tracking.
- No spatially anchored objects.
- No depth-aware passthrough or occlusion.
- No lens-distortion calibration for your exact VR Box.

WINDOWS INSTALL
---------------
1. Install Node.js LTS from https://nodejs.org/
2. Install Visual Studio Code from https://code.visualstudio.com/
3. Extract this ZIP.
4. Open the extracted mini-quest-starter folder in VS Code.
5. Open Terminal > New Terminal.
6. Run:

   npm install
   npm run dev

7. Vite will show a local URL, usually http://localhost:5173

OPEN ON IPHONE
--------------
Camera and motion APIs require a secure context. The iPhone cannot use the Windows
computer's localhost address as its own localhost.

For the first test, deploy the project to an HTTPS static host (for example,
GitHub Pages after building), or use a trusted HTTPS development tunnel.
Do not expose an unauthenticated development server to the public internet.

Build static files on Windows:

   npm run build

The generated site is in the dist folder. Publish the contents of dist to an HTTPS
static host, then open that HTTPS URL in Safari on the iPhone.

IPHONE TEST
-----------
1. Open the HTTPS page in Safari (not an in-app browser).
2. Tap Start experience.
3. Allow motion and camera access.
4. Keep the iPhone in landscape orientation.
5. Confirm both halves show the rear camera feed and the cube appears.
6. Rotate the phone gently to test head rotation.
7. Tap Recenter view while facing forward if needed.

VR BOX SAFETY
-------------
- Start the camera before placing the phone in the headset.
- Ensure the rear camera lens is not blocked by the headset shell.
- Check that the screen is centered between both lenses.
- Do not walk or use stairs while wearing this experimental headset.
- Stop immediately if the image causes dizziness, nausea or eye strain.

TROUBLESHOOTING
---------------
- Camera permission error: use Safari over HTTPS and check Settings > Safari >
  Camera; also check the website's camera permission.
- Motion does not respond: tap Start again after reloading and allow motion access.
- Black camera view: remove any cover blocking the rear camera and check permissions.
- Wrong orientation: rotate the phone to landscape, reload, and try again.
- Stuttering: close other apps and reduce the camera resolution in src/main.js.
