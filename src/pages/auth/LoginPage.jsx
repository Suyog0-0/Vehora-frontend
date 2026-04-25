import LoginForm from './LoginForm';

const LoginPage = () => (
  <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center p-6">
    <div className="w-full max-w-[440px]">

      {/* Brand */}
      <div className="flex flex-col items-center mb-10">
        <div className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-600/30">
          <span className="material-symbols-outlined text-white text-4xl">build</span>
        </div>
        <h1 className="text-4xl font-black text-[#0b1c30] tracking-tight">Vehora</h1>
        <p className="text-sm text-slate-400 mt-1">Logistics Pro Login</p>
      </div>

      <LoginForm />

    </div>
  </div>
);

export default LoginPage;