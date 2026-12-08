import React, { useEffect, useState } from "react";
import restaurant from "../assets/images/restaurant-img.jpg";
import logo from "../assets/images/logo.png";
import Register from "../components/auth/Register";
import Login from "../components/auth/Login";

const Auth = () => {
  const [isRegister, setIsRegister] = useState(false);

  useEffect(() => {
    document.title = "POS | Auth";
  }, []);

  return (
    <div className="flex min-h-screen w-full">
      {/* Left section: hidden on small screens */}
      <div className="relative hidden md:block md:w-1/2">
        {/* Decorative background image */}
        <img
          src={restaurant}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/80" />

        {/* Quote */}
        <blockquote className="absolute bottom-20 px-8 text-2xl italic text-white">
          “Serve customers the best food with prompt and friendly service in a
          welcoming atmosphere, and they’ll keep coming back.”
          <footer className="mt-4 text-yellow-400 not-italic">
            – Founder of Restro
          </footer>
        </blockquote>
      </div>

      {/* Right section */}
      <div className="w-full bg-[#1a1a1a] p-6 md:w-1/2 md:p-10">
        <div className="flex flex-col items-center gap-2">
          <img
            src={logo}
            alt="Restro logo"
            className="h-14 w-14 rounded-full border-2 p-1"
          />
          <span className="text-lg font-semibold tracking-wide text-[#f5f5f5]">
            Restro
          </span>
        </div>

        <h1 className="mb-10 mt-10 text-center text-4xl font-semibold text-yellow-400">
          {isRegister ? "Employee Registration" : "Employee Login"}
        </h1>

        {isRegister ? <Register setIsRegister={setIsRegister} /> : <Login />}

        <div className="mt-6 flex justify-center">
          <p className="text-sm text-[#ababab]">
            {isRegister ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              onClick={() => setIsRegister((prev) => !prev)}
              className="font-semibold text-yellow-400 hover:underline focus-visible:underline"
            >
              {isRegister ? "Sign in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
