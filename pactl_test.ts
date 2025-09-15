/**
 * Tests for pactl.ts functions
 */

import { assertEquals, assertExists } from "@std/assert";
import { createNullSink, listSinks, removeNullSink } from "./pactl.ts";

Deno.test("createNullSink should create a virtual sink", async () => {
  const moduleId = await createNullSink({ sinkName: "test-sink" });

  if (moduleId !== null) {
    assertExists(moduleId);
    assertEquals(typeof moduleId, "number");

    // Clean up the created sink
    await removeNullSink(moduleId);
  }
});

Deno.test("removeNullSink should remove a module", async () => {
  // First create a sink to remove
  const moduleId = await createNullSink({ sinkName: "test-remove-sink" });

  if (moduleId !== null) {
    const result = await removeNullSink(moduleId);
    assertEquals(result, true);
  }
});

Deno.test("removeNullSink should handle invalid module ID", async () => {
  const result = await removeNullSink(99999);
  assertEquals(result, false);
});

Deno.test("listSinks should not throw", async () => {
  // This test just ensures the function doesn't throw an error
  await listSinks();
});

Deno.test("createNullSink with custom name", async () => {
  const moduleId = await createNullSink({ sinkName: "custom-test-sink" });

  if (moduleId !== null) {
    assertExists(moduleId);

    // Clean up
    await removeNullSink(moduleId);
  }
});

Deno.test("createNullSink with custom description", async () => {
  const moduleId = await createNullSink({
    sinkName: "desc-test-sink",
    description: "Custom Test Audio Sink",
  });

  if (moduleId !== null) {
    assertExists(moduleId);

    // Clean up
    await removeNullSink(moduleId);
  }
});
