import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Button from '../components/Button'

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-5 pt-24 text-center">
      <p className="text-8xl font-black tracking-tight text-coral">404</p>
      <h1 className="mt-4 text-3xl font-black tracking-tight">This nook doesn't exist</h1>
      <p className="mt-2 text-ink/60">The page wandered off. Let's get you back to the furniture.</p>
      <Link to="/" className="mt-8">
        <Button><ArrowLeft size={16} /> Back home</Button>
      </Link>
    </div>
  )
}
