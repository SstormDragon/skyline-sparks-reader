# Hell on Vinyl · VoxTek Entertainment
The TTV reader plays SstormDragon’s published chapter recordings under the Pentagram City marquee. Broadcasts pairs each track with its chapter text. Private feed reads pasted text in the browser. Only the eight published recordings have download links.

An eight-chapter listening edition of Hell on Vinyl. Open `index.html` after extracting the whole ZIP, or play any MP3 in `audio/`. The reader remembers the last chapter, position and speed when the browser permits local storage. A chapter link opens that chapter directly.

## Publish on GitHub Pages
Upload the extracted files and folders to the root of your chosen repository. In **Settings → Pages → Build and deployment**, select **Deploy from a branch**, choose the branch containing these files and **/(root)**, then save. Share the website address GitHub shows when deployment completes. Listeners can play or download the tracks without signing in or supplying a key.

## Narration
The included tracks use the CMU Flite SLT synthetic voice. The chapter texts in `text/` are the scripts for these tracks. Story paragraphs and emphasis are in `index.html`. If revising a chapter, update both versions before regenerating its audio.

### Optional OpenAI narration
On the publisher’s computer, install Python 3.9+, FFmpeg and the Python package `websocket-client`. Set `OPENAI_API_KEY` in the local environment. From this folder run `python tools/narrate.py 1` for chapter 1, or substitute a chapter number from 2 to 8. Each invocation sends that chapter to OpenAI and incurs API charges. The script uses GPT-Realtime-2.1 mini and the Marin voice.

Listen to the output and compare the generated transcript in `gpt-output/` with the chapter text. When satisfied, replace the matching MP3 in `audio/` and commit it. The public reader only plays finished files. Keep the key outside the repository.

## Add your own text
Open **Private feed**, paste a passage and select a target length (500 words by default). The reader prefers paragraph and sentence endings within the limit. Choose any section and press **Listen**. Playback continues into the next section automatically. Pause and resume repeat at most the current short phrase. Voices depend on the browser and device. Pasted text is held in the page until you close or reload it.
