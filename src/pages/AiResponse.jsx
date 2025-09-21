import React, { useContext, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { dataContext } from '../context/UserContext';
import '../App.css';

const AiResponse = () => {
    const { showResult } = useContext(dataContext);
    const [copyStatus, setCopyStatus] = useState(''); // State to track copy status

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text);
        setCopyStatus('✔️Copied!'); // Set status to "Copied!"
        setTimeout(() => {
            setCopyStatus(''); // Clear status after 2 seconds
        }, 2000);
    };
    

    return (
        <ReactMarkdown
            children={showResult}
            remarkPlugins={[remarkGfm]}
            components={{
                code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const code = String(children).replace(/\n$/, '');

                    return !inline && match ? (
                        <div className="code-block">
                            <div className="code-header">
                                <span className="language-label">{match[1]}</span>
                                <button onClick={() => handleCopy(code)} className="copy-btn">
                                    {copyStatus || 'Copy'} 
                                </button>
                            </div>
                            <SyntaxHighlighter
                                style={oneDark}
                                language={match[1]}
                                PreTag="div"
                                {...props}
                            >
                                {code}
                            </SyntaxHighlighter>
                        </div>
                    ) : (
                        <code className={className} {...props}>
                            {children}
                        </code>
                    );
                }
            }}
        />
    );
};

export default AiResponse;