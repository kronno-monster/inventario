import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-2xl">
              📦
            </div>
            <h1 className="text-xl font-bold text-slate-900">Inventario de Activos</h1>
            <p className="mt-1 text-sm text-slate-500">
              Ingrese sus credenciales para continuar
            </p>
          </div>

          <LoginForm />
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          Acceso demo: admin@empresa.com / admin123
        </p>
      </div>
    </main>
  );
}
