import { Hono } from "hono";
import { readFile } from "fs/promises";
import { join } from "path";

const app = new Hono()
  .get(
    "/uploads/*",
    async (c) => {
      const pathParam = c.req.path.slice("/api/uploads/".length);
      const filePath = join(process.cwd(), "uploads", pathParam);

      try {
        const file = await readFile(filePath);
        const ext = filePath.split(".").pop() || "jpeg";

        return new Response(file, {
          status: 200,
          headers: {
            "Content-Type": `image/${ext}`,
          },
        });
      }
      catch {
        console.error("Image not found:", filePath);
        return c.json({ error: "Not Found" }, 404);
      }
    }
  );

export default app;
