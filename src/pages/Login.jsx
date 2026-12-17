import { useAuth0 } from "@auth0/auth0-react";

const Login = () => {
  const { loginWithRedirect } = useAuth0();

  return (
    <div className="h-screen flex items-center justify-center grove px-4">
      <div className="w-full max-w-md paper sign-in p-8">
        
        <div className="text-center mb-8">
          <h1 className="brand text-3xl">
            <span className="accent">&lt;</span>
            Pass
            <span className="accent">OP/&gt;</span>
          </h1>

          <p className="muted text-sm mt-2">Secure Password Manager</p>
        </div>

        {/* Login Button */}
        <button
          onClick={() => loginWithRedirect()}
          className="w-full flex items-center justify-center gap-3
                 px-6 py-3 primary"
        >
          
          <img
            src="/icons/OIP.jpg"
            alt="Google"
            className="w-5 h-5 bg-white rounded-full p-0.5"
          />
          Sign in with Google
        </button>

        {/* Footer */}
        <p className="text-center text-xs muted mt-6">
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
};

export default Login;
