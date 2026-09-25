import { expect, test } from "@playwright/test";

test("apresenta a marca, a jornada de compra e o acesso ao catálogo", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Materiais claros para estudar com direção",
    }),
  ).toBeVisible();
  await expect(page.getByText("pagamento e acesso pela Hotmart")).toBeVisible();
  await expect(
    page.getByText("Respondemos em até cinco dias úteis.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Ver concursos disponíveis" }),
  ).toHaveAttribute("href", "/concursos/");
});

test("mantém leitura e navegação por teclado nas larguras planejadas", async ({
  page,
}) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
    await expect(page.getByRole("main")).toBeVisible();
  }

  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "AprovaBase — página inicial" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Início" })).toBeFocused();
});
