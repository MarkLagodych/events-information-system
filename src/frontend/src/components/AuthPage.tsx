import { useState } from "react";
import type { Credentials } from "../types.ts";
import { buttonPrimary, cardClass, Field, inputClass } from "./ui.tsx";

type AuthPageProps = {
    mode: "login" | "register";
    busy: boolean;
    error: string;
    onModeChange: (mode: "login" | "register") => void;
    onSubmit: (credentials: Credentials) => void;
};

export function AuthPage(
    { mode, busy, error, onModeChange, onSubmit }: AuthPageProps,
) {
    const [identifier, setIdentifier] = useState("");
    const [email, setEmail] = useState("");
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");
    const registering = mode === "register";

    return (
        <section className={`${cardClass} mx-auto max-w-lg p-6 sm:p-8`}>
            <h1 className="text-2xl font-black">
                {registering ? "Create your account" : "Sign in to Eventis"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
                {registering
                    ? "Register to manage your events and calendar."
                    : "Use your email address or login name."}
            </p>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    onSubmit({
                        email: registering ? email.trim() : identifier.trim(),
                        login: login.trim(),
                        password,
                    });
                }}
                className="mt-6 space-y-4"
            >
                {registering
                    ? (
                        <>
                            <Field label="Email">
                                <input
                                    required
                                    type="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Login name">
                                <input
                                    required
                                    autoComplete="username"
                                    value={login}
                                    onChange={(event) =>
                                        setLogin(event.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                        </>
                    )
                    : (
                        <Field label="Email or login">
                            <input
                                required
                                autoComplete="username"
                                value={identifier}
                                onChange={(event) =>
                                    setIdentifier(event.target.value)}
                                className={inputClass}
                            />
                        </Field>
                    )}
                <Field label="Password">
                    <input
                        required
                        type="password"
                        minLength={8}
                        maxLength={72}
                        autoComplete={registering
                            ? "new-password"
                            : "current-password"}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className={inputClass}
                    />
                </Field>
                {error && (
                    <p
                        role="alert"
                        className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </p>
                )}
                <button disabled={busy} className={`${buttonPrimary} w-full`}>
                    {busy
                        ? "Please wait..."
                        : registering
                        ? "Create account"
                        : "Sign in"}
                </button>
            </form>
            <p className="mt-5 text-center text-sm text-slate-500">
                {registering ? "Already registered?" : "New to Eventis?"}{" "}
                <button
                    type="button"
                    onClick={() =>
                        onModeChange(registering ? "login" : "register")}
                    className="font-bold text-emerald-700 hover:underline"
                >
                    {registering ? "Sign in" : "Create an account"}
                </button>
            </p>
        </section>
    );
}
