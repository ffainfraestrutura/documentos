"use server";

import { cookies } from "next/headers";

export async function saveAuthCookies(
    token: string,
    user: unknown
) {
    const cookieStore = await cookies();

    cookieStore.set("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
    });

    cookieStore.set("user", JSON.stringify(user), {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
    });
}