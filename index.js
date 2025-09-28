import dynamic from 'next/dynamic'
const OfferteTool = dynamic(() => import('../components/OfferteTool'), { ssr: false })
export default function Home() {
  return <OfferteTool />
}
