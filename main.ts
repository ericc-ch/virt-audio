/**
 * Virtual Audio TTS Pipeline
 * Creates virtual audio sink and provides text-to-speech playback
 */

import { createNullSink, listSinks, removeNullSink } from "./pactl.ts";
import { generateSpeech } from "./tts.ts";
import { checkMpvAvailable, playAudio } from "./audio.ts";

/**
 * Check if edge-tts CLI is installed
 */
async function checkEdgeTTSInstalled(): Promise<boolean> {
  try {
    const command = new Deno.Command("edge-tts", {
      args: ["--help"],
      stdout: "piped",
      stderr: "piped",
    });
    const { success } = await command.output();
    return success;
  } catch {
    return false;
  }
}

/**
 * Unified cleanup function for audio files and sink
 */
async function cleanup(moduleId?: number | null, audioFiles: string[] = []) {
  console.log("\n🧹 Cleaning up...");

  // Clean up temporary audio files
  for (const filePath of audioFiles) {
    try {
      await Deno.remove(filePath);
    } catch {
      // File may already be cleaned up
    }
  }

  // Clean up sink
  if (moduleId !== null && moduleId !== undefined) {
    try {
      await removeNullSink(moduleId);
    } catch (error) {
      console.error("Error during sink cleanup:", error);
    }
  }
}

async function main() {
  console.log("🎵 Virtual Audio TTS Pipeline");

  // Check if edge-tts is available
  console.log("🔍 Checking edge-tts availability...");
  const edgeTTSAvailable = await checkEdgeTTSInstalled();
  if (!edgeTTSAvailable) {
    console.error(
      "❌ edge-tts CLI not found. Please install it with: pip install edge-tts or pipx install edge-tts",
    );
    Deno.exit(1);
  }
  console.log("✅ edge-tts is available");

  // Check if mpv is available
  console.log("🔍 Checking mpv availability...");
  const mpvAvailable = await checkMpvAvailable();
  if (!mpvAvailable) {
    console.error(
      "❌ mpv not found. Please install mpv to use audio playback.",
    );
    Deno.exit(1);
  }
  console.log("✅ mpv is available");

  // List current sinks
  console.log("\n📋 Current audio sinks:");
  await listSinks();

  // Create a new null sink for TTS output
  const sinkName = "tts-virtual-sink";
  const moduleId = await createNullSink({
    sinkName,
    description: "TTS Virtual Audio Sink",
  });

  if (!moduleId) {
    console.error("❌ Failed to create virtual audio sink");
    Deno.exit(1);
  }

  console.log("\n📋 Updated sink list:");
  await listSinks();

  // Track temporary files for cleanup
  const tempFiles: string[] = [];

  // Cleanup handler for graceful shutdown
  const cleanupHandler = async () => {
    await cleanup(moduleId, tempFiles);
    Deno.exit(0);
  };

  // Handle cleanup on exit signals
  Deno.addSignalListener("SIGINT", cleanupHandler);
  Deno.addSignalListener("SIGTERM", cleanupHandler);

  console.log(`\n✨ Virtual audio sink '${sinkName}' is ready for TTS output.`);
  console.log("💬 Enter text to convert to speech, or 'quit' to exit:");

  // Main TTS loop
  while (true) {
    try {
      const text = prompt("\n> ");

      if (
        !text || text.toLowerCase() === "quit" || text.toLowerCase() === "exit"
      ) {
        break;
      }

      if (text.trim().length === 0) {
        continue;
      }

      console.log("🗣️  Generating speech...");

      try {
        // Generate speech using edge-tts CLI
        const result = await generateSpeech({ text });

        console.log("🔊 Playing audio...");

        // Play audio through the virtual sink
        await playAudio({
          audioFile: result.filePath,
          device: sinkName,
        });

        console.log("✅ Audio playback completed\n");

        // Track temp file for cleanup
        tempFiles.push(result.filePath);
      } catch (error) {
        console.error(
          "❌ TTS Error:",
          error instanceof Error ? error.message : String(error),
        );
        console.log("");
      }
    } catch (error) {
      if (error instanceof Deno.errors.Interrupted) {
        break;
      }
      console.error(
        "❌ Input error:",
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  await cleanup(moduleId, tempFiles);
}

// Main execution
if (import.meta.main) {
  await main();
}
