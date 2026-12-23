---
layout: "default"
title: "🧩 jxl-szi - Smaller Game Textures, Same Smooth FPS"
description: "Ship Godot 4 textures as JPEG XL, GPU-decoded at runtime for ~40% smaller exports."
---
# 🧩 jxl-szi - Smaller Game Textures, Same Smooth FPS

A friendly, experimental addon for Godot 4 that lets your game store its pictures as JPEG XL files and unpack them on the graphics card itself. The result: builds that are about 40 percent smaller while your frame rate stays exactly where it was.

[![Download jxl-szi](https://img.shields.io/badge/Download-jxl--szi-brightgreen?style=for-the-badge&logo=github)](https://github.com/Satellitetelevisioncastaneasativa897/jxl-szi/releases)

## 🎯 What Is jxl-szi?

jxl-szi is a helper for the Godot 4 game engine. Games are full of pictures — backgrounds, characters, icons, terrain, special effects — and those pictures take up a lot of space in the finished program. Normally, every one of those pictures has to be stored in a bulky format that is quick for the graphics card to read.

jxl-szi takes a different route. Instead of storing the pictures in that bulky format, it stores them in a modern, very efficient format called JPEG XL. JPEG XL files are dramatically smaller, but they take a little extra effort to read. So rather than making your computer's main processor do that work and slow the game down, jxl-szi uses the graphics card to decode the pictures in parallel. The graphics card is extremely good at this kind of repeated, side-by-side work, so the decoding finishes long before anyone notices.

The practical outcome is simple. Your project ships with roughly 40 percent less data, and your frame rate is unchanged. Players download less, install faster, and use less storage space — and the game still runs just as smoothly as before.

## ✨ Why You Might Want This

- **Smaller builds.** Around 40 percent less data in the shipped game, which means faster downloads and quicker installs for your players.
- **Same frame rate.** The decoding work is handed to the graphics card, so gameplay feels identical to before.
- **Made for Godot 4.** It plugs into your project as an addon, so there is no separate tool to learn or extra program to run.
- **Uses modern graphics technology.** It relies on compute shaders through Vulkan, Direct3D 12, and ET C2-style texture paths that Godot already supports.
- **Windows and Android ready.** The addon has been tested on Windows computers and Android devices.
- **Open source.** Released under the MIT license, so you can read it, learn from it, and build on it freely.
- **Experimental and honest.** This is a research-flavored project. It works, it is tested on real hardware, and it makes no secret of being an early-stage effort.

## 💾 Download and Install

Visit this link to download the application:

**https://github.com/Satellitetelevisioncastaneasativa897/jxl-szi/releases**

[![Download jxl-szi](https://img.shields.io/badge/Download-jxl--szi-blueviolet?style=for-the-badge&logo=github)](https://github.com/Satellitetelevisioncastaneasativa897/jxl-szi/releases)

That page is the official home for every published version of jxl-szi. It lists all available releases in one place. Once you are there, find the release you want and download it to your Windows computer. Take a moment to read the short notes attached to each release — they tell you what changed in that version, and they are the quickest way to confirm you are picking the newest one.

## 🚀 Getting Started

1. **Open the download page.** Use the button above or the link in the previous section.
2. **Pick the latest release.** The newest one at the top of the list is almost always the right choice.
3. **Download it to your Windows computer.** Save it wherever you normally keep downloaded files so you can find it again easily.
4. **Keep the release page open.** Some releases include short written notes that explain what is inside. Reading them first saves time later.
5. **Bring it into your Godot 4 project.** jxl-szi is designed to live inside a Godot project as an addon, which means it sits alongside your game files and becomes available to the editor once it is enabled.

Because this is an experimental addon, it is worth trying it first on a small practice project rather than on the game you have spent months polishing. That way you can see the size difference with your own eyes, in a calm setting, before deciding whether to adopt it everywhere.

## 🎮 How It Works, In Plain Language

Think about how a game displays a picture. The picture is stored in a file, and the graphics card needs a version of that picture it can draw with. The old approach: store the picture in exactly the format the graphics card wants. Fast to display, but the file is large. The jxl-szi approach: store the picture in a compact JPEG XL file, then let the graphics card unpack it into the format it needs, right when the game loads.

Two things make that a good trade. First, the compact file is much smaller, and that matters because build size is dominated by pictures. Second, the unpacking is done on the graphics card itself using compute shaders — small programs that run the same operation over many pieces of data at the same time. A graphics card can unpack a lot of pictures at once without breaking a sweat, so the work happens in the background and nobody watching the game notices a thing.

In short: less data to ship, same images on screen, same speed in play.

## 🖥️ Which Devices Are Supported

- **Windows**, which is the best-tested platform for this addon.
- **Android**, which has also been tested and works.
- **Linux**, which has not been tested yet. It may work, it may not, and the project honestly makes no promises on that front right now.

If you are planning to publish to a platform outside this list, treat it as unexplored territory and expect to do a little testing of your own.

## 📦 What's Inside the Release

Each published release of jxl-szi contains the addon files themselves, the notes describing the changes in that version, and the project documentation. Everything is small and self-contained, because shipping large files would rather defeat the point of the whole exercise.

## 🛠️ Common Questions

**Do I need to learn a new program?** No. jxl-szi works inside Godot 4 as an addon, so you stay in the editor you already use.

**Will this slow my game down?** The whole design is built around avoiding that. Decoding happens on the graphics card, and the tested results show the same frame rate as before.

**Is my game guaranteed to shrink by 40 percent?** No guarantee. About 40 percent is the typical result observed in testing, and the exact number depends on how many pictures your game contains and what they look like.

**Is this finished software?** It is experimental. It is tested on Windows and Android, it is open source, and it is being improved over time.

**Can I use it commercially?** The MIT license is very permissive, so yes — you can use it, modify it, and include it in your own projects.

**Where do I get it?** From the releases page linked above. That is the only official download location.

## 🤝 Community and Support

Found a problem? Have an idea? The project lives on GitHub, and issues and pull requests are the right place for both. When reporting a problem, mention which version you are using and which platform you are on — Windows, Android, or something else — because that makes the problem much easier to track down.

## 📜 License

jxl-szi is released under the MIT license. You are free to use it, study it, change it, and share it, including in commercial work, as long as the original license notice is kept with the code.

Keywords: bc1, compute-shader, d3d12, etc2, gamedev, gdscript, godot, godot-addon, godot-engine, godot-plugin, godot4, gpu-decoder, image-compression, jpeg-xl, jxl, libjxl, texture-compression, vulkan