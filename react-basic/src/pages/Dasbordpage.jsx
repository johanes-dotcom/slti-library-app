const DashboardPage = () => {
    let user;

    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        user = {};
    }

    return (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200 sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl">
                👋
            </div>

            <h1 className="mt-6 text-3xl font-bold text-slate-900">
                Selamat Datang, {user.name || "Pengguna"}!
            </h1>

            <p className="mt-3 text-lg text-slate-500">
                Anda telah masuk ke aplikasi S1TI Library.
            </p>
        </div>
    );
};

export default DashboardPage;