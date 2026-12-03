import { describe, expect, it } from "vitest";
import { translateAccountMessage } from "./accountMessages";
import { translate } from "./translate";

const chinese = (key: string, values?: Record<string, unknown>) => translate("zh-CN", key, values);
const english = (key: string, values?: Record<string, unknown>) => translate("en", key, values);

describe("account message localization", () => {
  it("localizes validation summaries without changing validation identifiers", () => {
    const original = "Complete slug and display name to publish.";
    expect(translateAccountMessage(original, chinese)).toBe("请完成短标识、显示名称后发布。");
    expect(translateAccountMessage(original, english)).toBe(original);
    expect(original).toBe("Complete slug and display name to publish.");
  });

  it("keeps filenames and handles intact in validation messages", () => {
    expect(
      translateAccountMessage("Each file must be 10MB or smaller: README.md, data.csv", chinese),
    ).toBe("每个文件不得超过 10 MB：README.md, data.csv");
    expect(
      translateAccountMessage(
        "Confirm the ownership move from @alice to @example-org to publish.",
        chinese,
      ),
    ).toBe("请确认将所有权从 @alice 转移至 @example-org 后发布。");
  });

  it("keeps unknown backend diagnostics verbatim", () => {
    expect(translateAccountMessage("Unknown upstream failure abc-123", chinese)).toBe(
      "Unknown upstream failure abc-123",
    );
  });
});
