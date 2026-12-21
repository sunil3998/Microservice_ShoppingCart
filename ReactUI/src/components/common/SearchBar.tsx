import { memo, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { useDebounce } from '@/core/hooks/useDebounce';

export interface SearchBarProps {
  readonly initialValue?: string;
  readonly onSearch?: (query: string) => void;
  readonly onSubmitSearch?: (query: string) => void;
  readonly placeholder?: string;
}

export const SearchBar = memo(function SearchBar({
  initialValue = '',
  onSearch,
  onSubmitSearch,
  placeholder = 'Search for products, brands and more',
}: SearchBarProps) {
  const [query, setQuery] = useState<string>(initialValue);
  const [prevInitialValue, setPrevInitialValue] = useState<string>(initialValue);
  const debouncedQuery = useDebounce<string>(query, 300);

  if (initialValue !== prevInitialValue) {
    setPrevInitialValue(initialValue);
    setQuery(initialValue);
  }

  useEffect(() => {
    if (onSearch) {
      onSearch(debouncedQuery);
    }
  }, [debouncedQuery, onSearch]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (onSubmitSearch) {
      onSubmitSearch(query);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  return (
    <Form onSubmit={handleSubmit} className="w-100" role="search">
      <InputGroup>
        <Form.Control
          type="search"
          value={query}
          onChange={handleChange}
          placeholder={placeholder}
          aria-label={placeholder}
          className="border-0 shadow-none"
        />
        <Button type="submit" variant="light" aria-label="Submit search" className="text-primary">
          <i className="bi bi-search" aria-hidden="true" />
        </Button>
      </InputGroup>
    </Form>
  );
});
