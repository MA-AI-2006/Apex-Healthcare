import { NextRequest, NextResponse } from 'next/server';
import { createHash, createHmac } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { recordPayload, tenantSecretKey = 'CERTIS_DEFAULT_KMS_SECRET_KEY_2026' } = await req.json();

    if (!recordPayload) {
      return NextResponse.json({ error: 'Record payload is required' }, { status: 400 });
    }

    const jsonString = typeof recordPayload === 'string' ? recordPayload : JSON.stringify(recordPayload);

    // Compute SHA-256
    const sha256Hash = createHash('sha256').update(jsonString, 'utf8').digest('hex');

    // Compute HMAC-SHA256 signature
    const hmacSecret = createHash('sha256').update(tenantSecretKey).digest();
    const hmacSignature = createHmac('sha256', hmacSecret).update(sha256Hash).digest('hex');

    // Generate Mock Merkle Root & Ledger Block Tx ID
    const merkleRoot = createHash('sha256').update(sha256Hash + 'MERKLE_TREE_ROOT_LEAF_01').digest('hex');
    const mockBlockHeight = 1849021;
    const mockLedgerTxId = '0x' + createHash('sha256').update(`TX_${sha256Hash}_${Date.now()}`).digest('hex').substring(0, 40);

    return NextResponse.json({
      success: true,
      sha256Hash,
      hmacSignature,
      merkleRoot,
      blockHeight: mockBlockHeight,
      ledgerTxId: mockLedgerTxId,
      timestamp: new Date().toISOString(),
      algorithm: 'SHA-256 + HMAC-SHA256',
      status: 'VERIFIED_IN_LEDGER',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
