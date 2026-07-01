import {
    useEffect,
    useRef,
    useState,
} from 'react';

import api, {
    API_BASE_URL,
} from '../services/api';

const initialForm = {
    title: '',
    author: '',
    image: null,
};

const requestBooks = async () => {
    const response =
        await api.get('/books');

    // Debug: cek bentuk response dari backend
    console.log('GET /books response.data =', response.data);
    console.log('GET /books response.data?.data =', response.data?.data);
    console.log('GET /books response.data?.data?.data =', response.data?.data?.data);

    // Adaptasi ke beberapa bentuk respons yang umum dari backend
    // 1) { data: [...] }
    if (Array.isArray(response.data?.data)) {
        return response.data.data;
    }

    // 2) { data: { data: [...] } }
    if (Array.isArray(response.data?.data?.data)) {
        return response.data.data.data;
    }

    // 3) { books: [...] }
    if (Array.isArray(response.data?.books)) {
        return response.data.books;
    }

    return [];
};

const getImageUrl = (
    imagePath
) => {
    if (!imagePath) {
        return null;
    }

    const normalizedPath =
        imagePath
            .replace(/\\/g, '/')
            .replace(/^\/+/, '');

    return `${API_BASE_URL}/${normalizedPath}`;
};

const getErrorMessage = (
    error
) => {
    return (
        error.response?.data?.message ||
        error.message ||
        'Terjadi kesalahan pada aplikasi.'
    );
};

const BooksPage = () => {
    const fileInputRef =
        useRef(null);

    const [books, setBooks] =
        useState([]);

    const [form, setForm] =
        useState(initialForm);

    const [
        editingBook,
        setEditingBook,
    ] = useState(null);

    const [
        isLoading,
        setIsLoading,
    ] = useState(true);

    const [
        isSaving,
        setIsSaving,
    ] = useState(false);

    const [error, setError] =
        useState('');

    const [success, setSuccess] =
        useState('');

    useEffect(() => {
        let ignore = false;

        const loadBooks =
            async () => {
                try {
                    const data =
                        await requestBooks();

                    if (!ignore) {
                        setBooks(data);
                    }
                } catch (error) {
                    if (!ignore) {
                        setError(
                            getErrorMessage(
                                error
                            )
                        );
                    }
                } finally {
                    if (!ignore) {
                        setIsLoading(
                            false
                        );
                    }
                }
            };

        loadBooks();

        return () => {
            ignore = true;
        };
    }, []);

const refreshBooks =
        async () => {
            const data =
                await requestBooks();

            console.log('refreshBooks() -> setBooks(', data, ')');
            setBooks(data);
        };

    const handleInputChange = (
        event
    ) => {
        const { name, value } =
            event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    };

    const handleImageChange = (
        event
    ) => {
        const selectedFile =
            event.target.files?.[0] ||
            null;

        setForm((currentForm) => ({
            ...currentForm,
            image: selectedFile,
        }));
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingBook(null);

        if (fileInputRef.current) {
            fileInputRef.current.value =
                '';
        }
    };

    const handleEdit = (book) => {
        setEditingBook(book);

        setForm({
            title: book.title,
            author: book.author,
            image: null,
        });

        setError('');
        setSuccess('');

        if (fileInputRef.current) {
            fileInputRef.current.value =
                '';
        }

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    const handleSubmit = async (
        event
    ) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (
            !form.title.trim() ||
            !form.author.trim()
        ) {
            setError(
                'Judul dan penulis wajib diisi.'
            );

            return;
        }

        const formData =
            new FormData();

        formData.append(
            'title',
            form.title.trim()
        );

        formData.append(
            'author',
            form.author.trim()
        );

        if (form.image) {
            formData.append(
                'image',
                form.image
            );
        }

        setIsSaving(true);

        try {
            if (editingBook) {
                await api.put(
                    `/books/${editingBook._id}`,
                    formData
                );

                setSuccess(
                    'Data buku berhasil diperbarui.'
                );
            } else {
                await api.post(
                    '/books',
                    formData
                );

                setSuccess(
                    'Data buku berhasil ditambahkan.'
                );
            }

            resetForm();
            await refreshBooks();
        } catch (error) {
            setError(
                getErrorMessage(error)
            );
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (
        book
    ) => {
        const isConfirmed =
            window.confirm(
                `Hapus buku "${book.title}"?`
            );

        if (!isConfirmed) {
            return;
        }

        setError('');
        setSuccess('');

        try {
            await api.delete(
                `/books/${book._id}`
            );

            if (
                editingBook?._id ===
                book._id
            ) {
                resetForm();
            }

            setSuccess(
                'Data buku berhasil dihapus.'
            );

            await refreshBooks();
        } catch (error) {
            setError(
                getErrorMessage(error)
            );
        }
    };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-slate-900">
                    Books
                </h1>

                <p className="mt-2 text-slate-500">
                    Kelola koleksi buku
                    S1TI Library.
                </p>
            </div>

            {error && (
                <div
                    role="alert"
                    className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    role="alert"
                    className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-700"
                >
                    {success}
                </div>
            )}

            <div className="mb-8 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                <div className="bg-blue-600 px-6 py-4">
                    <h2 className="text-lg font-semibold text-white">
                        {editingBook
                            ? 'Edit Buku'
                            : 'Tambah Buku'}
                    </h2>
                </div>

                <div className="p-6">
                    <form
                        onSubmit={
                            handleSubmit
                        }
                    >
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="title"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Judul Buku
                                </label>

                                <input
                                    id="title"
                                    type="text"
                                    name="title"
                                    value={
                                        form.title
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    placeholder="Masukkan judul buku"
                                    className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="author"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Penulis
                                </label>

                                <input
                                    id="author"
                                    type="text"
                                    name="author"
                                    value={
                                        form.author
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    placeholder="Masukkan nama penulis"
                                    className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="image"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Gambar
                                </label>

                                <input
                                    id="image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    ref={
                                        fileInputRef
                                    }
                                    onChange={
                                        handleImageChange
                                    }
                                    className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:border-0 file:bg-slate-100 file:px-4 file:py-2.5 file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
                                />
                            </div>
                        </div>

                        {editingBook?.image && (
                            <div className="mt-5">
                                <p className="mb-2 text-sm text-slate-500">
                                    Gambar saat ini:
                                </p>

                                <img
                                    src={getImageUrl(
                                        editingBook.image
                                    )}
                                    alt={
                                        editingBook.title
                                    }
                                    className="h-40 w-28 rounded-lg border border-slate-200 object-cover shadow-sm"
                                />
                            </div>
                        )}

                        {form.image && (
                            <p className="mt-4 text-sm font-medium text-green-600">
                                File baru:{' '}
                                {form.image.name}
                            </p>
                        )}

                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={
                                    isSaving
                                }
                                className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-blue-300"
                            >
                                {isSaving
                                    ? 'Menyimpan...'
                                    : editingBook
                                        ? 'Update Buku'
                                        : 'Simpan Buku'}
                            </button>

                            {editingBook && (
                                <button
                                    type="button"
                                    onClick={
                                        resetForm
                                    }
                                    disabled={
                                        isSaving
                                    }
                                    className="rounded-lg bg-slate-200 px-5 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-200"
                                >
                                    Batal
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                <div className="bg-slate-900 px-6 py-4">
                    <h2 className="text-lg font-semibold text-white">
                        Daftar Buku
                    </h2>
                </div>

                {isLoading ? (
                    <div className="p-8 text-center text-slate-500">
                        Memuat data buku...
                    </div>
                ) : books.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        Belum ada data buku.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Gambar
                                    </th>

                                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Judul
                                    </th>

                                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Penulis
                                    </th>

                                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Pembuat
                                    </th>

                                    <th className="px-6 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200 bg-white">
                                {books.map(
                                    (book) => (
                                        <tr
                                            key={
                                                book._id
                                            }
                                            className="transition hover:bg-slate-50"
                                        >
                                            <td className="whitespace-nowrap px-6 py-4">
                                                {book.image ? (
                                                    <img
                                                        src={getImageUrl(
                                                            book.image
                                                        )}
                                                        alt={
                                                            book.title
                                                        }
                                                        className="h-20 w-14 rounded-md border border-slate-200 object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-20 w-14 items-center justify-center rounded-md bg-slate-200 px-1 text-center text-xs text-slate-500">
                                                        No Image
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-6 py-4 font-semibold text-slate-900">
                                                {
                                                    book.title
                                                }
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {
                                                    book.author
                                                }
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {book
                                                    .user
                                                    ?.name ||
                                                    '-'}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEdit(
                                                            book
                                                        )
                                                    }
                                                    className="mr-2 rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(
                                                            book
                                                        )
                                                    }
                                                    className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                                                >
                                                    Hapus
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BooksPage;