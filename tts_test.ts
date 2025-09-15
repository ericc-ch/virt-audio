import { assertEquals, assertExists, assertRejects } from "@std/assert";
import { generateSpeech, saveAudioToFile } from "./tts.ts";
import { checkMpvAvailable } from "./audio.ts";

// Mock Deno.Command for testing
const originalCommand = Deno.Command;

interface MockCommandOptions {
  args?: string[];
  stdout?: string;
  stderr?: string;
}

function mockDenoCommand(
  mockOutputs: { [key: string]: { success: boolean; stderr?: Uint8Array } },
) {
  Deno.Command = class MockCommand {
    program: string;
    args: string[];

    constructor(program: string, options: MockCommandOptions) {
      this.program = program;
      this.args = options.args || [];
    }

    output() {
      const key = `${this.program} ${this.args.join(" ")}`;
      const mockOutput = mockOutputs[key] || mockOutputs[this.program] ||
        { success: true };
      return Promise.resolve({
        success: mockOutput.success,
        stderr: mockOutput.stderr || new Uint8Array(),
      });
    }
  } as unknown as typeof Deno.Command;
}

function restoreDenoCommand() {
  Deno.Command = originalCommand;
}

Deno.test("TTS - generateSpeech with CLI available", async () => {
  mockDenoCommand({
    "edge-tts": { success: true },
  });

  // Mock temp directory creation
  const originalMakeTempDir = Deno.makeTempDir;
  const originalStat = Deno.stat;

  Deno.makeTempDir = () => Promise.resolve("/tmp/mock_temp_dir");
  Deno.stat = () => Promise.resolve({ isFile: true } as Deno.FileInfo);

  try {
    const result = await generateSpeech({
      text: "Hello, this is a test",
    });

    assertExists(result.filePath);
    assertEquals(result.filePath, "/tmp/mock_temp_dir/speech.mp3");
  } finally {
    restoreDenoCommand();
    Deno.makeTempDir = originalMakeTempDir;
    Deno.stat = originalStat;
  }
});

Deno.test("TTS - generateSpeech with custom voice and parameters", async () => {
  mockDenoCommand({
    "edge-tts": { success: true },
  });

  const originalMakeTempDir = Deno.makeTempDir;
  const originalStat = Deno.stat;

  Deno.makeTempDir = () => Promise.resolve("/tmp/mock_temp_dir");
  Deno.stat = () => Promise.resolve({ isFile: true } as Deno.FileInfo);

  try {
    const result = await generateSpeech({
      text: "Testing custom voice",
      voice: "en-US-JennyNeural",
      rate: "-50%",
      pitch: "50Hz",
      volume: "+20%",
    });

    assertExists(result.filePath);
    assertEquals(result.filePath, "/tmp/mock_temp_dir/speech.mp3");
  } finally {
    restoreDenoCommand();
    Deno.makeTempDir = originalMakeTempDir;
    Deno.stat = originalStat;
  }
});

Deno.test("TTS - generateSpeech throws when command fails", async () => {
  mockDenoCommand({
    "edge-tts --help": { success: true },
    "edge-tts": {
      success: false,
      stderr: new TextEncoder().encode("Command failed"),
    },
  });

  const originalMakeTempDir = Deno.makeTempDir;
  Deno.makeTempDir = () => Promise.resolve("/tmp/mock_temp_dir");

  try {
    await assertRejects(
      () => generateSpeech({ text: "Hello" }),
      Error,
      "edge-tts failed: Command failed",
    );
  } finally {
    restoreDenoCommand();
    Deno.makeTempDir = originalMakeTempDir;
  }
});

Deno.test("TTS - saveAudioToFile copies file correctly", async () => {
  const sourcePath = "/tmp/test_source.mp3";
  const targetPath = "/tmp/test_target.mp3";

  // Mock file operations
  const originalCopyFile = Deno.copyFile;
  let copyFileCalled = false;
  let copiedFrom = "";
  let copiedTo = "";

  Deno.copyFile = (source: string | URL, dest: string | URL) => {
    copyFileCalled = true;
    copiedFrom = String(source);
    copiedTo = String(dest);
    return Promise.resolve();
  };

  try {
    await saveAudioToFile(sourcePath, targetPath);

    assertEquals(copyFileCalled, true);
    assertEquals(copiedFrom, sourcePath);
    assertEquals(copiedTo, targetPath);
  } finally {
    Deno.copyFile = originalCopyFile;
  }
});

Deno.test("Audio - checkMpvAvailable returns boolean", async () => {
  const isAvailable = await checkMpvAvailable();
  assertEquals(typeof isAvailable, "boolean");
});

Deno.test("TTS - generateSpeech handles empty text", async () => {
  mockDenoCommand({
    "edge-tts": { success: true },
  });

  const originalMakeTempDir = Deno.makeTempDir;
  const originalStat = Deno.stat;

  Deno.makeTempDir = () => Promise.resolve("/tmp/mock_temp_dir");
  Deno.stat = () => Promise.resolve({ isFile: true } as Deno.FileInfo);

  try {
    // The CLI should handle empty text - we test that our wrapper passes it through
    const result = await generateSpeech({
      text: "",
    });

    assertExists(result.filePath);
  } finally {
    restoreDenoCommand();
    Deno.makeTempDir = originalMakeTempDir;
    Deno.stat = originalStat;
  }
});
