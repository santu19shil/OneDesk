// Vitest setup file
// Global test configurations and utilities

import "@testing-library/jest-dom";
import "vitest/globals";

// Extend expect with matcher utilities
expect.extend({
  // Custom matcher for checking freshness status
  toHaveFreshnessStatus(received: any, expected: string) {
    const pass = received === expected;
    if (pass) {
      return { message: `expected ${received} not to be ${expected}`, pass: true };
    }
    return {
      message: `expected ${received} to be ${expected}`,
      pass: false,
    };
  },

  // Custom matcher for checking RAG citations
  toHaveGroundedAnswer(received: any, expectedSources: string[]) {
    const pass =
      received.sources && expectedSources.some((s) => received.sources.includes(s));
    if (pass) {
      return {
        message: `expected answer not to be grounded in sources ${expectedSources}`,
        pass: true,
      };
    }
    return {
      message: `expected answer to be grounded in sources ${expectedSources}`,
      pass: false,
    };
  },
});