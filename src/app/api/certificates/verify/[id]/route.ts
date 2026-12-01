import { NextRequest, NextResponse } from 'next/server';
import { dbStore } from '@/lib/db-store';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const certificateId = params.id;
  if (!certificateId) {
    return NextResponse.json({ error: 'Certificate ID required' }, { status: 400 });
  }

  const certificate = await dbStore.getCertificateById(certificateId);
  if (!certificate) {
    return NextResponse.json({
      verified: false,
      message: 'Certificate not found or invalid certificate ID.',
    }, { status: 404 });
  }

  return NextResponse.json({
    verified: true,
    certificate: {
      certificateId: certificate.certificateId,
      learnerName: certificate.learnerName,
      certificateTitle: certificate.certificateTitle,
      mode: certificate.mode,
      score: certificate.score,
      grade: certificate.grade,
      issueDate: certificate.issueDate,
      verificationCode: certificate.verificationCode,
      skillsCertified: certificate.skillsCertified,
      issuer: 'SYLLAVUE English Communication Certification Board',
    },
  });
}
