import { z } from "zod";
import path from 'path';
import sharp from 'sharp';
import { Hono } from "hono";
import { verifyAuth } from "@hono/auth-js";
import { mkdir, writeFile } from 'fs/promises';

// import { createLogs } from "@/features/activityLogs/actions/create-logs";

import { db } from "@/db/drizzle";
import { files } from "@/db/schema/fileManager";
import { sessionMiddleware } from "@/config/session-middleware";

const app = new Hono()
  // single image upload.
  .post(
    "/singleImageUpload",
    verifyAuth(),
    sessionMiddleware,
    async (c) => {
      // const currentUserID = c.get("currentUserID");

      const fileType = "Image" as string;
      const formData = await c.req.formData();

      const file = formData.get('file') as File | null;
      const category = formData.get('category')?.toString() || '';
      const maxFileSizeRaw = formData.get('maxFileSize')?.toString();

      if (!file || !category ) {
        return c.json({ error: 'Missing required fields' }, 400);
      }

      // Validate fields with Zod
      const parsed = z
      .object({
        category: z.string().min(1),
        maxFileSize: z.string().regex(/^\d+$/).transform(Number).optional(),
      })
      .safeParse({ category, maxFileSize: maxFileSizeRaw });

      if (!parsed.success) {
        return c.json({ error: parsed.error.format() }, 400);
      }

      try {
        const maxFileSizeMB = parsed.data.maxFileSize ?? 8; // fallback to 8MB
        const maxBytes = maxFileSizeMB * 1024 * 1024;

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        if (buffer.length > maxBytes) {
          return c.json({ error: `File exceeds the ${maxFileSizeMB}MB limit.` }, 400);
        }

        const ext = path.extname(file.name).toLowerCase();
        const baseName = path.basename(file.name, ext);
        const safeFileName = `${Date.now()}-${baseName.replace(/\s+/g, '_')}${ext}`;
        const uploadDir = path.join(process.cwd(), 'uploads', category);

        await mkdir(uploadDir, { recursive: true });

        // Compress and resize using sharp
        const compressed = await sharp(buffer)
          .rotate()
          .resize({ width: 800 }) // Optional resize
          .jpeg({ quality: 70 })  // Compression
          .toBuffer();
    
        const finalPath = path.join(uploadDir, safeFileName);
        await writeFile(finalPath, compressed);
        const url = `/api/uploads/${category}/${safeFileName}`;

        // save the uploaded files to the db.
        await db
          .insert(files)
          .values({
            fileName: file.name,
            fileUrl: url,
            fileType: fileType,
            category: category,
          })
        
        // NOTE: uncomment if you want to log every upload.
        // await createLogs({
        //   userId: currentUserID,
        //   description: `Succesfully uploaded an ${fileType} under ${category} category.`,
        // });
          
        return c.json({ success: true, url }, 200);
      }
      catch (err) {
        console.error('Image processing failed:', err);
        return c.json({ error: 'Image processing failed' }, 400);
      }
    }
  )

export default app;