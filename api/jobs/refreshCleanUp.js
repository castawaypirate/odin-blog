import { prisma } from "../lib/prisma.js";

export async function refreshCleanUp() {
  try {
    const tokens = await prisma.refreshToken.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  } catch (err) {
    throw err;
  }
}
