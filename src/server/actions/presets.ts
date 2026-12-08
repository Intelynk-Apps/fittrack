"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { firstError, presetSchema, settingsSchema, type ActionResult } from "@/lib/validation";
import { revalidateAll } from "./shared";

export async function createPreset(formData: FormData): Promise<ActionResult> {
  const parsed = presetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  try {
    await prisma.foodPreset.create({ data: parsed.data });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, error: "Ya existe un alimento con ese nombre" };
    }
    throw e;
  }
  revalidateAll();
  return { ok: true, message: `${parsed.data.name} agregado` };
}

export async function deletePreset(id: string): Promise<ActionResult> {
  await prisma.foodPreset.deleteMany({ where: { id } });
  revalidateAll();
  return { ok: true, message: "Alimento eliminado" };
}

export async function updateSettings(formData: FormData): Promise<ActionResult> {
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  await prisma.settings.upsert({ where: { id: 1 }, update: parsed.data, create: { id: 1, ...parsed.data } });
  revalidateAll();
  return { ok: true, message: "Ajustes guardados" };
}
