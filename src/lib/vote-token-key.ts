import { generateVoteTokenKey } from '@/lib/crypto';
import { decryptField, encryptField } from '@/lib/encryption';
import { prisma } from '@/lib/prisma';

function safeDecryptVoteTokenKey(value: string): string | null {
  try {
    return decryptField(value);
  } catch {
    return null;
  }
}

export async function resolveVoteTokenKey(election: {
  id: string;
  vote_token_key: string;
}): Promise<string> {
  const existing = election.vote_token_key
    ? safeDecryptVoteTokenKey(election.vote_token_key)
    : null;
  if (existing) return existing;

  const voteTokenKey = generateVoteTokenKey();
  await prisma.election.update({
    where: { id: election.id },
    data: { vote_token_key: encryptField(voteTokenKey) },
  });
  return voteTokenKey;
}
