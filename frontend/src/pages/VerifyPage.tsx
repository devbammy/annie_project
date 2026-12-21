import { useParams } from 'react-router'

// Public page opened from the QR code on a PDF.
// TODO: GET /api/verify/:code and show valid / revoked / unknown; optional PDF upload to compare SHA-256.
export default function VerifyPage() {
  const { code } = useParams()
  return (
    <main>
      <h1>Verify document</h1>
      <p>Verification code: {code}</p>
    </main>
  )
}
