import { expect, test } from "@playwright/test";

test("lista somente concursos com ofertas disponíveis", async ({ page }) => {
  await page.goto("/concursos/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Concursos disponíveis" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Tribunal/ })).toHaveAttribute(
    "href",
    "/concursos/tribunal/",
  );
  await expect(page.getByText("Prefeitura")).toHaveCount(0);
});

test("mostra estado vazio útil e mantém leitura nas larguras planejadas", async ({
  page,
}) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/concursos/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false);
  }

  await page.goto("/testes/catalogo-vazio/");
  await expect(
    page.getByText("Nenhum concurso disponível agora"),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Voltar ao início" }),
  ).toHaveAttribute("href", "/");
});
