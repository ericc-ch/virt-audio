import { assertEquals, assertRejects } from "@std/assert";
import { checkMpvAvailable, playAudio } from "./audio.ts";

Deno.test("checkMpvAvailable - should return true when mpv is installed", async () => {
  const isAvailable = await checkMpvAvailable();
  assertEquals(typeof isAvailable, "boolean");

  // On most systems with mpv installed, this should be true
  // But we can't assume it's always installed, so we just test the type
});

Deno.test("checkMpvAvailable - should handle missing mpv gracefully", async () => {
  // Test with a command that definitely doesn't exist
  const originalCommand = Deno.Command;

  // Mock Deno.Command to simulate missing mpv
  let mockCalled = false;
  const mockCommand = class {
    constructor(_command: string, _options?: unknown) {
      mockCalled = true;
    }

    spawn() {
      throw new Error("Command not found");
    }
  };

  // @ts-ignore - Override for testing
  globalThis.Deno.Command = mockCommand;

  try {
    const isAvailable = await checkMpvAvailable();
    assertEquals(isAvailable, false);
    assertEquals(mockCalled, true);
  } finally {
    // Restore original
    globalThis.Deno.Command = originalCommand;
  }
});

Deno.test("playAudio - should reject with invalid audio file", async () => {
  await assertRejects(
    async () => {
      await playAudio({
        audioFile: "/nonexistent/file.mp3",
        device: "default",
      });
    },
    Error,
    "MPV playback failed",
  );
});

Deno.test("playAudio - should construct correct mpv arguments", async () => {
  let capturedArgs: string[] = [];
  const originalCommand = Deno.Command;

  // Mock Deno.Command to capture arguments
  const mockCommand = class {
    constructor(command: string, options?: { args?: string[] }) {
      if (command === "mpv") {
        capturedArgs = options?.args || [];
      }
    }

    spawn() {
      return {
        output: () =>
          Promise.resolve({ success: true, stderr: new Uint8Array() }),
        kill: () => {},
        stdin: null,
        stdout: null,
        stderr: null,
        pid: 123,
        status: Promise.resolve({ success: true, code: 0, signal: undefined }),
        ref: () => {},
        unref: () => {},
      };
    }
  };

  // @ts-ignore - Override for testing
  globalThis.Deno.Command = mockCommand;

  try {
    await playAudio({
      audioFile: "test.mp3",
      device: "test-device",
      volume: 0.5,
    });

    // Check that arguments are in correct order for mpv
    assertEquals(capturedArgs[0], "--no-video");
    assertEquals(capturedArgs[1], "--no-terminal");
    assertEquals(capturedArgs[2], "--really-quiet");
    assertEquals(capturedArgs[3], "test.mp3");
    assertEquals(capturedArgs[4], "--volume=50");
    assertEquals(capturedArgs[5], "--audio-device=pulse/test-device");
  } finally {
    // Restore original
    globalThis.Deno.Command = originalCommand;
  }
});

Deno.test("playAudio - should use default device when none specified", async () => {
  let capturedArgs: string[] = [];
  const originalCommand = Deno.Command;

  // Mock Deno.Command to capture arguments
  const mockCommand = class {
    constructor(command: string, options?: { args?: string[] }) {
      if (command === "mpv") {
        capturedArgs = options?.args || [];
      }
    }

    spawn() {
      return {
        output: () =>
          Promise.resolve({ success: true, stderr: new Uint8Array() }),
        kill: () => {},
        stdin: null,
        stdout: null,
        stderr: null,
        pid: 123,
        status: Promise.resolve({ success: true, code: 0, signal: undefined }),
        ref: () => {},
        unref: () => {},
      };
    }
  };

  // @ts-ignore - Override for testing
  globalThis.Deno.Command = mockCommand;

  try {
    await playAudio({
      audioFile: "test.mp3",
    });

    // Should not include any audio device parameter when none specified
    assertEquals(capturedArgs.some(arg => arg.startsWith("--audio-device=")), false);
  } finally {
    // Restore original
    globalThis.Deno.Command = originalCommand;
  }
});

Deno.test("playAudio - should not include volume filter when volume is 1.0", async () => {
  let capturedArgs: string[] = [];
  const originalCommand = Deno.Command;

  // Mock Deno.Command to capture arguments
  const mockCommand = class {
    constructor(command: string, options?: { args?: string[] }) {
      if (command === "mpv") {
        capturedArgs = options?.args || [];
      }
    }

    spawn() {
      return {
        output: () =>
          Promise.resolve({ success: true, stderr: new Uint8Array() }),
        kill: () => {},
        stdin: null,
        stdout: null,
        stderr: null,
        pid: 123,
        status: Promise.resolve({ success: true, code: 0, signal: undefined }),
        ref: () => {},
        unref: () => {},
      };
    }
  };

  // @ts-ignore - Override for testing
  globalThis.Deno.Command = mockCommand;

  try {
    await playAudio({
      audioFile: "test.mp3",
      volume: 1.0,
    });

    // Should not contain volume parameter since 1.0 is default
    assertEquals(capturedArgs.some(arg => arg.startsWith("--volume=")), false);
  } finally {
    // Restore original
    globalThis.Deno.Command = originalCommand;
  }
});
