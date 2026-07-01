import {
    useEffect,
    useState,
} from 'react';

import api from '../services/api';

const ProfilePage = () => {
    const [user, setUser] =
        useState(null);

    const [isLoading, setIsLoading] =
        useState(true);

    const [error, setError] =
        useState('');

    useEffect(() => {
        let ignore = false;

        const fetchProfile =
            async () => {
                try {
                    const response =
                        await api.get(
                            '/auth/me'
                        );

                    if (!ignore) {
                        setUser(
                            response.data.user
                        );

                        localStorage.setItem(
                            'user',
                            JSON.stringify(
                                response.data
                                    .user
                            )
                        );
                    }
                } catch (error) {
                    if (!ignore) {
                        setError(
                            error.response
                                ?.data
                                ?.message ||
                            'Profile gagal diambil.'
                        );
                    }
                } finally {
                    if (!ignore) {
                        setIsLoading(false);
                    }
                }
            };

        fetchProfile();

        return () => {
            ignore = true;
        };
    }, []);

    if (isLoading) {
        return (
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-blue-700">
                Memuat profile pengguna...
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
                {error}
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-2xl">
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                <div className="bg-slate-900 px-6 py-8 text-white">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold">
                        {user?.name
                            ?.charAt(0)
                            ?.toUpperCase() ||
                            'U'}
                    </div>

                    <h1 className="mt-4 text-2xl font-bold">
                        Profile Pengguna
                    </h1>
                </div>

                <div className="divide-y divide-slate-200">
                    <div className="px-6 py-5">
                        <p className="text-sm font-medium text-slate-500">
                            Nama
                        </p>

                        <p className="mt-1 text-lg font-semibold text-slate-900">
                            {user?.name}
                        </p>
                    </div>

                    <div className="px-6 py-5">
                        <p className="text-sm font-medium text-slate-500">
                            Email
                        </p>

                        <p className="mt-1 text-lg text-slate-900">
                            {user?.email}
                        </p>
                    </div>

                    <div className="px-6 py-5">
                        <p className="text-sm font-medium text-slate-500">
                            User ID
                        </p>

                        <p className="mt-1 break-all text-sm text-slate-700">
                            {user?._id ||
                                user?.id}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;