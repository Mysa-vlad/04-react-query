import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Toaster, toast } from 'react-hot-toast';
import type { Movie } from '../../types/movie';
import type { FetchMoviesResponse } from '../../services/movieService';
import fetchMovies from '../../services/movieService';
import SearchBar from '../SearchBar/SearchBar';
import MovieGrid from '../MovieGrid/MovieGrid';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import MovieModal from '../MovieModal/MovieModal';
import css from './App.module.css';
import ReactPaginate from 'react-paginate';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Paginate = (ReactPaginate as any).default || ReactPaginate;
const App = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError } = useQuery<FetchMoviesResponse, Error>({
    queryKey: ['movies', searchQuery, page] as const,
    queryFn: (): Promise<FetchMoviesResponse> => fetchMovies(searchQuery, page),
    enabled: Boolean(searchQuery),
    retry: 1,
    staleTime: 1000 * 60 * 5,
    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (data && data.results.length === 0) {
      toast('No movies found for your request.', { icon: '🍿' });
    }
  }, [data]);

  useEffect(() => {
    if (isError) {
      toast.error('Unable to load movies. Please try again later.');
    }
  }, [isError]);

  const handleSearch = (query: string) => {
    setSelectedMovie(null);
    setPage(1);
    setSearchQuery(query);
  };

  const handleSelectMovie = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleCloseModal = () => {
    setSelectedMovie(null);
  };

  const handlePageChange = ({ selected }: { selected: number }) => {
    setPage(selected + 1);
  };

  const movies = data?.results ?? [];
  const totalPages = data?.total_pages ?? 0;

  return (
    <div className={css.container}>
      <SearchBar onSubmit={handleSearch} />

      {totalPages > 1 && (
        <Paginate
          breakLabel="..."
          nextLabel="→"
          onPageChange={handlePageChange}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          pageCount={totalPages}
          previousLabel="←"
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
        />
      )}

      {isError && <ErrorMessage />}
      {isLoading && <Loader />}

      {!isLoading && !isError && movies.length > 0 && (
        <MovieGrid movies={movies} onSelect={handleSelectMovie} />
      )}

      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={handleCloseModal} />
      )}

      <Toaster position="top-right" reverseOrder={false} />
    </div>
  );
};

export default App;
