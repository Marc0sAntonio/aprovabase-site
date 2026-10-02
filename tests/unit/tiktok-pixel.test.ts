import { describe, expect, it } from "vitest";
import componentSource from "../../src/components/TikTokPixel.astro?raw";

const script = componentSource.match(
  /<script is:inline>([\s\S]*?)<\/script>/,
)![1];

function execute(hostname: string) {
  const inserted: Array<Record<string, unknown>> = [];
  const window: Record<string, any> = { location: { hostname } };
  const document = {
    createElement: () => ({}),
    getElementsByTagName: () => [
      {
        parentNode: {
          insertBefore: (element: Record<string, unknown>) =>
            inserted.push(element),
        },
      },
    ],
  };
  new Function("window", "document", script)(window, document);
  return { window, inserted };
}

describe("TikTok base pixel", () => {
  it("loads the correct SDK asynchronously and queues exactly one page view", () => {
    const { window, inserted } = execute("aprovabase.pages.dev");
    expect(inserted).toHaveLength(1);
    expect(inserted[0]).toMatchObject({
      async: true,
      src: "https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=DAVQCJ3C77U5PB60JTJG&lib=ttq",
    });
    expect(Array.from(window.ttq)).toEqual([["page"]]);
  });

  it.each(["localhost", "127.0.0.1", "preview.aprovabase.pages.dev"])(
    "does not send local or preview traffic from %s",
    (hostname) => {
      const { window, inserted } = execute(hostname);
      expect(inserted).toHaveLength(0);
      expect(window.ttq).toBeUndefined();
    },
  );
});
