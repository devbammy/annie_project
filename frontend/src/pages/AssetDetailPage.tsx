import { useParams } from 'react-router'

// TODO: asset details, storage devices, erasure results and chain-of-custody timeline (with chain-valid badge).
export default function AssetDetailPage() {
  const { id } = useParams()
  return <h1>Asset {id}</h1>
}
