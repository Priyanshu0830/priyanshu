import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { register } from "../../https";

const EMPTY_FORM = { name: "", email: "", phone: "", password: "", role: "" };

// SECURITY: the backend must not trust this value blindly. Letting anyone
// self-register as "Admin" is a privilege-escalation hole unless the server
// restricts it (e.g. only an existing admin can create admin accounts).
const ROLES = ["Waiter", "Cashier", "Admin"];

// Match pattern / minLength to whatever your backend validates.
const FIELDS = [
  {
    name: "name",
    label: "Employee Name",
    type: "text",
    placeholder: "Enter employee name",
    autoComplete: "name",
  },
  {
    name: "email",
    label: "Employee Email",
    type: "email",
    placeholder: "Enter employee email",
    autoComplete: "email",
  },
  {
    name: "phone",
    label: "Employee Phone",
    type: "tel",
    inputMode: "numeric",
    placeholder: "Enter employee phone",
    autoComplete: "tel",
    pattern: "[0-9]{10}",
    title: "Enter a 10-digit phone number",
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Enter password",
    autoComplete: "new-password",
    minLength: 8,
  },
];

const Register = ({ setIsRegister }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);

  const registerMutation = useMutation({
    mutationFn: (reqData) => register(reqData),
    onSuccess: ({ data }) => {
      enqueueSnackbar(data.message, { variant: "success" });
      setFormData(EMPTY_FORM);
      setIsRegister(false);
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
    registerMutation.mutate(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {FIELDS.map(({ name, label, ...inputProps }) => (
        <div key={name} className="mt-3 first:mt-0">
          <label
            htmlFor={`register-${name}`}
            className="mb-2 block text-sm font-medium text-[#ababab]"
          >
            {label}
          </label>
          <div className="flex items-center rounded-lg bg-[#1f1f1f] p-5 px-4 focus-within:ring-2 focus-within:ring-yellow-400">
            <input
              id={`register-${name}`}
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

      <fieldset className="mt-3">
        <legend className="mb-2 block text-sm font-medium text-[#ababab]">
          Choose your role
        </legend>
        <div className="mt-4 flex items-center gap-3">
          {ROLES.map((role) => (
            <label key={role} className="w-full cursor-pointer">
              <input
                type="radio"
                name="role"
                value={role}
                checked={formData.role === role}
                onChange={handleChange}
                className="peer sr-only"
                required
              />
              <span className="block w-full rounded-lg bg-[#1f1f1f] px-4 py-3 text-center text-[#ababab] peer-checked:bg-indigo-700 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-yellow-400">
                {role}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="mt-6 w-full rounded-lg bg-yellow-400 py-3 text-lg font-bold text-gray-900 focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {registerMutation.isPending ? "Signing up…" : "Sign up"}
      </button>
    </form>
  );
};

export default Register;
