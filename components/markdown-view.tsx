import ReactMarkdown from "react-markdown";

// raw HTML은 렌더링하지 않는다(rehype-raw를 쓰지 않음).
export function MarkdownView({ children }: { children: string }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        components={{
          a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
