import { useMemo, useState, useRef } from 'react';
import './App.css';
import { ReadLogFile, ClearLog, SearchLog, ShowLog,  } from '../wailsjs/go/main/App';

function App() {
    const [lines, setLines] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [eof, setEof] = useState(false);
    const scrollerRef = useRef<HTMLDivElement>(null);


    const onClick = async () => {
        try {
          await ReadLogFile();
          setEof(false);
          const text = await ShowLog();

          if (text !== undefined && text !== null) setLines(text);
        } catch (e) {
          setError("Failed to read file." + e);
        }
      };

    const onClear = async () => {
        try {
          await ClearLog();
          setLines([]);
        } catch (e) {
          setError("Failed to clear log." + e);
        }
      };


    const onSearch = async (search: string) => {
        try {
          await SearchLog(search);
          setEof(false);
          const text = await ShowLog();
          setLines([]);
          if (text !== undefined && text !== null) setLines(text);
        } catch (e) {
          setError("Failed to search log." + e);
        }
      };

    const loadMore = async () => {
        const text = await ShowLog();
        if (text !== undefined && text !== null) lines.push(...text);
        if (text.length === 0) setEof(true);
    };

    const onScroll = () => {
        const el = scrollerRef.current;
        if (!el || eof) return;
        const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 40;
        if (nearBottom) loadMore();
    };


    return (
        <div id="app">
            <div className="toolbar">
                <div className="file">
                    <button className="btn" onClick={onClick}>Select File</button>
                    <button className="btn" onClick={onClear}>Clear</button>
                </div>

                <div className="input-bar">
                    <input className="input" type="text" placeholder="Search" onChange={(e) => onSearch(e.target.value)} />
                </div>

                <div className="stats">
                    {error && <span style={{ color: '#fca5a5' }}>{String(error)}</span>}
                </div>
            </div>

            <div
              ref={scrollerRef}
              onScroll={onScroll}
              style={{ height: "70vh", overflowY: "auto", fontFamily: "monospace", whiteSpace: "pre" }}
              className="border rounded p-2 results"
            >
                {lines.map((line, i) => (
                    <div key={i}>{line}</div>
                ))}
                {eof && <div className="opacity-70 py-2">EOF</div>}
            </div>
        </div>
    );
}

export default App;