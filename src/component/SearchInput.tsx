import { useNavigate } from "react-router-dom";
import { useState } from "react";

type SearchInputProps = {
    placeholder?: string
}

const SearchIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="shrink-0 text-[var(--pk-ink-3)]" aria-hidden="true">
        <circle cx="8.9" cy="8.9" r="5.4" />
        <path d="M12.9 12.9L17 17" />
    </svg>
)

export default function SearchInput(props: SearchInputProps) {
    const navigate = useNavigate()
    const [searchInputVal, setSearchInputVal] = useState('')

    const submit = (e?: React.FormEvent) => {
        e?.preventDefault()
        const query = searchInputVal.trim()
        if (query.length === 0) {
            return
        }
        navigate('/search?q=' + encodeURIComponent(query))
    }

    return (
        <form className="pk-searchbar" onSubmit={submit} role="search">
            <SearchIcon />
            <input
                type="search"
                aria-label="Search podcasts"
                placeholder={props.placeholder}
                value={searchInputVal}
                onChange={(e) => setSearchInputVal(e.target.value)}
            />
            <button type="submit" className="pk-pill">Search</button>
        </form>
    )
}
