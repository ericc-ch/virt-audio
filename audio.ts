/**
 * Audio playback utilities using mpv
 */

export interface PlaybackOptions {
  audioFile: string;
  device?: string;
  volume?: number;
}

/**
 * Play audio file through specified audio device using mpv
 */
export async function playAudio(options: PlaybackOptions): Promise<void> {
  const { audioFile, device, volume = 1.0 } = options;

  const mpvArgs = [
    "--no-video",
    "--no-terminal",
    "--really-quiet",
    audioFile,
  ];

  // Set volume if specified (mpv volume is 0-100, convert from 0.0-1.0)
  if (volume !== 1.0) {
    const mpvVolume = Math.round(volume * 100);
    mpvArgs.push(`--volume=${mpvVolume}`);
  }

  // Set audio output device if specified
  if (device) {
    mpvArgs.push(`--audio-device=pulse/${device}`);
  }

  const command = new Deno.Command("mpv", {
    args: mpvArgs,
    stderr: "piped",
    stdout: "piped",
  });

  const child = command.spawn();

  try {
    const result = await child.output();

    if (!result.success) {
      const errorOutput = new TextDecoder().decode(result.stderr);
      throw new Error(`MPV playback failed: ${errorOutput}`);
    }
  } finally {
    // Ensure child process is cleaned up
    try {
      child.kill("SIGTERM");
    } catch {
      // Process may have already exited
    }
  }
}

/**
 * Check if mpv is available
 */
export async function checkMpvAvailable(): Promise<boolean> {
  try {
    const command = new Deno.Command("mpv", {
      args: ["--version"],
      stderr: "piped",
      stdout: "piped",
    });

    const child = command.spawn();
    const result = await child.output();

    return result.success;
  } catch {
    return false;
  }
}
