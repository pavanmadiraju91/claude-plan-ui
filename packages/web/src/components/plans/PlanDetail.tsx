import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface PlanDetailProps {
  content: string
}

export function PlanDetail({ content }: PlanDetailProps) {
  return (
    <div className="win-content" style={{ height: '100%' }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
