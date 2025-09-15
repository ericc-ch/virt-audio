/**
 * PulseAudio Control (pactl) utilities
 * Provides functions to manage PulseAudio sinks and modules
 */

export interface NullSinkOptions {
  sinkName?: string;
  description?: string;
}

export async function createNullSink(
  options: NullSinkOptions = {},
): Promise<number | null> {
  const {
    sinkName = "virtual-audio-sink",
    description = "Virtual Audio Sink",
  } = options;

  try {
    // Create a null sink using pactl load-module
    const command = new Deno.Command("pactl", {
      args: [
        "load-module",
        "module-null-sink",
        `sink_name=${sinkName}`,
        `sink_properties=device.description="${description}"`,
      ],
      stdout: "piped",
      stderr: "piped",
    });

    const { code, stdout, stderr } = await command.output();

    if (code === 0) {
      const moduleId = new TextDecoder().decode(stdout).trim();
      console.log(
        `✅ Created null sink '${sinkName}' with module ID: ${moduleId}`,
      );
      return parseInt(moduleId);
    } else {
      const error = new TextDecoder().decode(stderr);
      console.error(`❌ Failed to create null sink: ${error}`);
      return null;
    }
  } catch (error) {
    console.error(`❌ Error creating null sink: ${error}`);
    return null;
  }
}

export async function removeNullSink(moduleId: number): Promise<boolean> {
  try {
    const command = new Deno.Command("pactl", {
      args: ["unload-module", moduleId.toString()],
      stdout: "piped",
      stderr: "piped",
    });

    const { code, stderr } = await command.output();

    if (code === 0) {
      console.log(`✅ Removed null sink module ${moduleId}`);
      return true;
    } else {
      const error = new TextDecoder().decode(stderr);
      console.error(`❌ Failed to remove null sink: ${error}`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Error removing null sink: ${error}`);
    return false;
  }
}

export async function listSinks(): Promise<void> {
  try {
    const command = new Deno.Command("pactl", {
      args: ["list", "short", "sinks"],
      stdout: "piped",
      stderr: "piped",
    });

    const { code, stdout, stderr } = await command.output();

    if (code === 0) {
      const output = new TextDecoder().decode(stdout);
      console.log("📋 Available sinks:");
      console.log(output);
    } else {
      const error = new TextDecoder().decode(stderr);
      console.error(`❌ Failed to list sinks: ${error}`);
    }
  } catch (error) {
    console.error(`❌ Error listing sinks: ${error}`);
  }
}
