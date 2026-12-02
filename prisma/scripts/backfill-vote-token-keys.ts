import 'dotenv/config';

import { generateVoteTokenKey } from '@/lib/crypto';
import { encryptField } from '@/lib/encryption';
import { prisma } from '@/lib/prisma';

async function main() {
  const elections = await prisma.election.findMany({
    where: { vote_token_key: '' },
    select: { id: true },
  });

  for (const e of elections) {
    await prisma.election.update({
      where: { id: e.id },
      data: { vote_token_key: encryptField(generateVoteTokenKey()) },
    });
  }

  console.log(`[backfill] total=${elections.length} issued_keys=${elections.length}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
