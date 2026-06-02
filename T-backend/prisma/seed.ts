import { PrismaClient } from "@prisma/client";

async function main() {
  console.log("Database seed is disabled or cleared as requested.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
