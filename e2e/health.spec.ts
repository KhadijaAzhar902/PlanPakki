import { expect, test } from "./app";

test("the health check answers", async ({ request }) => {
  const response = await request.get("/health");
  expect(response.status()).toBe(200);
  expect(await response.text()).toBe("ok");
});
