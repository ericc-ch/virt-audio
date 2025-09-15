export interface TTSOptions {
  text: string;
  voice?: string;
  rate?: string;
  pitch?: string;
  volume?: string;
}

export interface TTSResult {
  filePath: string;
}

/**
 * Generate speech from text using Microsoft Edge TTS CLI
 */
export async function generateSpeech(options: TTSOptions): Promise<TTSResult> {
  const tempDir = await Deno.makeTempDir({ prefix: "edge_tts_" });
  const outputPath = `${tempDir}/speech.mp3`;

  const args = [
    "--text",
    options.text,
    "--write-media",
    outputPath,
  ];

  if (options.voice) {
    args.push("--voice", options.voice);
  }

  if (options.rate) {
    args.push("--rate", options.rate);
  }

  if (options.pitch) {
    args.push("--pitch", options.pitch);
  }

  if (options.volume) {
    args.push("--volume", options.volume);
  }

  const command = new Deno.Command("edge-tts", {
    args,
    stdout: "piped",
    stderr: "piped",
  });

  const { success, stderr } = await command.output();

  if (!success) {
    const errorText = new TextDecoder().decode(stderr);
    throw new Error(`edge-tts failed: ${errorText}`);
  }

  try {
    await Deno.stat(outputPath);
  } catch {
    throw new Error(`Failed to generate audio file at ${outputPath}`);
  }

  return { filePath: outputPath };
}

/**
 * Save audio file to a specific location
 */
export async function saveAudioToFile(
  sourcePath: string,
  targetPath: string,
): Promise<void> {
  await Deno.copyFile(sourcePath, targetPath);
}
