import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { login } from "../../https/index";
import { setUser } from "../../redux/slices/userSlice";

const FIELDS = [
  {
    name: "email",
    label: "Employee Email",
    type: "email",
    placeholder: "Enter employee email",
    autoComplete: "email",
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Enter password",
    autoComplete: "current-password",
  },
];

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ email: "", password: "" });

  const loginMutation = useMutation({
    mutationFn: (reqData) => login(reqData),
    onSuccess: ({ data }) => {
      const { _id, name, email, phone, role } = data.data;
      dispatch(setUser({ _id, name, email, phone, role }));
      navigate("/", { replace: true });
    },
    onError: (error) => {
      const message =
        error.response?.data?.message ??
        "Something went wrong. Please try again.";
      enqueueSnackbar(message, { variant: "error" });
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    loginMutation.mutate(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {FIELDS.map(({ name, label, ...inputProps }) => (
        <div key={name} className="mt-3 first:mt-0">
          <label
            htmlFor={`login-${name}`}
            className="mb-2 block text-sm font-medium text-[#ababab]"
          >
            {label}
          </label>
          <div className="flex items-center rounded-lg bg-[#1f1f1f] p-5 px-4 focus-within:ring-2 focus-within:ring-yellow-400">
            <input
              id={`login-${name}`}
              name={name}
              value={formData[name]}
              onChange={handleChange}
              className="flex-1 bg-transparent text-white focus:outline-none"
              required
              {...inputProps}
            />
          </div>
        </div>
      ))}

      <button
        type="submit"
        disabled={loginMutation.isPending}
        className="mt-6 w-full rounded-lg bg-yellow-400 py-3 text-lg font-bold text-gray-900 focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loginMutation.isPending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
};

export default Login;
