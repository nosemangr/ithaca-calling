# Ithaca Calling

A comic video call with nine people from Homer's Odyssey. You join as the guest. It starts politely, then they begin to argue, insult each other and hang up. Whoever is left at the end becomes your friend.

Odysseus, Penelope, Telemachus, Athena, Circe, Calypso, Polyphemus and Scylla are on the panel. Homer hosts. A local AI model writes the lines during the call, so no two calls should go the same way.

> **The first start downloads about 1.4 GB.** These are the voices (about 940 MB) and the speech recognition (about 400 to 450 MB, depending on your graphics card). They are too large to keep on GitHub, so the game fetches them through your browser page the first time you open it, and keeps them in `app/models`. It happens once. After that, they are never downloaded again, as long as you keep that folder.

## How it plays

1. Type your name and press **Join the call**.
2. There are seven rounds. In each one, press **I have a question** to ask the panel something, or **Question me** to let one of them ask you.
3. Talk into your microphone, or type.
4. They answer, take sides and lose their temper. What you say decides who likes you, and who leaves.
5. The last one on the call becomes your friend. You get a card that you can save as a picture.

**Pour the Wine** starts a fight. The room turns red, a secret comes out, and people storm off. Press **Stop the wine** to calm it down. If you let it run, the last one standing asks to be your friend, and you can say no.

| Control | What it does |
| --- | --- |
| Space, or the orange button | Start and finish talking |
| **Interrupt** | Cut in while the panel is talking |
| Pause button | Put the call on hold, and carry on later |
| Camera switch | Show yourself in your tile. It is off until you turn it on |
| Camera list | Choose a camera |
| Red button | Leave the call |

The characters insult each other and you. There is no modern swearing.

## What you need

- **[Perplexity Portable Computer](https://www.perplexity.ai/hub/products/portable-computer) with one of its local models**, PPLX or Qwen.
- **A browser with WebGPU**, such as Brave or Chrome. The voices run inside the browser, on your graphics card.
- **Windows.** It was developed on Windows 11, and the launcher is for Windows.
- **About 2 GB of free disk space**, and an internet connection for the first start.
- A microphone is optional, because you can type. A camera is optional too.

There is nothing to install for the game itself. Node.js comes with it, in `app/node`. If that folder is missing, the launcher uses the Node.js on your computer.

## Set up, once

1. Download this repository (**Code**, then **Download ZIP**) and unzip it anywhere. The folder can have any name. Keep `Start Ithaca Calling.bat`, `port.txt` and the `app` folder together.
2. Double-click `Start Ithaca Calling.bat`. A small server window opens, then the game opens in your browser. Keep the server window open while you play.

   Windows may show a security warning the first time, because the file was downloaded. If it says "Windows protected your PC", click **More info**, then **Run anyway**. The launcher is a short text file, so you can open it in Notepad first and read what it does.
3. Let the page finish downloading the voices and the speech recognition. It shows the progress. You can carry on with the next steps while you wait.
4. On the game page, open **First time only**. It shows a name, a command and arguments for your computer, with Copy buttons.
5. In Portable Computer, open Settings, then MCP servers, then Add server, and choose **Local (stdio)**. Paste the three values and leave the other boxes empty. Press **Test**, then **Add**.
6. Set Approvals to **Auto**. Otherwise it stops to ask you during the call.

If you move or rename the folder, do steps 4 to 6 again.

## Play

1. Double-click `Start Ithaca Calling.bat`.
2. In Portable Computer, open a new chat with a local model and point it to this folder.
3. Copy the start message from the game page, and send it in that chat.
4. When the page says that the local model is ready, join the call. Leave the chat open while you play.

## What stays on your computer

- The game, the voices, the speech recognition and the book search all run on your computer. With a local model, so does the writing.
- The game does not use web search, and it tells the model not to use it. So the characters do not know recent news. If you bring it up, they ask you to explain it, and then they make fun of it.
- Your camera picture is only shown on the page. It is not recorded, and it is not sent to the model.
- What you say is turned into text on your computer, and only the text goes to the model.
- Finished calls, and a list of what has been said so that it is not repeated, are saved in `app/saves`. Delete that folder to start fresh.

**The one exception** is the first start. The game downloads the voices from [Hugging Face](https://huggingface.co/Zyphra/ZONOS3-Mini), and the speech recognition from the [parakeet.wgsl](https://github.com/narcotic-sh/parakeet.wgsl) model site. Nothing about you or the call is sent there. Changing to another graphics card can mean one more download of about 400 MB.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| "Waiting for the local model" | Send the start message in a new chat with a local model. |
| "The local model has stopped listening" | Send the start message again. The call carries on. |
| The model has no `wait_for_turn` tool | Check the MCP server settings. If you moved the folder, the paths have changed. |
| The first download stops or fails | Refresh the page. Files that are complete are kept. |
| "This browser has no WebGPU" | Use a recent version of Brave or Chrome. |
| "Port 8794 is not available" | Another program is using it. Press Enter to accept the number the launcher suggests, or type your own. See [Changing the port](#changing-the-port). |
| No camera picture | Turn the camera on and wait about 20 seconds while the game tries other ways to read it. If it still fails, the tile says why. |

## Changing the port

You normally don't need to. The game uses port 8794, and the launcher asks for another number only if a different program is already using that one.

To change it yourself, close the server window, open `port.txt`, replace the number with another one from 1024 to 65535, save it, and start the game again. The game and the connection to Portable Computer both read this file, so there is nothing to change in your MCP settings. If the file is missing or the number can't be used, the game uses 8794.

Your browser keeps your name separately for each port, so you may need to type it again. Finished calls and the voices are not affected.

## Credits

Created by Noseman. The code was written with Perplexity Computer.

- **Voices:** [ZONOS3-Mini](https://github.com/Zyphra/ZONOS3-Mini) by Zyphra. Model under Apache 2.0, code under MIT.
- **Speech recognition:** [Parakeet TDT 0.6B v2](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v2) by NVIDIA, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), in a compressed form. It runs with [parakeet.wgsl](https://github.com/narcotic-sh/parakeet.wgsl) by Hamza Qayyum, under MIT, with one change: it does not keep a copy of the model in the browser.
- **The book:** The Odyssey, translated by A. T. Murray (1919), in the public domain. The digital text is from the [Perseus Digital Library](https://www.perseus.tufts.edu/), under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), converted to Markdown with small corrections.
- **The character pictures:** AI-generated with Claude. The author claims no copyright in them.
- **Server:** [Node.js](https://nodejs.org), under MIT and other licenses. See `app/node/LICENSE`.

More details are in `app/lib/CREDITS.txt`.

## License

Copyright (C) 2026-2027 Noseman

Ithaca Calling is free software under the [GNU General Public License, version 3](LICENSE). It comes with no warranty.

The license covers the game's own code and text. The character pictures in `app/image` are AI-generated, and no copyright is claimed in them, so they are not part of it. The other parts listed under Credits keep their own licenses.
